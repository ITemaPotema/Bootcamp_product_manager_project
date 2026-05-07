from __future__ import annotations

import random
import string
from datetime import datetime, timedelta

from .models import (
    Alert,
    AlertBreakdownItem,
    BotEventIn,
    ChatRow,
    DashboardSnapshot,
    HeatmapCell,
    Metric,
    MetricsBundle,
    SentimentPoint,
    TeamScore,
)

TEAMS = [
    "Engineering",
    "Product",
    "Design",
    "Marketing",
    "Data",
    "QA",
    "BizDev",
    "HR",
    "Leadership",
    "Company",
]
CHAT_NAMES = [
    "#product-launch",
    "#core-platform",
    "#design-review",
    "#growth",
    "#backend",
    "#frontend",
    "#data-platform",
    "#qa",
    "#partners-sync",
    "#hiring",
    "#general",
    "#leadership",
]


def _rid(prefix: str) -> str:
    token = "".join(random.choices(string.ascii_lowercase + string.digits, k=7))
    return f"{prefix}_{token}"


def _spark(seed: float, length: int = 14) -> list[float]:
    out: list[float] = []
    value = seed
    for _ in range(length):
        value += (random.random() - 0.5) * max(1, abs(seed) * 0.06)
        out.append(round(max(0, value), 1))
    return out


