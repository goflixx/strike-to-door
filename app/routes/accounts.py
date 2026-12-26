"""Accounts in MongoDB. Set MONGODB_URI; without it only guest play is offered."""
import hashlib, hmac, json, os, re, secrets, smtplib, ssl, time
import urllib.error, urllib.request
from contextlib import contextmanager
from email.utils import parseaddr
from email.message import EmailMessage
from datetime import datetime, timedelta, timezone
from bson import ObjectId
from fastapi import APIRouter, HTTPException, Request, Response
from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError, PyMongoError
from .wordfilter import clean

URI = os.getenv("MONGODB_URI")
router = APIRouter(prefix="/api")
_db, tries = None, {}


def db():
    global _db
    if not URI:
        raise HTTPException(503, "Accounts are not set up yet. Play as guest.")
    if _db is None:
        d = MongoClient(URI, serverSelectionTimeoutMS=5000).get_default_database("strike")
        d.users.create_index("name_key", unique=True)
        d.users.create_index("email", unique=True)
        d.users.create_index("tag", unique=True, sparse=True)
        d.sessions.create_index("expires", expireAfterSeconds=0)
        d.messages.create_index([("to", 1), ("read", 1)])
        d.messages.create_index("at", expireAfterSeconds=30 * 86400)   # kept for 30 days
        _db = d
    return _db


def digest(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)


def sid_hash(sid):
    return hashlib.sha256(sid.encode()).hexdigest()


def user_name(sid):
    if not (URI and sid):
        return None
    try:
        s = db().sessions.find_one({"_id": sid_hash(sid), "expires": {"$gt": datetime.now(timezone.utc)}})
    except PyMongoError:
        return None
    return s and s["name"]


def sign_in(request, response, name, remember):
    sid, days = secrets.token_urlsafe(32), 30 if remember else 1
    db().sessions.insert_one({"_id": sid_hash(sid), "name": name,
                              "expires": datetime.now(timezone.utc) + timedelta(days=days)})
    https = request.headers.get("x-forwarded-proto", request.url.scheme) == "https"
    response.set_cookie("sid", sid, max_age=days * 86400 if remember else None,
                        httponly=True, samesite="lax", secure=https)
    return {"name": name}


TAG_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"   # no look-alikes such as O/0 or I/1


def tag_of(u):
    """Short user ID shown to players. Made the first time it is needed."""
    while not u.get("tag"):
        try:
            db().users.update_one({"_id": u["_id"], "tag": {"$exists": False}},
                                  {"$set": {"tag": "".join(secrets.choice(TAG_CHARS) for _ in range(6))}})
        except DuplicateKeyError:
            continue
        u = db().users.find_one({"_id": u["_id"]})
    return u["tag"]


def limit(key):
    now = time.time()
    tries[key] = [t for t in tries.get(key, []) if now - t < 300] + [now]
    if len(tries[key]) > 8:
        raise HTTPException(429, "Too many tries. Wait 5 minutes.")


@router.post("/signup")
def signup(body: dict, request: Request, response: Response):
    name, email, pw = (str(body.get(k) or "") for k in ("name", "email", "password"))
    name, email = name.strip(), email.strip().lower()
    if not re.fullmatch(r"[\w ]{3,12}", name):
        raise HTTPException(400, "Player name: 3 to 12 letters or numbers.")
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(400, "Enter a valid email.")
    if not 8 <= len(pw) <= 128:
        raise HTTPException(400, "Password: at least 8 characters.")
    salt = secrets.token_bytes(16)
    try:
        db().users.insert_one({"name": name, "name_key": name.lower(), "email": email,
                               "salt": salt, "hash": digest(pw, salt)})
        return sign_in(request, response, name, True)
    except DuplicateKeyError:
        raise HTTPException(409, "That name or email is already registered.")
    except PyMongoError:
        raise HTTPException(503, "Database not reachable. Try again.")


@router.post("/login")
def login(body: dict, request: Request, response: Response):
    who = str(body.get("name") or "").strip().lower()
    pw = str(body.get("password") or "")[:128]
    limit(who)
    try:
        u = db().users.find_one({"$or": [{"name_key": who}, {"email": who}]})
        if not u or not hmac.compare_digest(digest(pw, u["salt"]), u["hash"]):
            raise HTTPException(401, "Wrong name, email or password.")
        return sign_in(request, response, u["name"], bool(body.get("remember")))
    except PyMongoError:
        raise HTTPException(503, "Database not reachable. Try again.")


