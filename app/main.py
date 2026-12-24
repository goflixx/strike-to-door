"""TwinTrek FastAPI application."""

import time
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .routes import accounts, adventure

APP_DIR = Path(__file__).resolve().parent
STATIC_DIR = APP_DIR / "static"
TEMPLATES_DIR = APP_DIR / "templates"

app = FastAPI()
app.include_router(accounts.router)
app.include_router(adventure.router)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

VERSION = str(int(time.time()))   # changes on every restart or redeploy


@app.get("/version")
def version():
    return {"v": VERSION}


def page(name, media=None):
    return lambda: FileResponse(TEMPLATES_DIR / name, media_type=media)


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
