# Administrator Guide

**DC Office Sahiwal AI Citizen Facilitation Chatbot**
_Powered by BITSOL Marketing (Private) Limited_

A practical guide for DC Office staff. No technical background needed.

---

## Contents

- [Signing in](#signing-in)
- [What each role can do](#what-each-role-can-do)
- [The most important idea](#the-most-important-idea)
- [Knowledge Base](#knowledge-base)
- [FAQs](#faqs)
- [Services](#services)
- [Departments](#departments)
- [Announcements](#announcements)
- [Downloadable Forms](#downloadable-forms)
- [Emergency Contacts](#emergency-contacts)
- [Complaints](#complaints)
- [Conversation Logs](#conversation-logs)
- [AI Training](#ai-training)
- [Analytics](#analytics)
- [Users](#users)
- [Settings](#settings)
- [Monthly routine](#monthly-routine)

---

## Signing in

Go to `/login`, enter your official email and password, and you will land on the
administration dashboard. If you see the citizen chat instead, your account has
not been given a staff role — ask an administrator.

Change your password after your first sign-in.

---

## What each role can do

| | Operator | Editor | Administrator | Super Administrator |
| --- | :-: | :-: | :-: | :-: |
| View content | ✓ | ✓ | ✓ | ✓ |
| Edit content | | ✓ | ✓ | ✓ |
| View conversations | ✓ | ✓ | ✓ | ✓ |
| Handle complaints | ✓ | | ✓ | ✓ |
| Upload training documents | | ✓ | ✓ | ✓ |
| Approve training documents | | | ✓ | ✓ |
| View analytics | ✓ | ✓ | ✓ | ✓ |
| Manage users | | | ✓ | ✓ |
| Change settings | | | ✓ | ✓ |
| View the audit log | | | ✓ | ✓ |

The sidebar shows only what your role can open.

---

## The most important idea

**The assistant can only say what you have written.**

It is not searching the internet and it is not guessing. It answers from the
Knowledge Base you maintain. When a citizen asks something the Knowledge Base
does not cover, it replies:

> "I don't have verified information on that yet. Please contact the Deputy
> Commissioner Office Sahiwal for official guidance."

That is deliberate. A polite "I don't know" costs a citizen one phone call; an
invented fee or a wrong counter costs them a wasted journey.

So: **anything you want the assistant to tell citizens, you must add to the
Knowledge Base.** And anything you write there, it will repeat almost word for
word — so write only what the department has confirmed.

---

## Knowledge Base

*Admin → Knowledge Base.* This is the heart of the system.

Each entry is one question and its answer.

| Field | What to put |
| --- | --- |
| **Reference key** | A short label such as `rev-domicile`. Lowercase letters, numbers and hyphens. Cannot be changed later. |
| **Category** | Which section it belongs to |
| **Question** | The question as a citizen would ask it |
| **Answer** | The verified answer — the assistant repeats this closely |
| **Keywords** | Words citizens might use, one per line, including common misspellings and Roman Urdu |
| **Publish as a public FAQ** | Also show it on the public FAQ list |
| **Active** | Untick to take an entry out of use without deleting it |

### Writing a good answer

- Lead with the direct answer.
- List required documents as separate lines.
- Number the steps of a procedure.
- Say which counter or office to go to.
- If a fee or timeline is not confirmed, write "confirm at the counter" instead
  of a number.

### Keywords are what make it findable

A citizen may type "domicle", "domacile", "residence certificate" or
"domicile kaise banwaye". Add all of them. Keywords cost nothing and are the
single biggest factor in whether the assistant finds your entry.

Changes take effect within about a minute — no one needs to restart anything.

---

## FAQs

*Admin → FAQs.* A read-only view of the Knowledge Base entries you have marked
as public FAQs, grouped by category. To add or change one, tick or untick
"Publish as a public FAQ" on the entry itself. There is only ever one copy of
the text, so the published FAQ and the assistant's answer can never disagree.

---

## Services

*Admin → Services.* The service catalogue: what each service is, the documents
required, the procedure, the fee and how long it takes — in English, Urdu and
Punjabi.

**Fees and processing times ship as placeholders** reading "As notified by the
Government of Punjab — confirm at the counter". Replace them with the current
notified figures. When a notification changes, update it here and the assistant
is current immediately.

---

## Departments

*Admin → Departments.* Sections and offices, with the designation of the officer
in charge, location and contact details.

Leave a phone number blank unless it has been confirmed — the assistant will
read out whatever you enter.

---

## Announcements

*Admin → Announcements.* Public notices, press releases, holiday notices and
emergency alerts.

| Control | Effect |
| --- | --- |
| **Type** | Emergency alerts are styled distinctly |
| **Published** | Untick to keep a draft hidden |
| **Publish at** | Leave blank to publish now; set a future time to schedule |
| **Expires at** | The notice disappears automatically after this time |
| **Pin to top** | Shows before all other notices |
| **Archived** | Hidden from citizens but kept for the record |

Prefer **archiving** an old notice to deleting it — the record is retained.

---

## Downloadable Forms

*Admin → Downloadable Forms.*

1. Upload the PDF in the panel at the top.
2. Copy the file URL and file name it returns.
3. Create or edit the form record and paste both in.
4. Tick **Published**.

A form stays hidden from citizens until it is published, so an incomplete record
never produces a broken download. The seeded records are deliberately
unpublished placeholders — publish each one once the real PDF is uploaded.

Published forms can also be sent to citizens over WhatsApp.

---

## Emergency Contacts

*Admin → Emergency Contacts.* Helplines shown on the homepage and quoted by the
assistant.

**Dial every number before publishing it.** A wrong emergency number is worse
than none. Tick **Show on homepage** for the handful that belong in the
homepage strip.

---

## Complaints

*Admin → Complaints.* Complaints registered through the assistant and the
website, each with a reference the citizen can quote.

Filter by status and move each complaint through:

`Received → Under review → In progress → Resolved` (or `Rejected`)

Citizens track progress with the reference number, so keep the status current.

---

## Conversation Logs

*Admin → Conversation Logs.* Transcripts from the website and WhatsApp.

This is your best source of improvements: read what citizens actually asked, and
wherever the assistant said it had no verified information, that is a missing
Knowledge Base entry. Add it and the next citizen gets an answer.

---

## AI Training

*Admin → AI Training.* For bulk content: notifications, SOPs, circulars, the
Citizen Charter, policies, service manuals and FAQ sheets.

1. **Upload** the file (PDF, Word, Excel, CSV, Markdown or text — up to 20 MB).
   Choose the document type, language and the Knowledge Base category it should
   file under.
2. The system extracts the text and tells you how much it found.
3. **Preview** — this shows exactly which Knowledge Base entries approval would
   create. Read them.
4. **Approve** (administrators) to add them, or **Reject** to discard. Approval
   takes effect within about a minute.

Rejecting a document you previously approved removes precisely the entries it
created; nothing else is touched.

### If extraction fails

Scanned PDFs are pictures of text — the system cannot read them and will say
so. Either upload a text-based PDF (export from Word rather than scanning), or
add the entries by hand in the Knowledge Base.

**Always preview before approving.** Automatic extraction is a shortcut, not a
substitute for reading what the assistant is about to start telling citizens.

---

## Analytics

*Admin → Analytics.* Daily conversations, active users, average response time,
citizen satisfaction, language usage, common question terms and most-downloaded
forms, over 7, 30 or 90 days.

How to read it:

- **Common question terms** — the demand. Anything frequent that you answer
  poorly is your next Knowledge Base entry.
- **Language usage** — if Urdu dominates, prioritise Urdu content fields.
- **Citizen satisfaction** — persistent low scores usually mean missing content
  rather than a broken assistant. Check the conversation logs.

---

## Users

*Admin → Users.* Create staff accounts, assign roles, and deactivate accounts
when someone leaves.

Accounts are **deactivated, not deleted**, so the audit trail stays
attributable. You cannot deactivate your own account, and only a super
administrator can manage other super administrators.

Give each person the lowest role that lets them do their job.

---

## Settings

*Admin → Settings.* Office timings, address, helpline, email, assistant
behaviour, WhatsApp and notification channels. Changes take effect within about
a minute; nothing needs redeploying.

*Admin → Language Management.* Which languages citizens can choose and which is
the default.

Some settings are structured (shown as JSON, for example office timings). Keep
the quotes, braces and commas exactly as they are and change only the text
inside the quotes. The form will refuse to save invalid JSON rather than
breaking the site.

---

## Monthly routine

**Weekly**

- Read recent conversation logs; note questions that went unanswered
- Clear the complaint queue
- Publish any new notices

**Monthly**

- Add Knowledge Base entries for the gaps you noted
- Check fees and processing times against the current notifications
- Verify emergency contact numbers still connect
- Archive expired notices
- Review analytics for shifts in demand

**Each quarter**

- Review staff accounts and deactivate anyone who has left
- Re-read the Knowledge Base for each category with the relevant branch
- Upload the current Citizen Charter through AI Training

---

_Powered by **BITSOL Marketing (Private) Limited**_
