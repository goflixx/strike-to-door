"""TwinTrek rooms: two fixed seats that survive dropped connections."""
import asyncio, os, secrets, time
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from . import accounts as auth

router, rooms = APIRouter(), {}

# which Koyeb location this player reached. Friends can only meet on the same one
REGION = os.getenv("KOYEB_REGION", "")
# SERVER_NAME (set on your host) is the name players see
REGION = os.getenv("SERVER_NAME") or {"sin": "Singapore", "fra": "Germany", "was": "USA"}.get(REGION, REGION)

# STUN finds a direct path. An optional TURN server (set in Koyeb) carries movement when there is none
ICE = [{"urls": "stun:stun.l.google.com:19302"}]
if os.getenv("TURN_URL"):
    ICE.append({"urls": os.getenv("TURN_URL").split(","), "username": os.getenv("TURN_USER", ""),
                "credential": os.getenv("TURN_PASS", "")})


async def send(ws, m):
    try:
        if ws:
            await ws.send_json(m)
    except Exception:
        pass


class Link:
    """Outgoing line to one phone, so a slow phone never holds up the other one.
    Only the newest position and world state wait in it; everything else is kept in order."""
    def __init__(self, ws):
        self.ws, self.box, self.n, self.more = ws, {}, 0, asyncio.Event()
        self.task = asyncio.create_task(self.run())

    def put(self, m):
        self.n += 1
        key = m["t"] if m.get("t") in ("pos", "st") else self.n
        self.box.pop(key, None)   # an old position is useless once there is a newer one
        self.box[key] = m
        self.more.set()

    async def run(self):
        while True:
            await self.more.wait()
            while self.box:
                await send(self.ws, self.box.pop(next(iter(self.box))))
            self.more.clear()


def post(ws, m):
    if ws:
        ws.state.link.put(m)


jobs = set()


async def introduce(seats, who):   # database lookups run on the side, so the game starts at once
    for i, p in enumerate(seats):
        other = await asyncio.to_thread(pal, who[i], who[1 - i])
        if other:
            post(p, {"t": "pal", "pal": other})


def mapno(v):   # the map a player selected; only players on the same map are put together
    return int(v) if str(v).isdigit() else 0


@router.websocket("/adv")
async def adv(ws: WebSocket):
    await ws.accept()
    room = None
    try:
        first = await ws.receive_json()
        if auth.URI and not await asyncio.to_thread(auth.user_name, ws.cookies.get("sid")):
            return await send(ws, {"t": "error", "msg": "Sign in to play online."})
        for c, r in list(rooms.items()):   # drop rooms empty for 10 minutes
            if not any(r["seats"]) and time.time() - r["idle"] > 600:
                rooms.pop(c)
        code, me = str(first.get("code") or "").upper(), first.get("me")
        public = bool(first.get("public"))
        level = mapno(first.get("map"))
        sid, back = ws.cookies.get("sid"), me in (0, 1)   # "back" = reconnecting
        if public and not code:   # join someone who is already waiting
            code = next((c for c, r in rooms.items() if r["public"] and r["map"] == level and not r["started"]
                         and r["seats"][0] and not r["seats"][1]), "")
            me = 1 if code else None
        if not code:
            code, me = secrets.token_hex(2).upper(), 0
            rooms[code] = {"seats": [None, None], "started": False, "public": public,
                           "map": level, "who": [None, None], "idle": time.time()}
        elif code in rooms and me not in (0, 1):
            r = rooms[code]
            me = 1 if not r["started"] and not r["public"] and not r["seats"][1] else None
            if me and r["map"] != level:
                return await send(ws, {"t": "error", "msg": "That room is on another map.", "map": r["map"]})
        old = rooms[code]["seats"][me] if code in rooms and me in (0, 1) else None
        # a returning player takes their seat back from their own dead connection
        # closed: the host cancelled (room removed), or left before anyone joined
        if code not in rooms or (me == 1 and not back and not rooms[code]["seats"][0]):
            return await send(ws, {"t": "error", "msg": "This room is closed. You can't join.", "closed": True})
        if me not in (0, 1) or (old and not (back and rooms[code]["who"][me] == sid)):
            return await send(ws, {"t": "error", "msg": "This room is full."})
        room = rooms[code]
        ws.state.link = Link(ws)
        room["seats"][me], room["who"][me] = ws, sid
        if old:
            try:
                await asyncio.wait_for(old.close(), 2)
            except Exception:
                pass
        post(ws, {"t": "joined", "code": code, "me": me, "region": REGION, "ice": ICE})
        if all(room["seats"]):
            kind = "back" if room["started"] else "start"
            room["started"] = True
            for p in room["seats"]:
                post(p, {"t": kind, "pal": None})
            job = asyncio.create_task(introduce(list(room["seats"]), list(room["who"])))
            jobs.add(job)
            job.add_done_callback(jobs.discard)
        warned = 0
        while True:
            m = await ws.receive_json()
            if room["seats"][me] is not ws:   # replaced by a newer connection
                break
            if m.get("t") == "hb":   # answered at once: this times one phone's own link
                post(ws, m)
                if isinstance(m.get("ms"), int) and m["ms"] > 1000 and time.time() - warned > 5:
                    warned = time.time()
                    print(f"slow link: room {code}, player {me + 1}, {m['ms']} ms to server", flush=True)
                continue
            other = room["seats"][1 - me]
            if m.get("t") == "exit":
                rooms.pop(code, None)
                post(other, {"t": "left"})
                break
            post(other, m)
    except (WebSocketDisconnect, RuntimeError, ValueError, AttributeError):
        pass
    finally:
        if hasattr(ws.state, "link"):
            ws.state.link.task.cancel()
        if room and ws in room["seats"]:
            i = room["seats"].index(ws)
            room["seats"][i], room["idle"] = None, time.time()
            post(room["seats"][1 - i], {"t": "away"})


