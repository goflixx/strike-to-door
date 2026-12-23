FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY css ./css
COPY server.py auth.py social.py adventure.py adventure.html manifest.webmanifest sw.js icon-192.png icon-512.png home.js index.html login.html ./
ENV PORT=8000
EXPOSE 8000
CMD ["sh", "-c", "exec uvicorn server:app --host 0.0.0.0 --port ${PORT} --workers 1"]
