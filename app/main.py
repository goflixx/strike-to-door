"""TwinTrek FastAPI application."""

import hashlib
import re
import time
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

from .routes import accounts, adventure

APP_DIR = Path(__file__).resolve().parent
STATIC_DIR = APP_DIR / "static"
TEMPLATES_DIR = APP_DIR / "templates"

app = FastAPI()
app.include_router(accounts.router)
app.include_router(adventure.router)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# changes only when the game's files change
VERSION = hashlib.md5(b"".join(p.read_bytes() for d in (STATIC_DIR, TEMPLATES_DIR)
                               for p in sorted(d.rglob("*")) if p.is_file())).hexdigest()[:10]


@app.middleware("http")
async def always_check_for_new_files(request, call_next):
    response = await call_next(request)
    response.headers.setdefault("Cache-Control", "no-cache")
    return response


@app.get("/version")
def version():
    return {"v": VERSION}


def page(name, media=None):
    if not name.endswith(".html"):
        return lambda: FileResponse(TEMPLATES_DIR / name, media_type=media)

    def serve():
        # a new address for each version, so the app cannot reuse old JS or CSS
        html = (TEMPLATES_DIR / name).read_text(encoding="utf-8")
        return HTMLResponse(re.sub(r'((?:src|href)="/static/[^"?]+\.(?:js|css))"', rf'\1?v={VERSION}"', html))
    return serve


for url, name in (
    ("/", "index.html"),
    ("/index.html", "index.html"),
    ("/adventure", "index.html"),
    ("/login", "login.html"),
    ("/login.html", "login.html"),
):
    app.add_api_route(url, page(name))

for url, filename, media in (
    ("/manifest.webmanifest", "manifest.webmanifest", "application/manifest+json"),
    ("/sw.js", "sw.js", "text/javascript"),
    ("/logo-192.png", "images/logo-192.png", "image/png"),
    ("/logo-512.png", "images/logo-512.png", "image/png"),
    ("/.well-known/assetlinks.json", ".well-known/assetlinks.json", "application/json"),
):
    app.add_api_route(
        url,
        lambda filename=filename, media=media: FileResponse(
            STATIC_DIR / filename, media_type=media
        ),
    )
