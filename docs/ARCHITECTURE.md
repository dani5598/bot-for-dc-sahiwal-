# Architecture

**DC Office Sahiwal AI Citizen Facilitation Chatbot**
_Powered by BITSOL Marketing (Private) Limited_

---

## Overview

```
                    ┌──────────────┐        ┌──────────────┐
  Citizen (web) ───▶│   /chat      │        │  WhatsApp    │◀─── Citizen (phone)
                    │  ChatWindow  │        │ Cloud API    │
                    └──────┬───────┘        └──────┬───────┘
                           │ SSE                   │ webhook
                    ┌──────▼───────────────────────▼───────┐
                    │          Next.js App Router          │
                    │  /api/chat        /api/whatsapp/…    │
                    └──────┬───────────────────────────────┘
                           │
                    ┌──────▼───────┐
                    │  lib/ai      │  retrieve → prompt → provider
                    └──┬────────┬──┘
                       │        │
        ┌──────────────▼──┐  ┌──▼──────────────┐
        │ KnowledgeEntry  │  │ Claude / OpenAI │
        │  (PostgreSQL)   │  │ Ollama / Gemini │
        └────────▲────────┘  └─────────────────┘
                 │
        ┌────────┴────────┐
        │  /admin console │  staff edit content, approve training docs
        └─────────────────┘
```

## Design principles

### 1. The knowledge base is the product

The model is a language interface; the *content* is what makes the assistant
useful or dangerous. Everything therefore flows through `KnowledgeEntry`:

- Staff edit entries directly in Admin → Knowledge Base.
- Public FAQs are entries flagged `isFaq` — one source of truth, so what is
  published and what the assistant says cannot drift apart.
- Approved AI-training documents write entries tagged with `sourceDocId`, so a
  rejection can remove exactly what a document contributed.

`src/data/knowledge-base.ts` is the seed **and** the offline fallback: if
PostgreSQL is unreachable the assistant still answers from the bundled content
rather than failing.

### 2. Retrieval, then a constrained prompt

`lib/ai/knowledge.ts` scores entries by keyword overlap against the citizen's
message and returns the top matches. It is deliberately dependency-free —
deterministic, debuggable, and adequate for a curated few-hundred-entry base.
The call sites are async so vector search can replace it without touching them.

`lib/ai/system-prompt.ts` then builds a prompt that includes those entries and
the grounding rules: answer from the knowledge base, never invent a fee or a
phone number, name the responsible department, and when the base does not cover
the question emit one exact sentence and nothing invented around it.

### 3. Provider independence

`lib/ai/index.ts` resolves a provider from `AI_PROVIDER`. All four providers
implement the same `streamChat` interface, so the district administration can
move between a hosted API and a locally hosted model without a code change —
useful if data-residency rules change.

### 4. Degradation over failure

A public helpline should stay up:

| Dependency | Missing behaviour |
| --- | --- |
| PostgreSQL | Assistant uses the bundled knowledge base; persistence skipped |
| Redis | Rate limiting fails **open** — availability over strictness |
| WhatsApp credentials | Channel inert; notifications stay `QUEUED`, visible to staff |
| SMTP / SMS | Notifications stay `QUEUED` rather than being dropped silently |

### 5. One CRUD implementation

Six content modules share one shape: list with search and paging, create,
update, delete — each permission-gated and audited. `lib/admin/crud.ts`
generates those handlers from a resource descriptor, and
`components/admin/ResourceManager.tsx` renders the matching screen from a field
definition. Adding a module is a descriptor plus a field list, not another
thousand lines that will drift.

## Request flows

### Web chat

1. `ChatWindow` POSTs the transcript and selected language to `/api/chat`.
2. The route rate-limits by IP, validates with Zod, and checks for escalation
   triggers.
3. `streamAssistantReply` retrieves knowledge, builds the prompt, and streams
   provider output back as Server-Sent Events.
4. After the stream closes, the exchange is persisted best-effort —
   `Conversation`, two `Message` rows (with `responseMs` for the analytics
   average), and a `Ticket` when the turn was escalated.

### WhatsApp

1. Meta POSTs to `/api/whatsapp/webhook`; the HMAC-SHA256 signature is verified
   against `WHATSAPP_APP_SECRET`.
2. The route returns `200` immediately — a non-200 makes Meta retry, which would
   duplicate replies.
3. Each message is throttled per phone number, then routed: menu selections
   (`svc:` / `nav:` / `lang:` / `form:`) short-circuit to a canned action; free
   text goes to the assistant with the last ten turns as context.
4. The reply is chunked to WhatsApp's length limit and followed by reply
   buttons.

Conversation state is the `Conversation` row keyed `WA-<phone>`, so history and
language preference persist across days without an in-memory session store.

### AI training

```
upload ──▶ store file ──▶ extract text ──▶ status=PENDING
                                              │
                        reviewer previews derived entries
                                              │
                    ┌─────────approve─────────┴────reject─────────┐
                    ▼                                             ▼
      write KnowledgeEntry rows (sourceDocId)         delete rows for this doc
      invalidate retrieval cache                      invalidate cache
      status=PROCESSED                                status=REJECTED
```

"Retraining" is cache invalidation, not fine-tuning: the assistant reads the
knowledge base through a 60-second cache, so dropping it makes new material
effective on the next answer.

### Text extraction

`lib/training/extract.ts` reads plain text, Markdown and CSV directly; recovers
text from uncompressed PDF content streams; and scans OOXML containers for
readable runs. Scanned PDFs need OCR, which is out of scope — the module
returns an explicit reason and the document stays `PENDING` rather than
importing noise.

## Data model

| Area | Models |
| --- | --- |
| Identity | `User`, `AuditLog` |
| Chat | `Conversation`, `Message`, `Ticket` |
| Content | `KnowledgeEntry`, `Department`, `Service`, `Announcement`, `DownloadableForm`, `EmergencyContact` |
| Citizens | `Complaint`, `Attachment`, `ServiceRequest`, `Feedback` |
| Assistant | `TrainingDocument` |
| Operations | `Notification`, `Setting`, `AnalyticsDaily` |

Multilingual content carries `*Ur` / `*Pa` columns rather than a translations
table: the field set is small and fixed, and staff edit all three languages on
one screen.

## Analytics

`lib/analytics.ts` aggregates from the operational tables so the dashboard
always reconciles with what staff see in the logs. `AnalyticsDaily` is an
optional nightly roll-up (`rollUpToday()`) for long-term retention after message
pruning.

## Security model

- **Middleware** (`src/middleware.ts`) verifies the JWT on the Edge and keeps
  signed-out and citizen accounts out of `/admin` entirely.
- **Route handlers** independently assert a specific `Permission` via
  `withPermission` — the middleware is a coarse gate, not the authorisation.
- **The sidebar** renders only what the role can open, from the same permission
  table, so the UI never offers a dead end.
- **Audit** writes are non-fatal by design: an audit failure must not roll back
  a legitimate content change, but it is logged to the server console.

## Extension points

| To add… | Change |
| --- | --- |
| A content module | Descriptor in `lib/admin/crud.ts` + field list + nav entry |
| A language | `lib/i18n/dictionaries.ts` + `Language` enum + `*Pa`-style columns |
| Vector retrieval | Replace the body of `retrieveKnowledge` |
| Cloud file storage | Replace `storeFile` / `resolveStoredPath` |
| Email or SMS delivery | Fill in the channel branches in `lib/notifications.ts` |
