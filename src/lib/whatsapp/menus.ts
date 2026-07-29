/**
 * Rich menus and quick replies for the WhatsApp channel.
 *
 * Menu ids are prefixed so the webhook can route a selection without parsing
 * free text: `svc:` starts a service conversation, `nav:` moves around the
 * menu, `lang:` switches language, `form:` sends a PDF.
 */
import type { ListSection, ReplyButton } from "./client";
import type { Language } from "@/lib/i18n/dictionaries";

export const MENU_PREFIX = {
  service: "svc:",
  nav: "nav:",
  lang: "lang:",
  form: "form:",
} as const;

interface MenuCopy {
  header: string;
  body: string;
  footer: string;
  button: string;
  sections: ListSection[];
}

const EN_SECTIONS: ListSection[] = [
  {
    title: "Certificates",
    rows: [
      { id: "svc:domicile", title: "Domicile", description: "Domicile certificate procedure and documents" },
      { id: "svc:birth", title: "Birth certificate", description: "Registration and certificate issuance" },
      { id: "svc:death", title: "Death registration", description: "Registration and certificate issuance" },
      { id: "svc:marriage", title: "Marriage", description: "Marriage registration procedure" },
    ],
  },
  {
    title: "Revenue & land",
    rows: [
      { id: "svc:fard", title: "Fard / land record", description: "Record of rights and land queries" },
      { id: "svc:mutation", title: "Mutation (intiqal)", description: "Transfer of land ownership" },
    ],
  },
  {
    title: "Other services",
    rows: [
      { id: "svc:arms", title: "Arms licence", description: "Application and renewal guidance" },
      { id: "svc:complaint", title: "Complaints", description: "How to lodge and track a complaint" },
      { id: "svc:timings", title: "Office timings", description: "Opening hours and holidays" },
      { id: "svc:emergency", title: "Emergency numbers", description: "Rescue 1122, Police 15 and more" },
    ],
  },
];

const UR_SECTIONS: ListSection[] = [
  {
    title: "سرٹیفکیٹ",
    rows: [
      { id: "svc:domicile", title: "ڈومیسائل", description: "ڈومیسائل سرٹیفکیٹ کا طریقہ کار" },
      { id: "svc:birth", title: "پیدائش سرٹیفکیٹ", description: "اندراج اور سرٹیفکیٹ کا اجرا" },
      { id: "svc:death", title: "وفات رجسٹریشن", description: "اندراج اور سرٹیفکیٹ کا اجرا" },
      { id: "svc:marriage", title: "شادی رجسٹریشن", description: "شادی کے اندراج کا طریقہ" },
    ],
  },
  {
    title: "ریونیو اور اراضی",
    rows: [
      { id: "svc:fard", title: "فرد / اراضی ریکارڈ", description: "ریکارڈ آف رائٹس اور اراضی معلومات" },
      { id: "svc:mutation", title: "انتقالِ اراضی", description: "ملکیت کی منتقلی" },
    ],
  },
  {
    title: "دیگر خدمات",
    rows: [
      { id: "svc:arms", title: "اسلحہ لائسنس", description: "درخواست اور تجدید کی رہنمائی" },
      { id: "svc:complaint", title: "شکایات", description: "شکایت درج اور ٹریک کرنے کا طریقہ" },
      { id: "svc:timings", title: "دفتری اوقات", description: "اوقات اور تعطیلات" },
      { id: "svc:emergency", title: "ہنگامی نمبر", description: "ریسکیو ۱۱۲۲، پولیس ۱۵ وغیرہ" },
    ],
  },
];

const MENUS: Record<Language, MenuCopy> = {
  en: {
    header: "DC Office Sahiwal",
    body: "Assalam-o-Alaikum. I am the AI Citizen Facilitation Assistant of the Deputy Commissioner Office Sahiwal. Choose a service below, or simply type your question.",
    footer: "Powered by BITSOL Marketing",
    button: "View services",
    sections: EN_SECTIONS,
  },
  ur: {
    header: "ڈی سی آفس ساہیوال",
    body: "السلام علیکم۔ میں ڈپٹی کمشنر آفس ساہیوال کا اے آئی شہری سہولت معاون ہوں۔ نیچے سے کوئی سروس منتخب کریں یا اپنا سوال لکھیں۔",
    footer: "Powered by BITSOL Marketing",
    button: "خدمات دیکھیں",
    sections: UR_SECTIONS,
  },
  pa: {
    header: "ڈی سی آفس ساہیوال",
    body: "السلام علیکم۔ میں ڈپٹی کمشنر آفس ساہیوال دا اے آئی شہری سہولت مددگار آں۔ تھلے کوئی سروس چُنو یا اپنا سوال لکھو۔",
    footer: "Powered by BITSOL Marketing",
    button: "سروساں ویکھو",
    sections: UR_SECTIONS,
  },
};

export function mainMenu(lang: Language): MenuCopy {
  return MENUS[lang] ?? MENUS.en;
}

/** Buttons offered under an answer. */
export function followUpButtons(lang: Language): ReplyButton[] {
  if (lang === "ur") {
    return [
      { id: "nav:menu", title: "مینو" },
      { id: "nav:forms", title: "فارمز" },
      { id: "nav:lang", title: "زبان" },
    ];
  }
  if (lang === "pa") {
    return [
      { id: "nav:menu", title: "مینو" },
      { id: "nav:forms", title: "فارم" },
      { id: "nav:lang", title: "زبان" },
    ];
  }
  return [
    { id: "nav:menu", title: "Main menu" },
    { id: "nav:forms", title: "Download forms" },
    { id: "nav:lang", title: "Language" },
  ];
}

export function languageButtons(): ReplyButton[] {
  return [
    { id: "lang:en", title: "English" },
    { id: "lang:ur", title: "اردو" },
    { id: "lang:pa", title: "پنجابی" },
  ];
}

/** The question sent to the assistant when a menu row is selected. */
export const SERVICE_PROMPTS: Record<string, string> = {
  domicile: "How do I apply for a Domicile Certificate in Sahiwal?",
  birth: "How do I obtain a Birth Certificate in Sahiwal?",
  death: "How do I register a death and get a Death Certificate?",
  marriage: "How do I register a marriage in Sahiwal?",
  fard: "How can I get guidance on land records and fard in Sahiwal?",
  mutation: "What is mutation (intiqal) and how do I apply for it?",
  arms: "How do I apply for an Arms License in Sahiwal?",
  complaint: "How do I submit a complaint to DC Office Sahiwal?",
  timings: "What are the office timings of DC Office Sahiwal?",
  emergency: "What are the important emergency contact numbers in Sahiwal?",
};

export const LANGUAGE_CONFIRMATION: Record<Language, string> = {
  en: "Language set to English. How can I help you?",
  ur: "زبان اردو مقرر کر دی گئی ہے۔ میں آپ کی کیا مدد کر سکتا ہوں؟",
  pa: "زبان پنجابی مقرر کر دتی گئی اے۔ میں تہاڈی کی مدد کر سکدا واں؟",
};
