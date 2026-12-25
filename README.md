# TwinTrek

## Run locally (Python 3.10+)
    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    uvicorn app.main:app --host 0.0.0.0 --port 8000
Open http://localhost:8000 in four tabs. "Create private room" in one, "Join room" with its code in the other three.
Phones on the same Wi-Fi use http://YOUR-COMPUTER-IP:8000.

## Project layout
- `app/main.py` configures FastAPI and keeps the existing page and asset URLs; `app/routes/` contains authentication, account, and multiplayer WebSocket endpoints.
- `app/templates/` contains the game and sign-in pages. `app/static/css/` holds the game and login stylesheets.
- `app/static/js/core/` creates the Three.js scene and renderer, owns runtime state and the render loop, and checks for updates.
- `app/static/js/characters/` contains the shared character builder plus male and female appearance definitions.
- `app/static/js/world/` contains shared environment and terrain generation; `app/static/js/objects/` contains platforms, hazards, gates, checkpoints, and props.
- `app/static/js/mechanics/` contains movement, collision, progression, multiplayer room handling, and generated audio.
- `app/static/js/levels/` contains the shared level builder, each map definition, and the Map 1-specific world extension.
- `app/static/js/assets/` contains the procedural texture generator. `app/static/js/ui/` contains the map selector, shop/account UI, home screen, matchmaking, voice chat, and login UI.
- `app/static/js/game.js` remains the game bootstrap/coordinator. The game page loads these classic scripts in dependency order; their shared globals and Map 1 extension rely on that order.
- `app/static/images/` contains the app icons. There are no GLB/GLTF assets yet; the folder layout leaves asset loading for a later upgrade without adding a loader or changing the renderer.

## Rules chosen where the brief was silent
- Each 100s cycle has twenty 5s slots; four random slots show a key for 3s.
- First correct tap moves you +2 boxes (never onto Door Home). One guess per key. Keys don't trigger Katte.
- Door Home needs no exact roll. A 20s timeout auto-rolls, or forfeits an unused power.

## Ubuntu VPS
1. `sudo apt install python3-venv nginx certbot python3-certbot-nginx`
2. Copy this folder to /opt/ludo-strike and create the venv as above.
3. /etc/systemd/system/ludo.service:

        [Service]
        User=www-data
        WorkingDirectory=/opt/ludo-strike
        ExecStart=/opt/ludo-strike/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
        Restart=always
        [Install]
        WantedBy=multi-user.target

4. Nginx site (link into sites-enabled):

        server {
          listen 80;
          server_name your.domain;
          location / {
            proxy_pass http://127.0.0.1:8000;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_read_timeout 3600s;
          }
        }

5. `sudo systemctl enable --now ludo && sudo systemctl reload nginx && sudo certbot --nginx -d your.domain`

Use one worker only: rooms live in memory and are lost on restart.

## Koyeb
Deploy with the repository's Dockerfile. The container listens on `0.0.0.0` and uses Koyeb's `PORT` environment variable (defaulting to `8000`); keep the instance to one worker because multiplayer rooms are in memory.

## Next stage
Google OAuth, PostgreSQL schema and .env example, Redis, profiles, history, leaderboard, XP, missions, chat, emoji, spectators, themes, music.