@router.get("/me")
def me(request: Request, who: str = ""):
    name = user_name(request.cookies.get("sid"))
    u = name and db().users.find_one({"name": name})
    gone = bool(URI and ObjectId.is_valid(who) and not db().users.find_one({"_id": ObjectId(who)}))
    return {"accounts": bool(URI), "name": name, "id": str(u["_id"]) if u else None, "tag": tag_of(u) if u else None, "gone": gone, "look": u.get("look") if u else None}


@router.post("/profile")
def profile(body: dict, request: Request):
    name, look = user_name(request.cookies.get("sid")), body.get("look")
    if not name:
        raise HTTPException(401, "Sign in first.")
    if not (isinstance(look, list) and len(look) == 7 and all(type(x) is int and 0 <= x < 6 for x in look)):
        raise HTTPException(400, "Bad profile.")
    owned = db().users.find_one({"name": name}).get("owned", [])
    if any(look[i] and f"{i}:{look[i]}" not in owned for i in (1, 3, 4, 5, 6)):
        raise HTTPException(403, "Buy that item first.")
    db().users.update_one({"name": name}, {"$set": {"look": look}})
    return {}


@router.post("/sync")
def sync(body: dict, request: Request):
    name = user_name(request.cookies.get("sid"))
    if not name:
        raise HTTPException(401, "Sign in first.")
    try:
        coins, add, level = (int(body.get(k) or 0) for k in ("coins", "add", "level"))
        own = [str(x)[:20] for x in list(body.get("own") or [])[:60]]
    except (TypeError, ValueError):
        raise HTTPException(400, "Bad save data.")
    best = {"progress.level": min(max(level, 0), 100)}
    if body.get("first"):   # first sync from a device: keep the higher total
        best["progress.coins"], add = min(max(coins, 0), 100000), 0
    change = {"$max": best, "$addToSet": {"progress.own": {"$each": own}}}
    look = body.get("look")
    if isinstance(look, dict):
        change["$set"] = {"progress.look": {k: str(v)[:20] for k, v in look.items()
                                            if k in ("shirt", "pants", "shoes", "cap", "bag", "g")}}
    users, who = db().users, {"name": name}
    users.update_one(who, change)
    users.update_one(who, {"$inc": {"progress.coins": min(max(add, -2000), 2000)}})
    users.update_one(who, {"$max": {"progress.coins": 0}})
    p = users.find_one(who)["progress"]
    return {"coins": p["coins"], "level": p["level"], "own": p.get("own", []), "look": p.get("look")}


@router.post("/delete")
def delete_account(body: dict, request: Request, response: Response):
    name = user_name(request.cookies.get("sid"))
    if not name:
        raise HTTPException(401, "Sign in first.")
    limit("delete:" + name)
    u = db().users.find_one({"name": name})
    if not u or not hmac.compare_digest(digest(str(body.get("password") or "")[:128], u["salt"]), u["hash"]):
        raise HTTPException(403, "Wrong password.")
    db().sessions.delete_many({"name": name})
    db().users.update_many({}, {"$pull": {"friends": u["_id"], "recent": {"id": u["_id"]}}})
    db().messages.delete_many({"$or": [{"from": u["_id"]}, {"to": u["_id"]}]})
    db().users.delete_one({"_id": u["_id"]})   # email, password, progress and outfits
    for key in (name.lower(), u["email"], "delete:" + name, "forgot:" + u["email"], "reset:" + u["email"]):
        tries.pop(key, None)
    response.delete_cookie("sid")
    return {}


def current(request):
    name = user_name(request.cookies.get("sid"))
    u = name and db().users.find_one({"name": name})
    if not u:
        raise HTTPException(401, "Sign in first.")
    db().users.update_one({"_id": u["_id"]}, {"$set": {"seen": datetime.now(timezone.utc)}})
    return u


def utc(t):   # MongoDB hands back UTC times without a zone
    return t.replace(tzinfo=timezone.utc) if t and not t.tzinfo else t


