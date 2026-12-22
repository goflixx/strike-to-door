# strike-to-door

# Ludo Strike (MVP)

## Run locally (Python 3.10+)
    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    uvicorn server:app --host 0.0.0.0 --port 8000
Open http://localhost:8000 in four tabs. "Create private room" in one, "Join room" with its code in the other three.
Phones on the same Wi-Fi use http://YOUR-COMPUTER-IP:8000.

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
        ExecStart=/opt/ludo-strike/.venv/bin/uvicorn server:app --host 127.0.0.1 --port 8000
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

## Next stage
Google OAuth, PostgreSQL schema and .env example, Redis, profiles, history, leaderboard, XP, missions, chat, emoji, spectators, themes, music.
