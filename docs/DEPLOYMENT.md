# Deployment Guide

**DC Office Sahiwal AI Citizen Facilitation Chatbot**
_Powered by BITSOL Marketing (Private) Limited_

---

## Requirements

| Component | Minimum |
| --- | --- |
| Server | 2 vCPU, 4 GB RAM, 40 GB disk (Ubuntu 22.04 LTS or later) |
| Node.js | 22 LTS (only for a non-Docker deployment) |
| PostgreSQL | 15+ |
| Redis | 7+ (optional but recommended) |
| TLS | Required — WhatsApp will not deliver webhooks over plain HTTP |

---

## 1. Prepare the environment

```bash
git clone <repository-url> dc-sahiwal-assistant
cd dc-sahiwal-assistant
cp .env.example .env
```

Edit `.env`. Before going live, confirm each of these:

```bash
# A long random secret — never the shipped default
JWT_SECRET=$(openssl rand -base64 48)

NODE_ENV=production
APP_URL=https://assistant.sahiwal.gov.pk
NEXT_PUBLIC_APP_URL=https://assistant.sahiwal.gov.pk

DATABASE_URL=postgresql://dc_user:<strong-password>@postgres:5432/dc_sahiwal_assistant?schema=public
REDIS_URL=redis://redis:6379

AI_PROVIDER=claude
AI_MODEL=claude-opus-4-8
ANTHROPIC_API_KEY=<key>

# Change before the first sign-in
SEED_ADMIN_EMAIL=admin@sahiwal.gov.pk
SEED_ADMIN_PASSWORD=<strong-password>

UPLOAD_DIR=/app/uploads
```

> **Never commit `.env`.** It is already in `.gitignore`.

---

## 2. Deploy with Docker

```bash
docker compose up -d --build
docker compose exec app npx prisma migrate deploy
docker compose exec app npm run db:seed
docker compose logs -f app
```

Verify:

```bash
curl -s http://localhost:3000/api/health | jq
```

Expect `"status": "healthy"` with `database` and `redis` both `ok`.

### Persisting uploads

Uploaded forms and training documents are written to `UPLOAD_DIR`. Mount it as a
volume so they survive a container rebuild:

```yaml
services:
  app:
    volumes:
      - uploads:/app/uploads
volumes:
  uploads:
```

---

## 3. Deploy without Docker

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run build
```

Run under a process manager:

```bash
pm2 start npm --name dc-sahiwal-assistant -- start
pm2 save && pm2 startup
```

---

## 4. Reverse proxy and TLS

```nginx
server {
    listen 443 ssl http2;
    server_name assistant.sahiwal.gov.pk;

    ssl_certificate     /etc/letsencrypt/live/assistant.sahiwal.gov.pk/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/assistant.sahiwal.gov.pk/privkey.pem;

    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    client_max_body_size 25M;          # AI-training uploads are capped at 20 MB

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade           $http_upgrade;
        proxy_set_header Connection        "upgrade";
    }

    # Chat replies stream as Server-Sent Events — buffering would stall them.
    location /api/chat {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 300s;
    }
}

server {
    listen 80;
    server_name assistant.sahiwal.gov.pk;
    return 301 https://$host$request_uri;
}
```

`X-Forwarded-For` matters: rate limiting and audit logs read the client IP from
it. Without it every request appears to come from the proxy and shares one
rate-limit bucket.

```bash
sudo certbot --nginx -d assistant.sahiwal.gov.pk
```

---

## 5. Connect WhatsApp

1. In the Meta developer console, create an app with the **WhatsApp** product.
2. Note the **phone number id** and generate a **permanent access token**.
3. Copy the **app secret**.
4. Set in `.env` and restart:

   ```bash
   WHATSAPP_PHONE_ID=<phone-number-id>
   WHATSAPP_TOKEN=<permanent-token>
   WHATSAPP_VERIFY_TOKEN=<any-long-random-string>
   WHATSAPP_APP_SECRET=<app-secret>
   ```

5. Set the callback URL to
   `https://assistant.sahiwal.gov.pk/api/whatsapp/webhook`, enter the same
   verify token, and subscribe to the **messages** field.
