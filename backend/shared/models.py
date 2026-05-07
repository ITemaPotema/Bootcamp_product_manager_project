from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

AlertType = Literal[
    "nda_leak",
    "secret_leak",
    "toxic",
    "conflict",
    "burnout",
    "praise",
    "decision",
]
AlertSeverity = Literal["low", "medium", "high", "critical", "info"]


class Alert(BaseModel):
    id: str
    type: AlertType
    severity: AlertSeverity
    chat: str
    team: str
    author: str
    summary: str
    ts: str
    resolved: bool | None = None


class Metric(BaseModel):
    value: float
    deltaPct: float
    spark: list[float]
    unit: str | None = None
    hint: str | None = None


class MetricsBundle(BaseModel):
    atmosphereScore: Metric
    activeChats: Metric
    alertsToday: Metric
    ndaBlocked: Metric


class ChatRow(BaseModel):
    id: str
    name: str
    team: str
    members: int
    atmosphere: int
    alerts: int
    activity: int
    trend: float


class TeamScore(BaseModel):
    team: str
    atmosphere: int
    burnout: int
    praise: int


class AlertBreakdownItem(BaseModel):
    type: AlertType
    count: int


class SentimentPoint(BaseModel):
    date: str
    positive: int
    neutral: int
    negative: int
    score: float


class HeatmapCell(BaseModel):
    day: int
    hour: int
    value: int


class DashboardSnapshot(BaseModel):
    generatedAt: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    metrics: MetricsBundle
    alerts: list[Alert]
    chats: list[ChatRow]
    sentiment: list[SentimentPoint]
    heatmap: list[HeatmapCell]
    teamScores: list[TeamScore]
    alertsBreakdown: list[AlertBreakdownItem]
    recentAlerts: list[Alert]
    topRiskChats: list[ChatRow]


class BotEventIn(BaseModel):
    trigger: Literal["nda", "conflict"]
    chat_id: int
    chat_name: str
    username: str
    text: str
    ts: str = Field(default_factory=lambda: datetime.utcnow().isoformat())


class LiveEvent(BaseModel):
    id: str
    kind: Literal["snapshot", "alert"]
    ts: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    payload: dict
