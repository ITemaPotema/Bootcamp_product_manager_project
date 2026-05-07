# ПомогИИ demo runbook

## 1) Prepare `.env`
- Copy `.env.demo` to `.env`.
- Fill values:
  - `BOT_TOKEN`
  - `DEMO_CHAT_ID` (group chat id for booth demo)
  - `MANAGER_CHAT_ID` (single manager Telegram id)

## 2) Start stack
```bash
docker compose --env-file .env up -d --build
```

## 3) Verify health
```bash
docker compose ps
```
Expected:
- `pomogii-api` healthy
- `pomogii-bot` running
- `pomogii-frontend` healthy

## 4) Demo flow
1. Open dashboard on `http://<host-ip>/`.
2. In Telegram demo chat send NDA trigger (example: `NDA roadmap token`).
   - message should be deleted by bot
   - dashboard receives new alert quickly
   - manager gets Telegram DM
3. Send conflict trigger (example: `you are stupid` / `ты бесишь`).
   - dashboard conflict-related metrics should rise
   - manager gets Telegram DM

## 5) Fallback
- If Telegram network unstable, keep dashboard open and restart bot:
```bash
docker compose restart bot
```
- If API is down:
```bash
docker compose logs api
docker compose restart api
```
