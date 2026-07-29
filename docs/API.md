# API Reference

**DC Office Sahiwal AI Citizen Facilitation Chatbot**
_Powered by BITSOL Marketing (Private) Limited_

---

Base URL: `${APP_URL}` (for example `http://localhost:3000`).
All request and response bodies are JSON unless stated otherwise.

## Conventions

**Authentication.** Administrative endpoints read the `dcs_session` HTTP-only
cookie issued by `POST /api/auth/login`. Send it with `credentials: "include"`
from a browser, or `-b cookies.txt` from curl.

**Authorisation.** Each administrative endpoint requires a permission:

| Permission | Roles |
| --- | --- |
| `content.read` | Operator, Editor, Admin, Super Admin |
| `content.write` | Editor, Admin, Super Admin |
| `conversations.read` | Operator, Editor, Admin, Super Admin |
| `complaints.manage` | Operator, Admin, Super Admin |
| `training.upload` | Editor, Admin, Super Admin |
| `training.approve` | Admin, Super Admin |
| `analytics.read` | Operator, Editor, Admin, Super Admin |
| `users.manage` | Admin, Super Admin |
| `settings.manage` | Admin, Super Admin |
| `audit.read` | Admin, Super Admin |

**Errors.**

```json
{ "error": "Some fields are invalid.",
  "details": [{ "field": "question", "message": "String must contain at least 5 character(s)" }] }
```

| Status | Meaning |
| --- | --- |
| `400` | Validation failed |
| `401` | Not signed in |
| `403` | Signed in, but lacks the permission |
| `404` | Not found |
| `409` | Conflict (duplicate email) |
| `413` / `415` | Upload too large / unsupported type |
| `422` | Understood, but cannot be acted on (no extractable content) |
| `429` | Rate limited |
| `503` | A dependency is unavailable |

**Pagination.** List endpoints accept `?take=` (max 100) and `?skip=`, and
return `{ items, total, take, skip }`.

**Rate limits.**

| Endpoint | Limit |
| --- | --- |
| `POST /api/chat` | 30 per IP per minute |
| `POST /api/auth/login` | 10 per IP per 5 minutes |
| `POST /api/auth/register` | 5 per IP per hour |
| `POST /api/complaints` | 5 per IP per hour |
| `POST /api/feedback` | 10 per IP per hour |
| WhatsApp inbound | 20 per phone number per minute |

---

# Public endpoints

## `POST /api/chat`

Streams an assistant reply as Server-Sent Events.

**Body**

| Field | Type | Notes |
| --- | --- | --- |
| `messages` | array | 1–50 turns of `{ role: "user" \| "assistant", content }`, each ≤ 4000 chars |
| `conversationRef` | string? | Reuse to continue a conversation |
| `language` | `"en" \| "ur" \| "pa"`? | Defaults to `en` |

**Response** — `text/event-stream`:

```
data: {"type":"chunk","text":"To obtain a Domicile Certificate"}
data: {"type":"chunk","text":", visit the Revenue counter…"}
data: {"type":"done","ticketId":"DCO-7F3K2Q9A"}
```

`ticketId` is present only when the turn was escalated to a human operator.
A failure mid-stream emits `{"type":"error","message":"…"}`.

```bash
curl -N http://localhost:3000/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"language":"en","messages":[{"role":"user","content":"How do I apply for a domicile certificate?"}]}'
```

## `GET /api/services`

Service catalogue. `?department=<slug>` filters by department. Falls back to the
bundled catalogue when the database is unreachable (`"source":"bundled"`).

## `GET /api/departments`

Departments and sections, with a service count each.

## `GET /api/announcements`

Published, non-archived, in-window announcements, pinned first.
`?type=NOTICE|PRESS_RELEASE|EMERGENCY|HOLIDAY|GENERAL`, `?take=` (max 50).

## `GET /api/faqs`

Knowledge entries flagged as public FAQs. `?category=` filters.

## `GET /api/forms`

Published downloadable forms. `?category=` filters.

## `GET /api/forms/{id}/download`

Records the download and redirects (302) to the file. Unpublished forms 404.

## `GET /api/emergency-contacts`

Helpline directory, featured first. `?category=` filters.

## `POST /api/complaints`

Registers a complaint and returns its tracking reference.

**Body**