class DemoState:
    def __init__(self) -> None:
        self.metrics = self._generate_metrics()
        self.chats = self._generate_chats()
        self.alerts = self._generate_alerts(12)
        self.sentiment = self._generate_sentiment()
        self.heatmap = self._generate_heatmap()
        self._rebuild_derived()

    def _generate_metrics(self) -> MetricsBundle:
        atmosphere = random.randint(64, 84)
        active_chats = random.randint(70, 210)
        alerts_today = random.randint(2, 14)
        nda_blocked = random.randint(8, 35)
        return MetricsBundle(
            atmosphereScore=Metric(
                value=atmosphere,
                deltaPct=round(random.uniform(-4, 6), 1),
                spark=_spark(atmosphere - 4),
                unit="/100",
                hint="Совокупный индекс настроения по всем чатам",
            ),
            activeChats=Metric(
                value=active_chats,
                deltaPct=round(random.uniform(-3, 5), 1),
                spark=_spark(active_chats - 8),
                hint="Чатов с активностью за 24ч",
            ),
            alertsToday=Metric(
                value=alerts_today,
                deltaPct=round(random.uniform(-20, 20), 1),
                spark=_spark(alerts_today + 3),
                hint="Инцидентов с момента 00:00",
            ),
            ndaBlocked=Metric(
                value=nda_blocked,
                deltaPct=round(random.uniform(-8, 28), 1),
                spark=_spark(max(2, nda_blocked - 6)),
                hint="Утечек NDA автоматически удалено за неделю",
            ),
        )

    def _generate_chats(self) -> list[ChatRow]:
        names = random.sample(CHAT_NAMES, k=min(10, len(CHAT_NAMES)))
        rows: list[ChatRow] = []
        for name in names:
            rows.append(
                ChatRow(
                    id=_rid("c"),
                    name=name,
                    team=random.choice(TEAMS),
                    members=random.randint(6, 70),
                    atmosphere=random.randint(62, 92),
                    alerts=random.randint(0, 6),
                    activity=random.randint(20, 600),
                    trend=round(random.uniform(-6, 6), 1),
                ),
            )
        return rows

    def _generate_alerts(self, count: int) -> list[Alert]:
        items: list[Alert] = []
        for _ in range(count):
            chat = random.choice(self.chats)
            kind = random.choice(["nda_leak", "conflict", "toxic", "burnout"])
            summary = {
                "nda_leak": "Удалено сообщение с NDA-триггером",
                "conflict": "Обнаружен конфликтный триггер в чате",
                "toxic": "Обнаружен токсичный паттерн в обсуждении",
                "burnout": "Ночная активность выше нормы",
            }[kind]
            sev = "high" if kind in ("nda_leak", "conflict") else "medium"
            items.append(
                Alert(
                    id=_rid("a"),
                    type=kind,  # type: ignore[arg-type]
                    severity=sev,  # type: ignore[arg-type]
                    chat=chat.name,
                    team=chat.team,
                    author="System",
                    summary=summary,
                    ts=(datetime.utcnow() - timedelta(minutes=random.randint(5, 3000))).isoformat(),
                )
            )
        return sorted(items, key=lambda x: x.ts, reverse=True)

    def _generate_sentiment(self) -> list[SentimentPoint]:
        now = datetime.utcnow()
        out: list[SentimentPoint] = []
        baseline = random.randint(64, 76)
        for i in range(29, -1, -1):
            dt = now - timedelta(days=i)
            score = max(45, min(95, baseline + random.uniform(-8, 8)))
            positive = int(score * 0.65)
            negative = int((100 - score) * 0.45)
            neutral = max(0, 100 - positive - negative)
            out.append(
                SentimentPoint(
                    date=dt.date().isoformat(),
                    positive=positive,
                    neutral=neutral,
                    negative=negative,
                    score=round(score, 1),
                )
            )
        return out

    def _generate_heatmap(self) -> list[HeatmapCell]:
        cells: list[HeatmapCell] = []
        for day in range(7):
            for hour in range(24):
                if 9 <= hour <= 19:
                    base = 55
                elif 7 <= hour <= 22:
                    base = 25
                else:
                    base = 4
                cells.append(
                    HeatmapCell(day=day, hour=hour, value=max(0, int(base + random.uniform(-10, 10))))
                )
        return cells

    def _rebuild_derived(self) -> None:
        teams_agg: dict[str, dict[str, int]] = {}
        for chat in self.chats:
            node = teams_agg.setdefault(chat.team, {"total": 0, "count": 0, "alerts": 0})
            node["total"] += chat.atmosphere
            node["count"] += 1
            node["alerts"] += chat.alerts
        self.team_scores = [
            TeamScore(
                team=name,
                atmosphere=round(val["total"] / max(1, val["count"])),
                burnout=max(0, round((val["alerts"] / max(1, val["count"])) * 10)),
                praise=max(0, round((val["total"] / max(1, val["count"])) / 12)),
            )
            for name, val in teams_agg.items()
        ]
        self.team_scores.sort(key=lambda x: x.atmosphere, reverse=True)

        types_order = ["nda_leak", "secret_leak", "toxic", "conflict", "burnout", "praise", "decision"]
        counts: dict[str, int] = {k: 0 for k in types_order}
        for alert in self.alerts:
            counts[alert.type] = counts.get(alert.type, 0) + 1
        self.alerts_breakdown = [
            AlertBreakdownItem(type=t, count=counts[t]) for t in types_order if counts[t] > 0
        ]
        self.recent_alerts = self.alerts[:8]
        self.top_risk_chats = sorted(self.chats, key=lambda x: (-x.alerts, x.atmosphere))[:6]

    def apply_event(self, event: BotEventIn) -> Alert:
        chat_name = event.chat_name if event.chat_name.startswith("#") else f"#{event.chat_name}"
        chat = next((c for c in self.chats if c.name == chat_name), None)
        if chat is None:
            chat = ChatRow(
                id=_rid("c"),
                name=chat_name,
                team=random.choice(TEAMS),
                members=random.randint(8, 55),
                atmosphere=random.randint(66, 86),
                alerts=0,
                activity=random.randint(20, 120),
                trend=round(random.uniform(-2, 4), 1),
            )
            self.chats.insert(0, chat)

        is_nda = event.trigger == "nda"
        alert = Alert(
            id=_rid("a"),
            type="nda_leak" if is_nda else "conflict",
            severity="critical" if is_nda else "high",
            chat=chat.name,
            team=chat.team,
            author=event.username or "unknown",
            summary="Удалено сообщение с NDA-триггером" if is_nda else "Зафиксирован конфликтный триггер",
            ts=event.ts,
        )
        self.alerts.insert(0, alert)
        chat.alerts += 1
        chat.activity += 1
        chat.atmosphere = max(40, chat.atmosphere - (4 if is_nda else 7))
        chat.trend = round(chat.trend - (0.4 if is_nda else 0.8), 1)

        self.metrics.alertsToday.value += 1
        self.metrics.alertsToday.spark = (self.metrics.alertsToday.spark + [self.metrics.alertsToday.value])[-14:]
        if is_nda:
            self.metrics.ndaBlocked.value += 1
            self.metrics.ndaBlocked.spark = (self.metrics.ndaBlocked.spark + [self.metrics.ndaBlocked.value])[-14:]

        # affect sentiment tail and heatmap to make graph visibly react
        if self.sentiment:
            tail = self.sentiment[-1]
            tail.score = max(35, round(tail.score - (1.2 if is_nda else 2.2), 1))
            tail.negative = min(95, tail.negative + (2 if is_nda else 4))
            tail.positive = max(0, tail.positive - (2 if is_nda else 4))
            tail.neutral = max(0, 100 - tail.positive - tail.negative)

        hour = datetime.utcnow().hour
        day = datetime.utcnow().weekday()
        for cell in self.heatmap:
            if cell.day == day and cell.hour == hour:
                cell.value += 8 if is_nda else 12
                break

        self._rebuild_derived()
        return alert

    def snapshot(self) -> DashboardSnapshot:
        return DashboardSnapshot(
            metrics=self.metrics,
            alerts=self.alerts,
            chats=self.chats,
            sentiment=self.sentiment,
            heatmap=self.heatmap,
            teamScores=self.team_scores,
            alertsBreakdown=self.alerts_breakdown,
            recentAlerts=self.recent_alerts,
            topRiskChats=self.top_risk_chats,
        )
