from __future__ import annotations

import asyncio
import json
import os
from contextlib import asynccontextmanager
from datetime import datetime

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse

from shared.models import BotEventIn, LiveEvent
from shared.state import DemoState

API_HOST = os.getenv("API_HOST", "0.0.0.0")
API_PORT = int(os.getenv("API_PORT", "8000"))

state = DemoState()
subscribers: set[asyncio.Queue[LiveEvent]] = set()


def _serialize_sse(event: LiveEvent) -> str:
    return f"event: {event.kind}\ndata: {event.model_dump_json()}\n\n"


async def publish(event: LiveEvent) -> None:
    stale: list[asyncio.Queue[LiveEvent]] = []
    for queue in subscribers:
        try:
            queue.put_nowait(event)
        except asyncio.QueueFull:
            stale.append(queue)
    for queue in stale:
        subscribers.discard(queue)


@asynccontextmanager
async def lifespan(_: FastAPI):
    # initial heartbeat task can be added here later
    yield


app = FastAPI(title="ПомогИИ Demo API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/healthz")
def healthz() -> dict:
    return {"ok": True, "ts": datetime.utcnow().isoformat()}


@app.get("/dashboard/snapshot")
def dashboard_snapshot() -> JSONResponse:
    snapshot = state.snapshot()
    return JSONResponse(snapshot.model_dump(mode="json"))


@app.post("/events")
async def ingest_event(event: BotEventIn) -> JSONResponse:
    alert = state.apply_event(event)
    live_event = LiveEvent(
        id=alert.id,
        kind="alert",
        payload={
            "alert": alert.model_dump(mode="json"),
            "snapshot": state.snapshot().model_dump(mode="json"),
        },
    )
    await publish(live_event)
    return JSONResponse({"ok": True, "alertId": alert.id})


@app.get("/stream")
async def stream() -> StreamingResponse:
    queue: asyncio.Queue[LiveEvent] = asyncio.Queue(maxsize=64)
    subscribers.add(queue)

    async def event_gen():
        initial = LiveEvent(
            id=f"snapshot_{int(datetime.utcnow().timestamp())}",
            kind="snapshot",
            payload=state.snapshot().model_dump(mode="json"),
        )
        yield _serialize_sse(initial)
        try:
            while True:
                event = await queue.get()
                yield _serialize_sse(event)
        finally:
            subscribers.discard(queue)

    return StreamingResponse(
        event_gen(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )

