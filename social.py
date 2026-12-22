"""Tokens, shop, friends, messages and who is online."""
import time
from fastapi import APIRouter, HTTPException, Request
import auth

router = APIRouter(prefix="/api")
seen, paid = {}, {}
PRICE = {"1": 40, "3": 60, "4": 30, "5": 30, "6": 50}   # look slot -> tokens


def me(request):
    name = auth.user_name(request.cookies.get("sid"))
    if not name:
        raise HTTPException(401, "Sign in first.")
    seen[name] = time.time()
    return name


def online(name):
    return time.time() - seen.get(name, 0) < 40


def today():
    return time.strftime("%Y-%m-%d", time.gmtime(time.time() + 19800))   # India date


@router.post("/daily")
def daily(request: Request):
    r = auth.db().users.update_one({"name": me(request), "daily": {"$ne": today()}},
                                   {"$set": {"daily": today()}, "$inc": {"tokens": 50}})
    if not r.modified_count:
        raise HTTPException(400, "Already collected. Come back tomorrow.")
    return {}


@router.get("/home")
def home(request: Request):
    n = me(request)
    u = auth.db().users.find_one({"name": n})
    uid = u.get("uid") or str(u["_id"])[-6:].upper()
    if not u.get("uid"):
        auth.db().users.update_one({"name": n}, {"$set": {"uid": uid}})
    return {"id": uid, "name": n, "claimed": u.get("daily") == today(), "tokens": u.get("tokens", 0), "games": u.get("games", 0), "owned": u.get("owned", []),
            "friends": [{"name": f, "online": online(f)} for f in u.get("friends", [])],
            "notes": u.get("notes", []), "online": sum(online(x) for x in list(seen))}


@router.post("/played")
def played(body: dict, request: Request):
    n = me(request)
    if time.time() - paid.get(n, 0) > 60:
        paid[n] = time.time()
        auth.db().users.update_one({"name": n}, {"$inc": {"games": 1, "tokens": 30 if body.get("won") else 10}})
    return {}


@router.post("/buy")
def buy(body: dict, request: Request):
    n, item = me(request), str(body.get("item"))
    slot, _, k = item.partition(":")
    if slot not in PRICE or k not in ("1", "2", "3", "4", "5"):
        raise HTTPException(400, "Unknown item.")
    r = auth.db().users.update_one({"name": n, "tokens": {"$gte": PRICE[slot]}, "owned": {"$ne": item}},
                                   {"$inc": {"tokens": -PRICE[slot]}, "$push": {"owned": item}})
    if not r.modified_count:
        raise HTTPException(400, "Not enough tokens.")
    return {}


def note(to, text):
    auth.db().users.update_one({"name": to}, {"$push": {"notes": {"$each": [text], "$slice": -20}}})


@router.post("/friend")
def friend(body: dict, request: Request):
    n, users = me(request), auth.db().users
    q = str(body.get("name")).strip()
    f = users.find_one({"$or": [{"name_key": q.lower()}, {"uid": q.upper()}]})
    if not f or f["name"] == n:
        raise HTTPException(404, "Player not found.")
    if not users.find_one({"name": n, "friends": f["name"]}):
        users.update_one({"name": n}, {"$addToSet": {"friends": f["name"]}})
        users.update_one({"name": f["name"]}, {"$addToSet": {"friends": n}})
        note(f["name"], f"{n} added you as a friend")
    return {}


@router.post("/message")
def message(body: dict, request: Request):
    n, to, text = me(request), str(body.get("to")), str(body.get("text") or "").strip()[:200]
    auth.limit("msg:" + n)
    if not text or not auth.db().users.find_one({"name": n, "friends": to}):
        raise HTTPException(400, "Write a message to a friend.")
    note(to, f"{n}: {text}")
    return {}


@router.post("/read")
def read(request: Request):
    auth.db().users.update_one({"name": me(request)}, {"$set": {"notes": []}})
    return {}