def presence(f):
    t = utc(f.get("seen"))
    online = bool(t) and datetime.now(timezone.utc) - t < timedelta(seconds=45)
    return {"online": online, "seen": t.isoformat() if t else None}


def person(f):   # all another player sees: name and character (the id is for buttons, never shown)
    return {"id": str(f["_id"]), "name": f["name"], "look": (f.get("progress") or {}).get("look") or {}}


def link(u, f):
    """Where two players stand: friends, sent (u asked), received (f asked) or none."""
    mine, theirs = f["_id"] in u.get("friends", []), u["_id"] in f.get("friends", [])
    return "friends" if mine and theirs else "sent" if mine else "received" if theirs else "none"


def met(u, f):   # f goes to the top of u's recently played list; the newest 30 are kept
    row = {"id": f["_id"], "at": datetime.now(timezone.utc)}
    old = [r for r in u.get("recent", []) if r["id"] != f["_id"]]
    db().users.update_one({"_id": u["_id"]}, {"$set": {"recent": [row] + old[:29]}})


def friend_of(u, other_id):
    """The other player, only when both have added each other."""
    if not ObjectId.is_valid(other_id):
        raise HTTPException(404, "Player not found.")
    f = db().users.find_one({"_id": ObjectId(other_id)})
    if not f or f["_id"] not in u.get("friends", []) or u["_id"] not in f.get("friends", []):
        raise HTTPException(403, "You can message only after you both add each other.")
    return f


def requests_for(u):   # players who added me, whom I have not added
    return list(db().users.find({"friends": u["_id"], "_id": {"$nin": u.get("friends", [])}}))


@router.get("/card")
def card(request: Request):
    u = current(request)
    friends = []
    for f in db().users.find({"_id": {"$in": u.get("friends", [])}}):
        mutual = u["_id"] in f.get("friends", [])
        unread = db().messages.count_documents({"to": u["_id"], "from": f["_id"], "read": False})
        friends.append({"id": str(f["_id"]), "name": f["name"], "mutual": mutual, "unread": unread,
                        **(presence(f) if mutual else {})})
    return {"age": u.get("age"), "friends": friends, "requests": [person(f) for f in requests_for(u)]}


@router.get("/inbox")
def inbox(request: Request):
    u = current(request)
    unread = db().messages.count_documents({"to": u["_id"], "read": False})
    return {"new": unread, "requests": len(requests_for(u))}


@router.get("/chats")
def chats(request: Request):
    u, out = current(request), []
    for f in db().users.find({"_id": {"$in": u.get("friends", [])}, "friends": u["_id"]}):
        m = db().messages.find_one({"$or": [{"from": u["_id"], "to": f["_id"]},
                                            {"from": f["_id"], "to": u["_id"]}]}, sort=[("at", -1)])
        out.append({"id": str(f["_id"]), "name": f["name"], **presence(f),
                    "text": clean(m["text"]) if m else "", "mine": bool(m) and m["from"] == u["_id"],
                    "at": utc(m["at"]).isoformat() if m else "",
                    "unread": db().messages.count_documents({"to": u["_id"], "from": f["_id"], "read": False})})
    return sorted(out, key=lambda c: c["at"], reverse=True)


@router.get("/social")
def social(request: Request):
    """Everything the Messages screen and the Recently played list show."""
    u = current(request)
    recent = u.get("recent", [])
    found = {f["_id"]: f for f in db().users.find({"_id": {"$in": [r["id"] for r in recent]}})}
    mine = db().users.find({"_id": {"$in": u.get("friends", [])}})
    looks = {str(f["_id"]): person(f)["look"] for f in mine}
    return {"friends": [{**c, "look": looks.get(c["id"], {})} for c in chats(request)],
            "requests": [person(f) for f in requests_for(u)],
            "sent": [person(f) for f in db().users.find({"_id": {"$in": u.get("friends", [])}})
                     if link(u, f) == "sent"],
            "recent": [{**person(found[r["id"]]), "state": link(u, found[r["id"]]), "at": utc(r["at"]).isoformat()}
                       for r in recent if r["id"] in found]}