talk = {}   # (room, seat) -> voice still waiting to be sent to that phone


@router.websocket("/voice")
async def voice(ws: WebSocket):
    """Passes voice through the server, for players whose phones cannot reach each other directly."""
    await ws.accept()
    code, seat = ws.query_params.get("code", ""), ws.query_params.get("me")
    room = rooms.get(code)
    if not room or seat not in ("0", "1") or room["who"][int(seat)] != ws.cookies.get("sid"):
        return await ws.close()
    me = int(seat)
    mine = talk[code, me] = asyncio.Queue(12)   # half a second of sound at most, so it never lags behind

    async def pump():
        while True:
            m = await mine.get()
            await (ws.send_bytes(m) if isinstance(m, bytes) else ws.send_text(m))

    job = asyncio.create_task(pump())
    try:
        while True:
            m = await ws.receive()
            if m["type"] == "websocket.disconnect":
                break
            data, other = m.get("bytes") or m.get("text"), talk.get((code, 1 - me))
            if other and data and len(data) <= 1000:
                if other.full():
                    other.get_nowait()   # a slow phone skips old sound instead of falling behind
                other.put_nowait(data)
    except (WebSocketDisconnect, RuntimeError):
        pass
    finally:
        job.cancel()
        if talk.get((code, me)) is mine:
            talk.pop((code, me))


def pal(mine, theirs):   # the other player, for the friend request
    if not auth.URI:
        return None
    a, b = (auth.db().users.find_one({"name": auth.user_name(x)}) for x in (mine, theirs))
    if not a or not b or a["_id"] == b["_id"]:
        return None
    auth.met(a, b)   # remembered in this player's Recently played
    state = auth.link(a, b)
    return {"id": str(b["_id"]), "name": b["name"], "friend": state == "friends", "state": state}


waiting = {}   # public waiting room: id -> player


async def roster():
    for k, p in list(waiting.items()):
        await send(p["ws"], {"t": "players", "region": REGION, "list": [{"id": i, "name": q["name"]}
                   for i, q in list(waiting.items()) if i != k and q["map"] == p["map"]]})


@router.websocket("/lobby")
async def lobby(ws: WebSocket):
    await ws.accept()
    key, sid = secrets.token_hex(4), ws.cookies.get("sid")
    name = await asyncio.to_thread(auth.user_name, sid) if auth.URI else "Player " + key[:4]
    if not name:
        return await send(ws, {"t": "error", "msg": "Sign in to play online."})
    me = waiting[key] = {"ws": ws, "name": name, "asked": set(), "map": mapno(ws.query_params.get("map"))}
    try:
        await roster()
        while True:
            m = await ws.receive_json()
            t, other = m.get("t"), waiting.get(str(m.get("id")))
            if not other or other is me or other["map"] != me["map"]:
                continue
            if t == "cancel":
                me["asked"].discard(str(m["id"]))
                await send(other["ws"], {"t": "cancelled", "id": key})
            elif t == "invite":
                me["asked"].add(str(m["id"]))
                await send(other["ws"], {"t": "invite", "id": key, "name": name})
            elif t == "decline" and key in other["asked"]:
                other["asked"].discard(key)
                await send(other["ws"], {"t": "declined", "name": name})
            elif t == "accept" and key in other["asked"]:
                waiting.pop(key, None)
                waiting.pop(str(m["id"]), None)
                code = secrets.token_hex(3).upper()
                rooms[code] = {"seats": [None, None], "started": False, "public": True,
                               "map": me["map"], "who": [None, None], "idle": time.time()}
                await send(other["ws"], {"t": "match", "code": code, "me": 0})   # both chose the same map
                await send(ws, {"t": "match", "code": code, "me": 1})
                await roster()
    except (WebSocketDisconnect, RuntimeError, ValueError, AttributeError):
        pass
    finally:
        waiting.pop(key, None)
        await roster()
