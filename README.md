# DC Office Sahiwal AI Citizen Facilitation Chatbot

**Your Digital Citizen Facilitation Assistant**
Deputy Commissioner Office, Sahiwal · District Administration Sahiwal

_Powered by **BITSOL Marketing (Private) Limited**_

---

A 24/7 AI assistant that helps citizens find out what documents they need, how a
procedure works, where to go and who to contact — **before** they travel to the
office. It answers on the web and on WhatsApp, in **English, Urdu and Punjabi**,
and is grounded entirely in a knowledge base that DC Office staff maintain
themselves.

## Contents

- [What it does](#what-it-does)
- [How the assistant is kept accurate](#how-the-assistant-is-kept-accurate)
- [Technology](#technology)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Project structure](#project-structure)
- [Administration console](#administration-console)
- [WhatsApp channel](#whatsapp-channel)
- [Security](#security)
- [Documentation](#documentation)

---

## What it does

### For citizens

- **Web assistant** at `/chat` — streamed answers, voice input and read-aloud,
  persistent chat history, quick replies and fourteen one-tap service buttons.
- **WhatsApp assistant** — the same knowledge base over a rich list menu, reply
  buttons, document delivery and per-number conversation history.
- **Three languages** — English, Urdu and Punjabi (Shahmukhi), switchable at any
  point in a conversation; the assistant also mirrors the language a citizen
  writes in.
- **Services covered** — domicile, birth/death/marriage registration, fard,
  mutation, revenue certificates, arms licence, character certificate, NOC,
  complaints, government schemes, office timings, contact directory,
  downloadable forms and emergency contacts.

### For the district administration

A full administration console at `/admin`:

| Module | What it does |
| --- | --- |
| Dashboard | Activity, satisfaction, response times, items needing attention |
| Analytics | Daily users, language usage, common questions, requested forms |
| Knowledge Base | The answers the assistant is allowed to give |
| FAQs | Knowledge entries published as public FAQs |
| Departments | Sections and offices, with officer designations |
| Services | Procedures, documents, fees and processing times |
| Announcements | Notices, press releases, emergency alerts — schedule, pin, archive |
| Downloadable Forms | Upload and publish application PDFs |
| Emergency Contacts | Helplines shown to citizens |
| Conversation Logs | Web and WhatsApp transcripts |
| Complaints | Complaint queue, routing and status |
| Feedback | Citizen satisfaction ratings and comments |
| Notifications | Queued and sent messages |
| AI Training | Upload notifications, SOPs, circulars → approve → retrain |
| Language Management | Enabled languages and the default |
| Users | Staff accounts and roles |
| Audit Log | Who changed what, and when |
| Settings | Office details and assistant behaviour |

---

## How the assistant is kept accurate

Government information has a low tolerance for invention — a wrong fee or a
wrong office sends a citizen on a wasted journey. The system is built around
that constraint:

1. **Grounded retrieval.** Every answer is built from knowledge-base entries
   retrieved for the citizen's question. Those entries come from the database,
   which staff edit directly.
2. **An explicit refusal.** When the knowledge base does not cover a question,
   the assistant says, verbatim:
   > "I don't have verified information on that yet. Please contact the Deputy
   > Commissioner Office Sahiwal for official guidance."
3. **Hard prohibitions in the system prompt.** No legal advice. No generating
   anything resembling a certificate, licence or official record. No confirming
   the status of a specific application or CNIC. No inventing fees, timelines,
   phone numbers or addresses. No requesting passwords, OTPs or bank details.
4. **Placeholders, not guesses.** Fees and timings ship as
   _"As notified by the Government of Punjab — confirm at the counter"_ until
   the department enters the real figures through Admin → Services.
5. **Named departments.** Answers say which department or office is responsible,
   so a citizen knows where to go.
6. **Human escalation.** Complaints, disputes and corruption reports generate a
   tracking reference and are routed to the Complaint Cell.

---

## Technology

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Node.js ·
PostgreSQL · Prisma · Redis · Docker

The LLM provider is pluggable via `AI_PROVIDER`: Claude (default), any
OpenAI-compatible API, a locally hosted Ollama model, or Gemini.

---

## Quick start

### With Docker (recommended)

```bash
cp .env.example .env          # then edit .env
docker compose up -d --build
docker compose exec web npx prisma migrate deploy
docker compose exec web npm run db:seed
```

Open <http://localhost:3000>.

### Local development

```bash
npm install
cp .env.example .env          # then edit .env

npm run prisma:deploy         # apply the schema
npm run db:seed               # departments, services, knowledge base, settings

npm run dev
```

Sign in at `/login` with the seeded administrator
(`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` — **change the password before going
live**).

The app runs without PostgreSQL or Redis: the assistant falls back to the
bundled knowledge base, rate limiting fails open, and persistence is skipped.
That is for local development only — the administration console needs a
database.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run typecheck` | TypeScript, no emit |
| `npm run lint` | ESLint — requires `eslint` + `eslint-config-next` to be installed first |
| `npm run prisma:migrate` | Create and apply a migration (development) |
| `npm run prisma:deploy` | Apply migrations (production) |
| `npm run prisma:studio` | Browse the database |
| `npm run db:seed` | Seed reference data |

---

## Configuration

Every variable is documented in [`.env.example`](.env.example). The essentials:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Optional — rate limiting and caching |
| `JWT_SECRET` | **Must** be a long random string in production |
| `AI_PROVIDER` | `claude` \| `openai` \| `ollama` \| `gemini` |
| `AI_MODEL` | Model id for the chosen provider |
| `ANTHROPIC_API_KEY` | Required when `AI_PROVIDER=claude` |
| `WHATSAPP_PHONE_ID` / `WHATSAPP_TOKEN` | WhatsApp Cloud API credentials |
| `WHATSAPP_VERIFY_TOKEN` | Webhook verification handshake |
| `WHATSAPP_APP_SECRET` | Verifies webhook signatures — set in production |
| `UPLOAD_DIR` | Where uploaded forms and training documents are stored |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Seeded administrator credentials |

Runtime settings that staff should be able to change without a redeploy —
office timings, helpline numbers, enabled languages, the WhatsApp welcome
message — live in the `Setting` table and are edited in Admin → Settings.

---

## Project structure

```
prisma/
  schema.prisma            Database schema
  migrations/              SQL migrations
  seed.ts                  Reference data seed
src/
  app/
    (auth)/login           Sign-in / registration
    (citizen)/chat         Citizen web assistant
    (admin)/admin          Administration console
    api/                   Public + admin + WhatsApp endpoints
  components/
    admin/                 Console shell, resource manager, stats
    branding/              BITSOL attribution, footer
    chat/                  Chat window, composer, suggestions
    language/              Language switcher
    ui/                    Button, card, input, select, textarea, badge
  data/                    Seed content: knowledge base, services, forms…
  lib/
    ai/                    Provider abstraction, retrieval, system prompt
    admin/                 CRUD factory, validation schemas
    i18n/                  Dictionaries and the language provider
    training/              Text extraction, file storage
    whatsapp/              Cloud API client and rich menus
    analytics.ts           Dashboard aggregation
    rbac.ts                Permissions, audit logging
docs/                      Architecture, API, deployment, admin guide
```

---

## Administration console

Four staff roles, enforced in the middleware, in every API route, and in what
the sidebar renders:

| Role | Capabilities |
| --- | --- |
| **Super Administrator** | Everything, including other super administrators |
| **Administrator** | Everything except managing super administrators |
| **Editor** | Content and training uploads |
| **Operator** | Read content; handle complaints and conversations |

Citizens have no console access.

### AI Training

Upload a PDF, Word, Excel, CSV, Markdown or text file. Text is extracted on
upload and the console shows **exactly which knowledge entries approval would
create** before anything is committed. On approval those entries are written to
the knowledge base and the retrieval cache is dropped, so the next answer is
already grounded in the new material. Rejecting a document removes precisely
what it contributed.

Scanned PDFs and compressed Office files cannot be read without OCR; the
console says so plainly rather than importing garbage.

---

## WhatsApp channel

1. Create a Meta app with the WhatsApp product and note the phone number id and
   permanent access token.
2. Set `WHATSAPP_PHONE_ID`, `WHATSAPP_TOKEN`, `WHATSAPP_VERIFY_TOKEN` and
   `WHATSAPP_APP_SECRET`.
3. Point the webhook at `https://<your-domain>/api/whatsapp/webhook` and
   subscribe to `messages`.
4. Enable the channel in Admin → Settings → `whatsapp.enabled`.

Supported: rich list menus, reply buttons, persistent per-number history,
document (PDF) delivery, images, location and read receipts.

---

## Security

- Role-based authentication with JWT sessions in HTTP-only, SameSite cookies
- bcrypt password hashing (configurable cost)
- Per-permission authorisation on every administrative endpoint
- Audit logging of every administrative action, with IP address
- Rate limiting on chat, sign-in, registration, complaints, feedback and
  WhatsApp (Redis-backed, fails open for availability)
- Webhook signature verification for WhatsApp
- Upload allow-list, size cap and path-traversal protection
- Accounts are deactivated rather than deleted, so audit trails stay
  attributable
- `/admin` and `/api` are excluded from search indexing

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the production hardening
checklist.

---

## Documentation

| Document | Contents |
| --- | --- |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | How the system fits together |
| [`docs/API.md`](docs/API.md) | Every endpoint, with examples |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Docker, migrations, hardening |
| [`docs/ADMIN_GUIDE.md`](docs/ADMIN_GUIDE.md) | Day-to-day guide for DC Office staff |

---

_Powered by **BITSOL Marketing (Private) Limited** · Empowering Public Services
with Artificial Intelligence_
