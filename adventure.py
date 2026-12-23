"""Two-player adventure: rooms that relay positions between the two phones."""
import asyncio, secrets
from pathlib import Path
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
import auth

router, rooms = APIRouter(), {}


@router.get("/adventure")
def page():
    return FileResponse(Path(__file__).with_name("adventure.html"))


@router.websocket("/adv")
async def adv(ws: WebSocket):
    await ws.accept()
    code = None
    try:
        first = await ws.receive_json()
        if auth.URI and not await asyncio.to_thread(auth.user_name, ws.cookies.get("sid")):
            return await ws.send_json({"t": "error", "msg": "Sign in to play online."})
        want = str(first.get("code") or "").upper()
        if want and (want not in rooms or len(rooms[want]) > 1):
            return await ws.send_json({"t": "error", "msg": "Room not found or full."})
        code = want or secrets.token_hex(2).upper()
        room = rooms.setdefault(code, [])
        room.append(ws)
        await ws.send_json({"t": "joined", "code": code, "me": len(room) - 1})
        if len(room) == 2:
            for p in room:
                await p.send_json({"t": "start"})
        while True:
            m = await ws.receive_json()
            for p in rooms.get(code, []):
                if p is not ws:
                    await p.send_json(m)
    except (WebSocketDisconnect, RuntimeError, ValueError):
        pass
    finally:
        for p in rooms.pop(code, []):   # one leaves: the room ends
            if p is not ws:
                try:
                    await p.send_json({"t": "left"})
                except Exception:
                    pass
