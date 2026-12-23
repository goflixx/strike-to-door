"""Ludo Strike MVP: authoritative FastAPI + WebSocket server (state in memory)."""
import asyncio, random, re, secrets, time
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import auth
import social
import adventure

HOME, TURN = 51, 20          # 50 boxes, then Door Home; seconds per turn
rng = secrets.SystemRandom()
rooms = {}


class Room:
    def __init__(self, public, size=4):
        self.size = size
        self.public, self.players, self.started = public, [], False
        self.winner, self.last_key, self.touched = None, 0, time.time()

    def start(self):
        for p in self.players:
            p.update(pos=0, skips=0, blocked=False, got=[])
        self.tiles = dict(zip(rng.sample(range(4, 49), 4),
                              ["skip", "block", "reverse", "control"]))
        self.turn, self.pending, self.winner, self.roll = 0, None, None, [0, 0]
        self.started, self.t0, self.cycle, self.tried = True, time.time(), -1, set()
        self.log = ["Game on. The Katte have been shuffled."]
        self.deadline = time.time() + TURN

    def key(self):
        """20 slots of 5s per 100s cycle; 4 random slots show a key for 3s."""
        t = time.time() - self.t0
        c = int(t // 100)
        if c != self.cycle:
            nums = rng.sample(range(1, 10), 4)
            while nums[0] == self.last_key:
                nums = rng.sample(range(1, 10), 4)
            self.cycle, self.last_key, self.claimed = c, nums[-1], set()
            self.keys = dict(zip(sorted(rng.sample(range(20), 4)), nums))
        slot = int((t % 100) // 5)
        live = slot in self.keys and t % 5 < 3 and slot not in self.claimed
        return {"cycle": c + 1, "slot": slot, "value": self.keys[slot] if live else 0,
                "left": sum(s > slot for s in self.keys) + live,
                "ends": int(100 - t % 100), "next": 5 - int(t % 5)}

    def claim(self, i, n):
        k = self.key()
        tag = (i, k["cycle"], k["slot"])
        if not k["value"] or tag in self.tried:
            return
        self.tried.add(tag)          # one guess per player per key
        if n == k["value"]:
            self.claimed.add(k["slot"])
            p = self.players[i]
            p["pos"] = min(HOME - 1, p["pos"] + 2)
            p["got"].append(n)
            self.log.append(f"{p['name']} grabbed key {n}: +2 boxes")

    def next_turn(self):
        self.pending = None
        while True:
            self.turn = (self.turn + 1) % len(self.players)
            p = self.players[self.turn]
            if not p["skips"]:
                break
            p["skips"] -= 1
            self.log.append(f"{p['name']} misses a turn")
        self.deadline = time.time() + TURN

    def do_roll(self):
        p, n = self.players[self.turn], rng.randint(1, 6)
        self.roll = [self.roll[0] + 1, n]
        p["pos"] = min(HOME, p["pos"] + n)
        self.log.append(f"{p['name']} rolled {n}")
        if p["pos"] == HOME:
            self.winner = self.turn
            self.log.append(f"{p['name']} reached the Door Home")
            return
        power = self.tiles.get(p["pos"])
        if power and p["blocked"]:
            p["blocked"] = False
            self.log.append(f"{p['name']}'s Katte was blocked")
        elif power:
            self.pending, self.deadline = power, time.time() + TURN
            return
        self.next_turn()

    def use(self, target, back):
        me, kind, n = self.players[self.turn], self.pending, rng.randint(1, 6)
        if kind == "reverse":
            for p in self.players:
                if p is not me:
                    p["pos"] = max(0, p["pos"] - n)
            self.log.append(f"Reverse Attack by {me['name']}: opponents go back {n}")
        else:
            if type(target) is not int or target not in range(len(self.players)) or target == self.turn:
                return
            p = self.players[target]
            if kind == "skip":
                p["skips"] = 1
                self.log.append(f"Skip Strike: {p['name']} loses a turn")
            elif kind == "block":
                p["blocked"] = True
                self.log.append(f"{p['name']}'s next Katte is blocked")
            else:
                p["pos"] = max(0, p["pos"] - n) if back else min(HOME - 1, p["pos"] + n)
                self.log.append(f"Coin Control: {p['name']} moves {'back' if back else 'forward'} {n}")
        self.next_turn()

    def state(self):
        s = {"t": "state", "size": self.size, "started": self.started, "players": [
            {k: p[k] for k in ("name", "pos", "skips", "blocked", "got", "look")} | {"online": p["ws"] is not None}
            for p in self.players]}
        if self.started:
            s |= {"turn": self.turn, "tiles": list(self.tiles), "pending": self.pending,
                  "winner": self.winner, "roll": self.roll, "key": self.key(),
                  "time": max(0, int(self.deadline - time.time())), "log": self.log[-5:]}
        return s


async def broadcast(room):
    state = room.state()
    for i, p in enumerate(list(room.players)):
        if p["ws"]:
            try:
                await p["ws"].send_json(state | {"you": i})
            except Exception:
                p["ws"] = None


async def ticker():
    while True:
        await asyncio.sleep(0.5)
        for code, r in list(rooms.items()):
            online = any(p["ws"] for p in r.players)
            if online:
                r.touched = time.time()
            elif time.time() - r.touched > 600:
                rooms.pop(code, None)
            if online and r.started and r.winner is None:
                if time.time() >= r.deadline:
                    r.next_turn() if r.pending else r.do_roll()
                await broadcast(r)


@asynccontextmanager
async def lifespan(_):
    task = asyncio.create_task(ticker())
    yield
    task.cancel()

app = FastAPI(lifespan=lifespan)
app.include_router(auth.router)
app.include_router(social.router)
app.include_router(adventure.router)


def static_file(name, media=None):
    return lambda: FileResponse(Path(__file__).with_name(name), media_type=media)


for name, media in (("manifest.webmanifest", "application/manifest+json"), ("sw.js", "text/javascript"),
                    ("icon-192.png", "image/png"), ("icon-512.png", "image/png")):
    app.add_api_route("/" + name, static_file(name, media))
app.mount("/css", StaticFiles(directory=Path(__file__).with_name("css")))


@app.get("/home.js")
def home_js():
    return FileResponse(Path(__file__).with_name("home.js"))


def join(m):
    token = m.get("token")
    for code, r in rooms.items():
        for p in r.players:
            if p["token"] == token:
                return code, r, p
    code, mode = str(m.get("code") or "").strip().upper(), m.get("mode")
    size = m.get("size") if m.get("size") in (2, 3, 4) else 4
    look = m.get("look")
    if not (isinstance(look, list) and len(look) == 7 and all(type(x) is int and 0 <= x < 6 for x in look)):
        look = None
    if mode == "quick":
        code = next((c for c, r in rooms.items() if r.public and r.size == size and len(r.players) < size), None)
    if mode == "private" or (mode == "quick" and not code):
        code = secrets.token_hex(3).upper()
        rooms[code] = Room(mode == "quick", size)
    r = rooms.get(code)
    if not r or len(r.players) >= r.size:
        return None
    name = re.sub(r"[^\w ]", "", str(m.get("name") or ""))[:12] or f"Player{len(r.players) + 1}"
    p = dict(token=secrets.token_urlsafe(16), name=name, ws=None, pos=0, skips=0, blocked=False, got=[], look=look)
    r.players.append(p)
    return code, r, p


@app.get("/")
def index():
    return FileResponse(Path(__file__).with_name("index.html"))


@app.get("/index.html")
def index_page():
    return index()


@app.get("/login")
@app.get("/login.html")
def login():
    return FileResponse(Path(__file__).with_name("login.html"))


@app.websocket("/ws")
async def socket(ws: WebSocket):
    await ws.accept()
    room = player = None
    hits = []
    try:
        while True:
            m = await ws.receive_json()
            now = time.time()
            hits = [h for h in hits if now - h < 1] + [now]
            if len(hits) > 10 or not isinstance(m, dict):   # rate limit
                continue
            a = m.get("a")
            if a == "join" and not room:
                if auth.URI:   # online play needs a signed-in player
                    name = await asyncio.to_thread(auth.user_name, ws.cookies.get("sid"))
                    if not name:
                        await ws.send_json({"t": "error", "msg": "Sign in to play online."})
                        continue
                    m["name"] = name
                found = join(m)
                if not found:
                    await ws.send_json({"t": "error", "msg": "Room not found or full."})
                    continue
                code, room, player = found
                player["ws"] = ws
                await ws.send_json({"t": "joined", "code": code, "token": player["token"]})
                if len(room.players) == room.size and not room.started:
                    room.start()
            elif room and room.started:
                i = room.players.index(player)
                if room.winner is not None:
                    if a == "rematch":
                        room.start()
                elif a == "key":
                    room.claim(i, m.get("n"))
                elif i == room.turn and a == "roll" and not room.pending:
                    room.do_roll()
                elif i == room.turn and a == "power" and room.pending:
                    room.use(m.get("target"), bool(m.get("back")))
            if room:
                await broadcast(room)
    except (WebSocketDisconnect, ValueError, KeyError):
        pass
    finally:
        if player and player["ws"] is ws:
            player["ws"] = None
            if not room.started:
                room.players.remove(player)
            await broadcast(room)
