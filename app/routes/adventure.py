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
        sid, back = ws.cookies.get("sid"), me in (0, 1)   # "back" = reconnecting
        if public and not code:   # join someone who is already waiting
            code = next((c for c, r in rooms.items() if r["public"] and not r["started"]
                         and r["seats"][0] and not r["seats"][1]), "")
            me = 1 if code else None
        if not code:
            code, me = secrets.token_hex(2).upper(), 0
            rooms[code] = {"seats": [None, None], "started": False, "public": public,
                           "who": [None, None], "idle": time.time()}
        elif code in rooms and me not in (0, 1):
            me = 1 if not rooms[code]["started"] and not rooms[code]["public"] and not rooms[code]["seats"][1] else None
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
            for p in room["seats"]:
                await send(p, {"t": kind})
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