| Field | Type | Notes |
| --- | --- | --- |
| `category` | enum | `REVENUE`, `LAND_DISPUTE`, `NADRA`, `BIRTH_DEATH`, `MARRIAGE`, `CORRUPTION`, `PUBLIC_SERVICE`, `ARMS_LICENSE`, `CHARACTER_CERTIFICATE`, `ENCROACHMENT`, `STAFF_CONDUCT`, `OTHER` |
| `description` | string | 20–4000 characters |
| `location` | string? | |
| `department` | string? | |
| `latitude` / `longitude` | number? | |

**`201`**

```json
{ "complaint": { "reference": "CMP-7F3K2Q9A", "status": "RECEIVED", "createdAt": "…" },
  "message": "Your complaint has been recorded. Keep this reference number…" }
```

## `GET /api/complaints?reference=CMP-…`

Status lookup for a complaint reference.

## `POST /api/feedback`

`{ rating: 1–5, comment?, language?, channel?, conversationRef? }` → `201`.

## `GET /api/health`

Liveness and dependency probe. `200` healthy, `503` degraded.

```json
{ "status": "healthy", "provider": "claude", "model": "claude-opus-4-8",
  "checks": { "app": "ok", "database": "ok", "redis": "ok" },
  "timestamp": "2026-07-29T09:00:00.000Z" }
```

---

# Authentication

| Endpoint | Purpose |
| --- | --- |
| `POST /api/auth/login` | `{ email, password }` → sets `dcs_session`, returns the user |
| `POST /api/auth/register` | `{ name, email, password, phone? }` → creates a **citizen** account |
| `POST /api/auth/logout` | Clears the session |
| `GET /api/auth/me` | Current user and their permissions, or `{ "user": null }` |

Self-registration always creates a `CITIZEN`. Staff roles are assigned by an
administrator through Admin → Users.

---

# Administrative endpoints

## Content collections

These six resources share an identical interface:

| Resource | Path |
| --- | --- |
| Knowledge base | `/api/admin/knowledge` |
| Departments | `/api/admin/departments` |
| Services | `/api/admin/services` |
| Announcements | `/api/admin/announcements` |
| Downloadable forms | `/api/admin/forms` |
| Emergency contacts | `/api/admin/emergency-contacts` |

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/…?q=&take=&skip=` | `content.read` |
| `POST` | `/…` | `content.write` |
| `GET` | `/…/{id}` | `content.read` |
| `PATCH` | `/…/{id}` | `content.write` |
| `DELETE` | `/…/{id}` | `content.write` |

Every write is recorded in the audit log. Knowledge-base writes also invalidate
the assistant's retrieval cache, so an edit is live on the next answer.

**Knowledge entry**

```json
{ "slug": "rev-domicile",
  "category": "Revenue Department",
  "question": "How do I apply for a Domicile Certificate in Sahiwal?",
  "answer": "Visit the Revenue Department counter…",
  "keywords": ["domicile", "residence certificate"],
  "language": "EN", "isActive": true, "isFaq": true, "sortOrder": 0 }
```

`slug` is immutable after creation.

**Service** — `slug`, `title`, `titleUr`, `titlePa`, `description`,
`descriptionUr`, `descriptionPa`, `procedure`, `documents[]`, `fee`,
`processingTime`, `departmentId`, `isActive`, `sortOrder`.

**Announcement** — `title`/`titleUr`/`titlePa`, `body`/`bodyUr`/`bodyPa`,
`type`, `isPublished`, `isPinned`, `isArchived`, `scheduledAt`, `expiresAt`.

**Emergency contact** — `name`/`nameUr`/`namePa`, `phone`, `altPhone`,
`category`, `description`, `isFeatured`, `isActive`, `sortOrder`.

## `POST /api/admin/forms/upload`

`multipart/form-data` with `file`. Permission: `content.write`.
Returns `{ fileUrl, fileName, mimeType, size }` to save against a form record.

## Users — `users.manage`

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/admin/users?q=&role=` | Never returns password hashes |
| `POST` | `/api/admin/users` | `{ name, email, password, role, phone? }` |
| `PATCH` | `/api/admin/users/{id}` | `{ name?, role?, phone?, isActive?, password? }` |
| `DELETE` | `/api/admin/users/{id}` | **Deactivates**; does not delete |

Only a `SUPER_ADMIN` may create, modify or remove another `SUPER_ADMIN`. You
cannot deactivate or delete your own account.

## Conversations — `conversations.read`

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/admin/conversations?channel=&language=&q=` | List with message counts |
| `GET` | `/api/admin/conversations/{id}` | Full transcript with tickets |

## Complaints — `complaints.manage`

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/admin/complaints?status=&category=&q=` | Includes a status summary |
| `GET` | `/api/admin/complaints/{id}` | With attachments and complainant |
| `PATCH` | `/api/admin/complaints/{id}` | `{ status?, department? }` |