@router.get("/messages")
def messages(request: Request, friend: str = ""):
    u = current(request)
    f = friend_of(u, friend)
    found = db().messages.find({"$or": [{"from": u["_id"], "to": f["_id"]},
                                        {"from": f["_id"], "to": u["_id"]}]}).sort("at", -1).limit(50)
    seen = utc(f.get("seen"))
    rows = [{"mine": m["from"] == u["_id"], "text": clean(m["text"]), "at": utc(m["at"]).isoformat(),
             "state": "seen" if m["read"] else "delivered" if seen and seen >= utc(m["at"]) else "sent"}
            for m in found]
    db().messages.update_many({"to": u["_id"], "from": f["_id"], "read": False}, {"$set": {"read": True}})
    return {"name": f["name"], "messages": rows[::-1], **presence(f)}


@router.post("/message")
def send_message(body: dict, request: Request):
    u = current(request)
    f = friend_of(u, str(body.get("id") or ""))
    text = str(body.get("text") or "").strip()
    if not 1 <= len(text) <= 200:
        raise HTTPException(400, "Write 1 to 200 characters.")
    now = datetime.now(timezone.utc)
    if db().messages.count_documents({"from": u["_id"], "at": {"$gt": now - timedelta(minutes=1)}}) >= 30:
        raise HTTPException(429, "Too many messages. Wait a minute.")
    db().messages.insert_one({"from": u["_id"], "to": f["_id"], "text": clean(text), "at": now, "read": False})
    return {}


@router.post("/unfriend")
def remove_friend(body: dict, request: Request):
    u, other = current(request), str(body.get("id") or "")
    if not ObjectId.is_valid(other):
        raise HTTPException(404, "Player not found.")
    o = ObjectId(other)
    db().users.update_one({"_id": u["_id"]}, {"$pull": {"friends": o}})
    db().users.update_one({"_id": o}, {"$pull": {"friends": u["_id"]}})
    db().messages.delete_many({"$or": [{"from": u["_id"], "to": o}, {"from": o, "to": u["_id"]}]})
    return {}


@router.post("/card")
def edit_card(body: dict, request: Request):
    u = current(request)
    name, age = str(body.get("name") or "").strip(), str(body.get("age") or "")
    if not re.fullmatch(r"[\w ]{3,12}", name):
        raise HTTPException(400, "Player name: 3 to 12 letters or numbers.")
    if age and not (re.fullmatch(r"\d{1,3}", age) and 5 <= int(age) <= 120):
        raise HTTPException(400, "Age must be from 5 to 120.")
    try:
        db().users.update_one({"_id": u["_id"]}, {"$set": {
            "name": name, "name_key": name.lower(), "age": int(age) if age else None}})
    except DuplicateKeyError:
        raise HTTPException(409, "That name is taken.")
    db().sessions.update_many({"name": u["name"]}, {"$set": {"name": name}})
    return {}


@router.get("/search")
def search(request: Request, q: str = ""):
    u, q = current(request), q.strip()[:24]
    if len(q) < 3:
        raise HTTPException(400, "Type at least 3 characters.")
    match = {"$or": [{"tag": q.upper()}, {"name_key": {"$regex": "^" + re.escape(q.lower())}}]}
    return [{**person(f), "state": link(u, f)} for f in db().users.find(match).limit(6) if f["_id"] != u["_id"]]


@router.post("/friend")
def add_friend(body: dict, request: Request):
    u, other = current(request), str(body.get("id") or "")
    f = ObjectId.is_valid(other) and other != str(u["_id"]) and db().users.find_one({"_id": ObjectId(other)})
    if not f:
        raise HTTPException(404, "Player not found.")
    # $addToSet: asking twice never makes a second request. Asking someone who asked you accepts it
    db().users.update_one({"_id": u["_id"]}, {"$addToSet": {"friends": f["_id"]}})
    return {"state": "friends" if u["_id"] in f.get("friends", []) else "sent"}


@router.post("/logout")
def logout(request: Request, response: Response):
    sid = request.cookies.get("sid")
    if sid and URI:
        db().sessions.delete_one({"_id": sid_hash(sid)})
    response.delete_cookie("sid")
    return {}


SMTP_USER = (os.getenv("SMTP_USER") or "").strip()
SMTP_PASS = "".join((os.getenv("SMTP_PASS") or "").split())


CODE_SECONDS = 300


