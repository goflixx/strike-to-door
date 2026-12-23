"""TwinTrek server."""
from pathlib import Path
from fastapi import FastAPI
from fastapi.responses import FileResponse
import auth
import adventure

app = FastAPI()
app.include_router(auth.router)
app.include_router(adventure.router)


def page(name, media=None):
    return lambda: FileResponse(Path(__file__).with_name(name), media_type=media)


for url, name in (("/", "index.html"), ("/index.html", "index.html"), ("/adventure", "index.html"),
                  ("/login", "login.html"), ("/login.html", "login.html")):
    app.add_api_route(url, page(name))
for name, media in (("manifest.webmanifest", "application/manifest+json"), ("sw.js", "text/javascript"),
                    ("logo-192.png", "image/png"), ("logo-512.png", "image/png")):
    app.add_api_route("/" + name, page(name, media))