## Feedback — `analytics.read`

`GET /api/admin/feedback?rating=` → items plus
`summary: { average, responses, distribution }`.

## Notifications

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/api/admin/notifications?status=` | `content.read` |
| `POST` | `/api/admin/notifications` | `content.write` |

`POST` body: `{ channel: "EMAIL"|"SMS"|"WHATSAPP"|"PUSH", to, subject?, body, userId? }`.
Delivery is attempted immediately; if the channel is not configured the record
stays `QUEUED` and is visible in the console.

## AI training

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/api/admin/training?status=` | `training.upload` |
| `POST` | `/api/admin/training` | `training.upload` |
| `GET` | `/api/admin/training/{id}` | `training.upload` |
| `POST` | `/api/admin/training/{id}/review` | `training.approve` |
| `DELETE` | `/api/admin/training/{id}` | `training.approve` |

**Upload** — `multipart/form-data`: `file` (required), `title`, `docType`
(`NOTIFICATION`, `SOP`, `CIRCULAR`, `CITIZEN_CHARTER`, `POLICY`,
`SERVICE_MANUAL`, `FAQ`, `OTHER`), `language`, `category`.
Accepts `.pdf .doc .docx .xls .xlsx .csv .txt .md`, up to 20 MB.

```json
{ "document": { "id": "…", "status": "PENDING", "notes": "Text extracted (pdf-scan), 18422 characters." },
  "extraction": { "ok": true, "characters": 18422, "method": "pdf-scan" } }
```

**`GET /{id}`** returns the document plus a `preview` of the knowledge entries
approval would create — review this before approving.

**Review** — `{ "action": "approve" | "reject", "notes"?: string }`.
Approving writes the derived entries and drops the retrieval cache.
Rejecting deletes the entries that document created. `422` if no
question-and-answer content could be identified.

## Settings — `settings.manage`

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/admin/settings?group=` | Stored values plus unset defaults |
| `PUT` | `/api/admin/settings` | `{ settings: [{ key, value, group, label? }] }` |

Groups: `general`, `office`, `ai`, `languages`, `whatsapp`, `notifications`.
Values are arbitrary JSON.

## Analytics — `analytics.read`

`GET /api/admin/analytics?days=30` (7–90).

```json
{ "range": { "from": "…", "to": "…" },
  "totals": { "conversations": 412, "messages": 1638, "citizens": 88,
              "complaints": 12, "serviceRequests": 0, "whatsappMessages": 590 },
  "activeUsers": 37, "avgResponseMs": 2140,
  "satisfaction": { "average": 4.31, "responses": 96 },
  "languageUsage": [{ "language": "ur", "count": 240 }],
  "topServices": [{ "label": "Domicile Certificate Application Form", "count": 61 }],
  "topQuestions": [{ "label": "domicile", "count": 88 }],
  "daily": [{ "date": "2026-07-01", "conversations": 14, "messages": 52, "visitors": 14 }] }
```

## Audit log — `audit.read`

`GET /api/admin/audit?action=&entity=&take=&skip=` — append-only; there is no
write endpoint.

## `GET /api/files/{folder}/{name}`

Serves an uploaded file. `folder` is `forms` (public) or `training`
(staff only — `401` otherwise). File names are validated against path
traversal.

---

# WhatsApp webhook

## `GET /api/whatsapp/webhook`

Meta's verification handshake. Echoes `hub.challenge` when `hub.verify_token`
matches `WHATSAPP_VERIFY_TOKEN`, otherwise `403`.

## `POST /api/whatsapp/webhook`

Inbound messages. The `X-Hub-Signature-256` header is verified against
`WHATSAPP_APP_SECRET` when set; a mismatch returns `401`. Otherwise the route
always returns `200` — a non-200 makes Meta retry, which would duplicate
replies — and processes the payload asynchronously.

Handled interactive ids:

| Prefix | Action |
| --- | --- |
| `svc:<service>` | Answer that service's question |
| `nav:menu` | Send the main menu |
| `nav:forms` | Send published form PDFs |
| `nav:lang` | Offer the language buttons |
| `lang:<en\|ur\|pa>` | Set the conversation language |

The channel is inert unless `whatsapp.enabled` is `true` in Admin → Settings and
`WHATSAPP_PHONE_ID` / `WHATSAPP_TOKEN` are configured.
