/**
 * Database seed — DC Office Sahiwal AI Citizen Facilitation Chatbot
 * Powered by BITSOL Marketing (Private) Limited
 *
 * Populates:
 *   - a default super-admin plus one editor and one operator account
 *   - departments and the service catalogue
 *   - the knowledge base (from src/data/knowledge-base.ts)
 *   - emergency contacts
 *   - downloadable form placeholders
 *   - public announcements
 *   - baseline settings
 *
 * The seed is idempotent — run it as often as you like.
 * Run with:  npm run db:seed
 */
import { PrismaClient, Role, AnnouncementType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { KNOWLEDGE_BASE } from "../src/data/knowledge-base";
import { DEPARTMENTS } from "../src/data/departments";
import { SERVICES } from "../src/data/services";
import { EMERGENCY_CONTACTS } from "../src/data/emergency-contacts";
import { DOWNLOADABLE_FORMS } from "../src/data/forms";
import { DEFAULT_SETTINGS } from "../src/data/settings";

const prisma = new PrismaClient();

/** Entries marked as public FAQs on the citizen-facing FAQ list. */
const FAQ_SLUGS = new Set([
  "gen-timings",
  "gen-address",
  "gen-departments",
  "rev-domicile",
  "rev-fard",
  "civil-birth",
  "civil-death",
  "civil-marriage",
  "civil-docs",
  "lic-arms",
  "lic-character",
  "comp-submit",
  "comp-tracking",
  "emerg-all",
  "forms-download",
  "forms-contact",
]);

async function main() {
  console.log("🌱  Seeding DC Office Sahiwal AI Citizen Facilitation Chatbot…");

  // --- Staff accounts -------------------------------------------------------
  const rounds = Number(process.env.BCRYPT_ROUNDS ?? 12);
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@dc-sahiwal.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe#2024";

  const staff = [
    { name: "System Administrator", email: adminEmail, password: adminPassword, role: Role.SUPER_ADMIN },
    { name: "Content Editor", email: "editor@dc-sahiwal.local", password: adminPassword, role: Role.EDITOR },
    { name: "Facilitation Operator", email: "operator@dc-sahiwal.local", password: adminPassword, role: Role.OPERATOR },
  ];

  for (const s of staff) {
    await prisma.user.upsert({
      where: { email: s.email },
      update: { role: s.role, isActive: true },
      create: {
        name: s.name,
        email: s.email,
        passwordHash: await bcrypt.hash(s.password, rounds),
        role: s.role,
      },
    });
  }
  console.log(`   ✔ Staff accounts ready (${staff.map((s) => s.email).join(", ")})`);

  // --- Departments ----------------------------------------------------------
  for (const d of DEPARTMENTS) {
    await prisma.department.upsert({
      where: { slug: d.slug },
      update: {
        name: d.name,
        nameUr: d.nameUr,
        namePa: d.namePa,
        description: d.description,
        headTitle: d.headTitle,
        location: d.location,
        sortOrder: d.sortOrder,
      },
      create: {
        slug: d.slug,
        name: d.name,
        nameUr: d.nameUr,
        namePa: d.namePa,
        description: d.description,
        headTitle: d.headTitle,
        location: d.location,
        sortOrder: d.sortOrder,
      },
    });
  }
  console.log(`   ✔ Departments seeded: ${DEPARTMENTS.length}`);

  // --- Services -------------------------------------------------------------
  const deptIdBySlug = new Map(
    (await prisma.department.findMany({ select: { id: true, slug: true } })).map((d) => [
      d.slug,
      d.id,
    ])
  );

  for (const s of SERVICES) {
    const data = {
      title: s.title,
      titleUr: s.titleUr,
      titlePa: s.titlePa,
      description: s.description,
      descriptionUr: s.descriptionUr,
      descriptionPa: s.descriptionPa,
      procedure: s.procedure,
      documents: s.documents,
      fee: s.fee,
      processingTime: s.processingTime,
      departmentId: deptIdBySlug.get(s.departmentSlug) ?? null,
      sortOrder: s.sortOrder,
    };
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: data,
      create: { slug: s.slug, ...data },
    });
  }
  console.log(`   ✔ Services seeded: ${SERVICES.length}`);

  // --- Knowledge base -------------------------------------------------------
  for (const [index, entry] of KNOWLEDGE_BASE.entries()) {
    const data = {
      category: entry.category,
      question: entry.question,
      answer: entry.answer,
      keywords: entry.keywords,
      isFaq: FAQ_SLUGS.has(entry.id),
      sortOrder: index,
    };
    await prisma.knowledgeEntry.upsert({
      where: { slug: entry.id },
      update: data,
      create: { slug: entry.id, ...data },
    });
  }
  console.log(`   ✔ Knowledge base seeded: ${KNOWLEDGE_BASE.length} entries`);

  // --- Emergency contacts ---------------------------------------------------
  for (const [index, c] of EMERGENCY_CONTACTS.entries()) {
    const existing = await prisma.emergencyContact.findFirst({
      where: { name: c.name },
      select: { id: true },
    });
    const data = {
      name: c.name,
      nameUr: c.nameUr,
      namePa: c.namePa,
      phone: c.phone,
      category: c.category,
      description: c.description,
      isFeatured: c.featured,
      sortOrder: index,
    };
    if (existing) {
      await prisma.emergencyContact.update({ where: { id: existing.id }, data });
    } else {
      await prisma.emergencyContact.create({ data });
    }
  }
  console.log(`   ✔ Emergency contacts seeded: ${EMERGENCY_CONTACTS.length}`);

  // --- Downloadable forms ---------------------------------------------------
  for (const f of DOWNLOADABLE_FORMS) {
    const existing = await prisma.downloadableForm.findFirst({
      where: { fileName: f.fileName },
      select: { id: true },
    });
    const data = {
      title: f.title,
      titleUr: f.titleUr,
      titlePa: f.titlePa,
      description: f.description,
      fileUrl: f.fileUrl,
      fileName: f.fileName,
      category: f.category,
      // Placeholders stay inactive until staff upload the real PDF.
      isActive: false,
    };
    if (existing) {
      await prisma.downloadableForm.update({ where: { id: existing.id }, data });
    } else {
      await prisma.downloadableForm.create({ data });
    }
  }
  console.log(
    `   ✔ Form placeholders seeded: ${DOWNLOADABLE_FORMS.length} (inactive until a PDF is uploaded)`
  );

  // --- Announcements --------------------------------------------------------
  const announcements = [
    {
      title: "AI Citizen Facilitation Assistant is now live",
      titleUr: "اے آئی شہری سہولت معاون اب دستیاب ہے",
      body: "The Deputy Commissioner Office Sahiwal has launched a 24/7 AI assistant to guide citizens on required documents, procedures, office timings and contact information. Ask your question in English, Urdu or Punjabi.",
      bodyUr:
        "ڈپٹی کمشنر آفس ساہیوال نے شہریوں کی رہنمائی کے لیے چوبیس گھنٹے دستیاب اے آئی معاون متعارف کرایا ہے، جو مطلوبہ دستاویزات، طریقہ کار، دفتری اوقات اور روابط کے بارے میں معلومات فراہم کرتا ہے۔ اپنا سوال انگریزی، اردو یا پنجابی میں پوچھیں۔",
      type: AnnouncementType.GENERAL,
      isPinned: true,
    },
    {
      title: "Citizen Charter available at the facilitation desk",
      titleUr: "سٹیزن چارٹر سہولت ڈیسک پر دستیاب ہے",
      body: "The Citizen Charter listing services, timelines and citizen rights is available at the facilitation desk. If a service standard is not met, you may lodge a complaint with the Complaint Cell.",
      bodyUr:
        "خدمات، دورانیے اور شہری حقوق پر مشتمل سٹیزن چارٹر سہولت ڈیسک پر دستیاب ہے۔ اگر سروس کا معیار پورا نہ ہو تو آپ شکایت سیل میں شکایت درج کروا سکتے ہیں۔",
      type: AnnouncementType.NOTICE,
      isPinned: false,
    },
    {
      title: "Office timings during public holidays",
      titleUr: "عام تعطیلات کے دوران دفتری اوقات",
      body: "Government offices in Sahiwal follow the Punjab provincial holiday calendar. Emergency services including Rescue 1122 and the District Control Room remain available at all times.",
      bodyUr:
        "ساہیوال میں سرکاری دفاتر پنجاب کے صوبائی تعطیلات کیلنڈر پر عمل کرتے ہیں۔ ریسکیو ۱۱۲۲ اور ڈسٹرکٹ کنٹرول روم سمیت ہنگامی خدمات ہر وقت دستیاب رہتی ہیں۔",
      type: AnnouncementType.HOLIDAY,
      isPinned: false,
    },
  ];

  for (const a of announcements) {
    const exists = await prisma.announcement.findFirst({ where: { title: a.title } });
    if (!exists) await prisma.announcement.create({ data: a });
  }
  console.log(`   ✔ Announcements seeded: ${announcements.length}`);

  // --- Settings -------------------------------------------------------------
  for (const s of DEFAULT_SETTINGS) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { group: s.group, label: s.label },
      create: { key: s.key, value: s.value as any, group: s.group, label: s.label },
    });
  }
  console.log(`   ✔ Settings seeded: ${DEFAULT_SETTINGS.length}`);

  console.log("✅  Seed complete.");
  console.log(`   Sign in at /login with ${adminEmail}`);
  if (adminPassword === "ChangeMe#2024") {
    console.warn("   ⚠  Default password in use — change it before going live.");
  }
}

main()
  .catch((e) => {
    console.error("❌  Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
