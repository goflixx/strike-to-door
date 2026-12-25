"""TwinTrek rooms: two fixed seats that survive dropped connections."""
import asyncio, secrets, time
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from . import accounts as auth

router, rooms = APIRouter(), {}


async def send(ws, m):
    try:
        if ws:
            await ws.send_json(m)
    except Exception:
        pass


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
        if code not in rooms or me not in (0, 1) or (old and not (back and rooms[code]["who"][me] == sid)):
            return await send(ws, {"t": "error", "msg": "Room not found or full."})
        room = rooms[code]
        room["seats"][me], room["who"][me] = ws, sid
        if old:
            try:
                await asyncio.wait_for(old.close(), 2)
            except Exception:
                pass
        await send(ws, {"t": "joined", "code": code, "me": me})
        if all(room["seats"]):
            kind = "back" if room["started"] else "start"
            room["started"] = True
            for i, p in enumerate(room["seats"]):
                other = await asyncio.to_thread(pal, room["who"][i], room["who"][1 - i])
                await send(p, {"t": kind, "pal": other})
        while True:
            m = await ws.receive_json()
            if room["seats"][me] is not ws:   # replaced by a newer connection
                break
            other = room["seats"][1 - me]
            if m.get("t") == "exit":
                rooms.pop(code, None)
                await send(other, {"t": "left"})
                break
            await send(other, m)
    except (WebSocketDisconnect, RuntimeError, ValueError, AttributeError):
        pass
    finally:
        if room and ws in room["seats"]:
            i = room["seats"].index(ws)
            room["seats"][i], room["idle"] = None, time.time()
            await send(room["seats"][1 - i], {"t": "away"})


def pal(mine, theirs):   # the other player, for the friend request
    if not auth.URI:
        return None
    a, b = (auth.db().users.find_one({"name": auth.user_name(x)}) for x in (mine, theirs))
    if not a or not b or a["_id"] == b["_id"]:
        return None
    friend = b["_id"] in a.get("friends", []) and a["_id"] in b.get("friends", [])
    return {"id": str(b["_id"]), "name": b["name"], "friend": friend}


waiting = {}   # public waiting room: id -> player


async def roster():
    for k, p in list(waiting.items()):
        await send(p["ws"], {"t": "players", "list": [{"id": i, "name": q["name"]}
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
            if t == "invite":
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
