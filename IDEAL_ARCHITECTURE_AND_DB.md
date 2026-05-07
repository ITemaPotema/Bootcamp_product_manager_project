# ПомогИИ: Ideal Architecture and DB Schema

Этот документ описывает целевую (production-ready) архитектуру и модель данных для self-hosted/on-prem версии.

## 1) Контейнеры и роли

### Core runtime
- `pomogii-bot`: коннектор к Telegram, прием сообщений, базовые pre-checks.
- `pomogii-api`: основной backend API (REST/WebSocket/SSE), orchestration.
- `pomogii-worker`: фоновые задачи (агрегации, отчеты, ретраи, policy re-eval).
- `pomogii-frontend`: UI-дашборд для менеджеров/админов.

### Intelligence layer
- `pomogii-policy-engine`: rule-based детект (NDA/секреты/regex/patterns).
- `pomogii-llm-gateway`: единая точка вызова локальной LLM (inference + prompt templates).
- `local-llm-runtime` (например vLLM/TGI/Ollama): локальный запуск модели внутри контура клиента.

### Data and infra
- `postgres`: транзакционные данные, аудит, настройки, инциденты, метрики.
- `redis`: очередь задач, rate limit, ephemeral cache.
- `minio` (опционально): хранение артефактов (экспортов, датасетов для локального fine-tune).
- `reverse-proxy` (nginx/traefik, опционально): TLS, auth gateway, routing.

## 2) High-level взаимодействие контейнеров

```mermaid
flowchart LR
  TG[Telegram API] --> BOT[pomogii-bot]
  BOT --> API[pomogii-api]
  API --> POL[pomogii-policy-engine]
  API --> LLMGW[pomogii-llm-gateway]
  LLMGW --> LLM[local-llm-runtime]
  API --> PG[(PostgreSQL)]
  API --> REDIS[(Redis)]
  API --> FRONT[pomogii-frontend]
  WORK[pomogii-worker] --> PG
  WORK --> REDIS
  WORK --> MINIO[(MinIO optional)]
```

## 3) Основной runtime-поток (сообщение из чата)

```mermaid
sequenceDiagram
  participant U as User in Telegram Chat
  participant B as pomogii-bot
  participant A as pomogii-api
  participant P as policy-engine
  participant G as llm-gateway
  participant L as local-llm-runtime
  participant DB as PostgreSQL
  participant M as Manager UI

  U->>B: Message
  B->>A: event(message, metadata)
  A->>P: fast rule evaluation
  P-->>A: rule_result (nda/conflict/etc)
  alt high-risk rule hit
    A->>B: delete message command
    A->>DB: save incident + audit
    A-->>M: realtime alert
  else context needed
    A->>G: classify/summarize request
    G->>L: local inference
    L-->>G: classification + rationale
    G-->>A: scored output
    A->>DB: save incident + scores
    A-->>M: realtime alert
  end
```

## 4) Идеальная схема БД (ER)

```mermaid
erDiagram
  tenants ||--o{ projects : has
  tenants ||--o{ users : has
  tenants ||--o{ chats : has
  users ||--o{ memberships : has
  projects ||--o{ memberships : has

  chats ||--o{ messages : has
  messages ||--o{ detections : has
  detections ||--o{ incidents : creates
  incidents ||--o{ actions : triggers
  incidents ||--o{ incident_feedback : receives

  policies ||--o{ policy_versions : has
  policy_versions ||--o{ detections : used_by

  model_versions ||--o{ detections : inferred_by
  prompts ||--o{ detections : used_by

  users ||--o{ audit_logs : generates
  incidents ||--o{ notification_logs : emits
```

## 5) Таблицы (минимально необходимые)

### `tenants`
- `id (uuid, pk)`
- `name (text)`
- `plan (text)` — starter/business/enterprise
- `created_at (timestamptz)`

### `users`
- `id (uuid, pk)`
- `tenant_id (uuid, fk -> tenants.id)`
- `email (text, unique per tenant)`
- `display_name (text)`
- `role (text)` — admin/manager/viewer
- `created_at`

### `projects`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `name (text)`
- `status (text)` — active/paused
- `created_at`

### `memberships`
- `id (uuid, pk)`
- `project_id (uuid, fk)`
- `user_id (uuid, fk)`
- `role (text)`

### `chats`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `external_chat_id (text)` — id из Telegram
- `name (text)`
- `team (text)`
- `is_active (bool)`
- `created_at`