def mail_server():
    """Signed-in mail connection. Port 587 by default; 465 also works."""
    host, port = os.getenv("SMTP_HOST", "smtp.gmail.com"), int(os.getenv("SMTP_PORT", "587"))
    s = (smtplib.SMTP_SSL if port == 465 else smtplib.SMTP)(host, port, timeout=15)
    if port != 465:
        s.starttls(context=ssl.create_default_context())
    s.login(SMTP_USER, SMTP_PASS)
    return s


def code_message(email, code):
    m = EmailMessage()
    m["From"], m["To"], m["Subject"] = os.getenv("SMTP_FROM") or SMTP_USER, email, "TwinTrek password code"
    m.set_content(f"Your TwinTrek code is {code}\n\nEnter it in the game within 5 minutes.\n"
                  "If you did not ask for it, ignore this email.")
    return m


# Brevo sends over HTTPS, for hosts where the mail ports are cut off
BREVO_KEY = (os.getenv("BREVO_API_KEY") or "").strip()


def brevo(path, payload=None):
    req = urllib.request.Request(
        "https://api.brevo.com/v3/" + path, data=json.dumps(payload).encode() if payload else None,
        headers={"api-key": BREVO_KEY, "content-type": "application/json", "accept": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as r:
        r.read()


def sender():
    return parseaddr(os.getenv("SMTP_FROM") or SMTP_USER)


@contextmanager
def mailer():
    """Checks the mail service first, then hands back a function that sends one code."""
    if BREVO_KEY:
        brevo("account")
        name, address = sender()
        yield lambda email, code: brevo("smtp/email", {
            "sender": {"name": name or "TwinTrek", "email": address}, "to": [{"email": email}],
            "subject": "TwinTrek password code", "textContent": code_message(email, code).get_content()})
    else:
        with mail_server() as s:
            yield lambda email, code: s.send_message(code_message(email, code))


@router.post("/forgot")
def forgot(body: dict):
    email = str(body.get("email") or "").strip().lower()
    if not ((BREVO_KEY and sender()[1]) or (SMTP_USER and SMTP_PASS)):
        raise HTTPException(503, "Password email is not set up yet.")
    limit("forgot:" + email)
    code = f"{secrets.randbelow(10**6):06d}"
    try:
        # connect before looking the player up, so a mail fault looks the same for every address
        with mailer() as send:
            if db().users.update_one({"email": email}, {"$set": {"reset": {
                    "hash": sid_hash(code), "until": time.time() + CODE_SECONDS, "left": 5}}}).matched_count:
                send(email, code)
    except Exception as e:
        detail = e.read().decode(errors="replace")[:300] if isinstance(e, urllib.error.HTTPError) else ""
        print("Password email failed:", repr(e), detail, flush=True)
        # the error type only (no addresses or passwords); 503 so the host does not swap in its own error page
        raise HTTPException(503, f"Could not send the email ({type(e).__name__} {getattr(e, 'code', '')}).")
    return {"msg": "If that email is registered, a code is on its way. Check spam too."}


def check_code(email, code):
    limit("reset:" + email)
    # each try uses up one of the 5 attempts before the code is checked
    u = db().users.find_one_and_update(
        {"email": email, "reset.until": {"$gt": time.time()}, "reset.left": {"$gt": 0}},
        {"$inc": {"reset.left": -1}})
    if not u or not hmac.compare_digest(u["reset"]["hash"], sid_hash(code.strip())):
        raise HTTPException(400, "Wrong or expired code.")
    return u


@router.post("/check-code")
def verify(body: dict):
    check_code(str(body.get("email") or "").strip().lower(), str(body.get("code") or ""))
    return {"msg": "Code accepted. Choose a new password."}


@router.post("/reset")
def reset(body: dict):
    email, code, pw = (str(body.get(k) or "") for k in ("email", "code", "password"))
    email = email.strip().lower()
    if not 8 <= len(pw) <= 128:
        raise HTTPException(400, "Password: at least 8 characters.")
    u = check_code(email, code)
    salt = secrets.token_bytes(16)
    db().users.update_one({"_id": u["_id"]}, {"$set": {"salt": salt, "hash": digest(pw, salt)},
                                              "$unset": {"reset": ""}})
    db().sessions.delete_many({"name": u["name"]})
    return {"msg": "Password changed. Go back and sign in."}