6. In Admin → Settings, set `whatsapp.enabled` to enabled.
7. Send "hi" to the business number — the main menu should arrive.

If verification fails, check that the token matches exactly and that TLS is
valid; Meta rejects self-signed certificates.

---

## 6. Go-live checklist

**Security**

- [ ] `JWT_SECRET` replaced with a long random value
- [ ] Seeded administrator password changed; the seeded `editor@` and
      `operator@` accounts renamed, repassworded or deactivated
- [ ] `BCRYPT_ROUNDS` at 12 or higher
- [ ] `WHATSAPP_APP_SECRET` set so webhook signatures are verified
- [ ] PostgreSQL and Redis not reachable from the public internet
- [ ] TLS enforced; HTTP redirects to HTTPS
- [ ] `.env` permissions `600`, owned by the service account

**Content — do this before announcing the service**

- [ ] Office timings, address, helpline and email set in Admin → Settings
- [ ] Every service's **fee** and **processing time** replaced with the current
      notified figures (they ship as placeholders on purpose)
- [ ] Department officer designations and phone numbers verified
- [ ] Every emergency contact number dialled and confirmed
- [ ] Form PDFs uploaded and published
- [ ] Knowledge base reviewed by the relevant branch for each category

**Operations**

- [ ] `/api/health` monitored
- [ ] Database backups scheduled and a restore tested
- [ ] `UPLOAD_DIR` included in backups
- [ ] Log rotation configured

**Verification**

- [ ] Sign in at `/admin` with each role and confirm the sidebar matches it
- [ ] Ask the assistant a question it cannot answer and confirm it returns the
      "no verified information" sentence rather than inventing one
- [ ] Ask in Urdu and in Punjabi and confirm the reply language matches
- [ ] Submit a complaint and look it up by reference
- [ ] Upload a training document, preview it, approve it, and confirm the new
      answer appears in chat

---

## 7. Backups

```bash
# Database
docker compose exec -T postgres pg_dump -U dc_user dc_sahiwal_assistant \
  | gzip > backup-$(date +%F).sql.gz

# Uploads
docker run --rm -v dc-sahiwal_uploads:/data -v "$PWD":/backup alpine \
  tar czf /backup/uploads-$(date +%F).tar.gz -C /data .
```

Restore:

```bash
gunzip -c backup-2026-07-29.sql.gz \
  | docker compose exec -T postgres psql -U dc_user dc_sahiwal_assistant
```

Automate both nightly with cron and keep a copy off the host.

---

## 8. Upgrades

```bash
git pull
docker compose up -d --build
docker compose exec app npx prisma migrate deploy
```

Migrations are additive; take a database backup first regardless.

---

## 9. Optional: nightly analytics roll-up

`AnalyticsDaily` preserves historical figures after old messages are pruned.
Call `rollUpToday()` from a nightly job:

```bash
0 1 * * * cd /opt/dc-sahiwal-assistant && \
  npx tsx -e "import('./src/lib/analytics').then(m => m.rollUpToday())"
```

The dashboard reads live tables, so this is only needed if you introduce a
message-retention policy.

---

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Dashboard says "Database unavailable" | `DATABASE_URL` wrong, or migrations not applied — run `prisma migrate deploy` |
| Chat replies arrive all at once | Proxy buffering — set `proxy_buffering off` for `/api/chat` |
| Everyone shares one rate limit | Proxy is not forwarding `X-Forwarded-For` |
| WhatsApp verification fails | Verify token mismatch, or TLS not publicly valid |
| WhatsApp delivers but nothing replies | `whatsapp.enabled` is off in Admin → Settings, or credentials missing |
| Duplicate WhatsApp replies | Something upstream is returning non-200; Meta retries |
| "No text could be extracted" | The PDF is scanned. Upload a text-based PDF, or add the entries manually |
| Uploads vanish after a rebuild | `UPLOAD_DIR` is not on a mounted volume |
| Assistant answers but nothing is logged | Persistence is best-effort; check the database connection |