### `messages`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `chat_id (uuid, fk)`
- `external_message_id (text)`
- `author_external_id (text)`
- `author_display (text)`
- `message_ts (timestamptz)`
- `text_raw (text)` — можно хранить маскированно
- `text_masked (text)`
- `ingested_at (timestamptz)`

### `policies`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `name (text)` — NDA core, Toxicity core
- `type (text)` — nda/conflict/toxic/etc
- `is_active (bool)`

### `policy_versions`
- `id (uuid, pk)`
- `policy_id (uuid, fk)`
- `version (text)` — semver
- `rules_json (jsonb)`
- `created_at`

### `model_versions`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `name (text)` — local-llm-7b
- `version (text)`
- `is_active (bool)`
- `created_at`

### `prompts`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `name (text)`
- `version (text)`
- `template (text)`
- `created_at`

### `detections`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `message_id (uuid, fk -> messages.id)`
- `policy_version_id (uuid, fk, nullable)`
- `model_version_id (uuid, fk, nullable)`
- `prompt_id (uuid, fk, nullable)`
- `kind (text)` — nda_leak/conflict/toxic/burnout/etc
- `score (numeric)` — 0..1
- `severity (text)` — low/medium/high/critical
- `rationale (text)` — объяснение
- `created_at`

### `incidents`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `chat_id (uuid, fk)`
- `message_id (uuid, fk)`
- `detection_id (uuid, fk)`
- `status (text)` — open/ack/resolved/false_positive
- `summary (text)`
- `priority (text)`
- `opened_at`
- `resolved_at (nullable)`

### `actions`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `incident_id (uuid, fk)`
- `action_type (text)` — delete_message/notify_manager/escalate/create_ticket
- `action_status (text)` — success/failed/retried
- `payload_json (jsonb)`
- `executed_at`

### `notification_logs`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `incident_id (uuid, fk)`
- `channel (text)` — telegram/email/webhook/slack
- `recipient (text)`
- `status (text)`
- `sent_at`

### `incident_feedback`
- `id (uuid, pk)`
- `tenant_id (uuid, fk)`
- `incident_id (uuid, fk)`
- `user_id (uuid, fk)`
- `feedback (text)` — correct/incorrect/needs_context
- `comment (text, nullable)`
- `created_at`

### `audit_logs`
- `id (bigserial, pk)`
- `tenant_id (uuid, fk)`
- `user_id (uuid, fk, nullable)` — системное событие может быть без user
- `entity_type (text)`
- `entity_id (uuid, nullable)`
- `action (text)`
- `meta (jsonb)`
- `created_at`

## 6) Ключевые индексы (обязательно)

- `messages (tenant_id, chat_id, message_ts desc)`
- `detections (tenant_id, kind, created_at desc)`
- `incidents (tenant_id, status, opened_at desc)`
- `incidents (tenant_id, chat_id, opened_at desc)`
- `actions (tenant_id, incident_id, executed_at desc)`
- `notification_logs (tenant_id, incident_id, sent_at desc)`
- `audit_logs (tenant_id, created_at desc)`
- `policy_versions (policy_id, created_at desc)`
- `model_versions (tenant_id, is_active)`

## 7) Какие вызовы между контейнерами нужны

### Bot -> API
- `POST /v1/events/message`
  - payload: chat metadata + message + author + timestamp

### API -> Policy engine
- `POST /v1/policies/evaluate`
  - payload: normalized message
  - return: hits + severity + matched rules

### API -> LLM gateway
- `POST /v1/infer/classify`
  - payload: masked text + context window + policy hints
  - return: label + score + rationale

### API -> Frontend (realtime)
- `GET /v1/stream` (SSE) или WebSocket
  - события: `incident_opened`, `incident_updated`, `metrics_tick`

### Worker periodic jobs
- `*/1min`: агрегации для KPI
- `*/1h`: компактация сырых событий
- `*/1d`: отчеты/digest

## 8) Что важно для enterprise/on-prem

- Все контейнеры запускаются в контуре клиента.
- Данные не уходят наружу.
- Секреты через Vault/K8s secrets.
- Включен audit trail.
- Включены retention policies (например raw 90 дней, агрегаты 1 год).
- LLM runtime локальный, без внешнего API.

## 9) Минимальный roadmap до "full ready"

1. Перевести in-memory state в PostgreSQL (`messages`, `incidents`, `actions`, `audit_logs`).
2. Вынести rule engine в отдельный сервис (`policy-engine`).
3. Добавить `llm-gateway` + локальный runtime.
4. Включить RBAC и audit UI.
5. Добавить worker для агрегатов/отчетов.
6. Добавить миграции и release process (semver + rollback).

