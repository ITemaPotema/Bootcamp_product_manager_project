from __future__ import annotations

import asyncio
import os
import re
from datetime import datetime

import httpx
from aiogram import Bot, Dispatcher, F
from aiogram.enums import ParseMode
from aiogram.types import Message

API_BASE_URL = os.getenv("API_BASE_URL", "http://api:8000")
BOT_TOKEN = os.getenv("BOT_TOKEN", "")
MANAGER_CHAT_ID = int(os.getenv("MANAGER_CHAT_ID", "0"))
DEMO_CHAT_ID = int(os.getenv("DEMO_CHAT_ID", "0"))

NDA_PATTERNS = [
    re.compile(p, re.IGNORECASE)
    for p in [
        r"\bnda\b",
        r"\bconfidential\b",
        r"\broadmap\b",
        r"\bsalary\b",
        r"\btoken\b",
        r"\bsecret\b",
        r"\bкфд\b",
    ]
]
CONFLICT_PATTERNS = [
    re.compile(p, re.IGNORECASE)
    for p in [
        r"\bstupid\b",
        r"\bidiot\b",
        r"\bhate\b",
        r"\bfuck\b",
        r"туп(ой|ая|ые)",
        r"ненавижу",
        r"бесишь",
    ]
]

_last_seen: dict[tuple[str, str], float] = {}
RATE_WINDOW_SECONDS = int(os.getenv("RATE_WINDOW_SECONDS", "4"))

dp = Dispatcher()


def detect_trigger(text: str) -> str | None:
    for pattern in NDA_PATTERNS:
        if pattern.search(text):
            return "nda"
    for pattern in CONFLICT_PATTERNS:
        if pattern.search(text):
            return "conflict"
    return None


def allow_event(username: str, text: str) -> bool:
    key = (username.lower(), text.lower().strip())
    now = datetime.utcnow().timestamp()
    prev = _last_seen.get(key)
    if prev is not None and now - prev < RATE_WINDOW_SECONDS:
        return False
    _last_seen[key] = now
    return True


async def post_event(trigger: str, message: Message) -> None:
    payload = {
        "trigger": trigger,
        "chat_id": message.chat.id,
        "chat_name": message.chat.title or "demo-chat",
        "username": message.from_user.full_name if message.from_user else "unknown",
        "text": message.text or "",
        "ts": datetime.utcnow().isoformat(),
    }
    async with httpx.AsyncClient(timeout=5.0) as client:
        await client.post(f"{API_BASE_URL}/events", json=payload)


async def notify_manager(bot: Bot, trigger: str, message: Message) -> None:
    if MANAGER_CHAT_ID == 0:
        return
    icon = "🚨" if trigger == "nda" else "⚠️"
    title = "NDA trigger" if trigger == "nda" else "Conflict trigger"
    user = message.from_user.full_name if message.from_user else "unknown"
    chat_name = message.chat.title or str(message.chat.id)
    text = (
        f"{icon} <b>{title}</b>\n"
        f"Чат: <code>{chat_name}</code>\n"
        f"Пользователь: <b>{user}</b>\n"
        f"Текст: <i>{(message.text or '')[:300]}</i>"
    )
    await bot.send_message(MANAGER_CHAT_ID, text, parse_mode=ParseMode.HTML)


async def send_startup_intro(bot: Bot) -> None:
    if DEMO_CHAT_ID == 0:
        return
    intro = (
        "👋 <b>ПомогИИ bot online</b>\n"
        "Я demo-бот для мониторинга атмосферы чата.\n\n"
        "Тишина в чате — мой любимый саундтрек, но NDA я ем на завтрак ☕\n\n"
        "Что делаю:\n"
        "• удаляю сообщения с NDA-триггерами;\n"
        "• фиксирую конфликтные триггеры;\n"
        "• отправляю алерты менеджеру и в dashboard.\n\n"
        "Тестовые триггеры:\n"
        "• NDA: <code>nda</code>, <code>confidential</code>, <code>secret</code>;\n"
        "• Conflict: <code>hate</code>, <code>идиот</code>, <code>бесишь</code>."
    )
    try:
        await bot.send_message(DEMO_CHAT_ID, intro, parse_mode=ParseMode.HTML)
    except Exception:
        # Startup announcement is optional for demo UX.
        pass


@dp.message(F.text)
async def on_message(message: Message, bot: Bot) -> None:
    if DEMO_CHAT_ID and message.chat.id != DEMO_CHAT_ID:
        return
    trigger = detect_trigger(message.text or "")
    if trigger is None:
        return
    username = message.from_user.full_name if message.from_user else "unknown"
    if not allow_event(username, message.text or ""):
        return

    if trigger == "nda":
        try:
            await bot.delete_message(chat_id=message.chat.id, message_id=message.message_id)
        except Exception:
            # keep going to still show alert in dashboard
            pass

    await post_event(trigger, message)
    await notify_manager(bot, trigger, message)


async def main() -> None:
    if not BOT_TOKEN:
        raise RuntimeError("BOT_TOKEN is required")
    bot = Bot(BOT_TOKEN)
    await send_startup_intro(bot)
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
