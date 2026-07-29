/**
 * Translation dictionaries for the citizen-facing surfaces.
 *
 * Three languages are supported per the service brief: English (en), Urdu (ur)
 * and Punjabi (pa, Shahmukhi script). Keys are flat and namespaced with a dot
 * so new sections can be added without restructuring existing content.
 *
 * Admin-managed content (services, announcements, forms) carries its own
 * `*Ur` / `*Pa` columns in the database — this file covers UI chrome only.
 */
export type Language = "en" | "ur" | "pa";

export const LANGUAGES: {
  code: Language;
  label: string;
  native: string;
  dir: "ltr" | "rtl";
  locale: string;
  speechLang: string;
}[] = [
  { code: "en", label: "English", native: "English", dir: "ltr", locale: "en-PK", speechLang: "en-US" },
  { code: "ur", label: "Urdu", native: "اردو", dir: "rtl", locale: "ur-PK", speechLang: "ur-PK" },
  { code: "pa", label: "Punjabi", native: "پنجابی", dir: "rtl", locale: "pa-PK", speechLang: "ur-PK" },
];

export const DEFAULT_LANGUAGE: Language = "en";

export function isRtl(lang: Language): boolean {
  return lang !== "en";
}

export function languageMeta(lang: Language) {
  return LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
}

type Dictionary = Record<string, string>;

const en: Dictionary = {
  "nav.home": "Home",
  "nav.about": "About",
  "nav.assistant": "Assistant",
  "nav.signIn": "Sign in",
  "nav.openAssistant": "Open Assistant",
  "nav.language": "Language",

  "chat.title": "AI Citizen Facilitation Assistant",
  "chat.greeting": "How can I help you today?",
  "chat.placeholder": "Ask about certificates, land records, complaints…",
  "chat.send": "Send message",
  "chat.stop": "Stop generating",
  "chat.newChat": "New chat",
  "chat.voice": "Voice",
  "chat.online": "Assistant online",
  "chat.trySuggestion": "Try asking about…",
  "chat.disclaimer":
    "The assistant can make mistakes. Verify important details through official DC Office channels.",
  "chat.attach": "Attach a file, image or PDF",
  "chat.copy": "Copy",
  "chat.copied": "Copied",
  "chat.speak": "Read aloud",
  "chat.connectionError":
    "Sorry, I couldn't reach the assistant. Please check your connection and try again.",

  "quick.documents": "Required documents",
  "quick.timings": "Office timings",
  "quick.fees": "Fee information",
  "quick.contact": "Contact directory",
  "quick.complaint": "How to complain",

  "home.heroTitle": "AI Citizen Facilitation Assistant",
  "home.heroSubtitle": "Your Digital Citizen Facilitation Assistant",
  "home.servicesTitle": "How can we help you?",
  "home.servicesSubtitle": "Pick a service to start a conversation with the assistant.",
  "home.emergencyTitle": "Emergency contacts",
  "home.emergencySubtitle": "In an emergency, call directly — do not wait for the assistant.",
  "home.getStarted": "Get started",

  "common.loading": "Loading…",
  "common.error": "Something went wrong.",
  "common.retry": "Try again",
  "common.back": "Back",
  "common.close": "Close",
  "common.save": "Save",
  "common.cancel": "Cancel",
};

const ur: Dictionary = {
  "nav.home": "ہوم",
  "nav.about": "تعارف",
  "nav.assistant": "معاون",
  "nav.signIn": "سائن اِن",
  "nav.openAssistant": "معاون کھولیں",
  "nav.language": "زبان",

  "chat.title": "اے آئی شہری سہولت معاون",
  "chat.greeting": "میں آج آپ کی کیا مدد کر سکتا ہوں؟",
  "chat.placeholder": "سرٹیفکیٹ، اراضی ریکارڈ، شکایات کے بارے میں پوچھیں…",
  "chat.send": "پیغام بھیجیں",
  "chat.stop": "روکیں",
  "chat.newChat": "نئی گفتگو",
  "chat.voice": "آواز",
  "chat.online": "معاون آن لائن ہے",
  "chat.trySuggestion": "ان موضوعات کے بارے میں پوچھیں…",
  "chat.disclaimer":
    "معاون سے غلطی ہو سکتی ہے۔ اہم تفصیلات ڈی سی آفس کے سرکاری ذرائع سے تصدیق کریں۔",
  "chat.attach": "فائل، تصویر یا پی ڈی ایف منسلک کریں",
  "chat.copy": "نقل کریں",
  "chat.copied": "نقل ہو گیا",
  "chat.speak": "بلند آواز میں پڑھیں",
  "chat.connectionError":
    "معذرت، معاون تک رسائی ممکن نہیں۔ براہِ کرم اپنا انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔",

  "quick.documents": "مطلوبہ دستاویزات",
  "quick.timings": "دفتری اوقات",
  "quick.fees": "فیس کی معلومات",
  "quick.contact": "رابطہ فہرست",
  "quick.complaint": "شکایت کیسے درج کریں",

  "home.heroTitle": "اے آئی شہری سہولت معاون",
  "home.heroSubtitle": "آپ کا ڈیجیٹل شہری سہولت معاون",
  "home.servicesTitle": "ہم آپ کی کیا مدد کر سکتے ہیں؟",
  "home.servicesSubtitle": "گفتگو شروع کرنے کے لیے کوئی سروس منتخب کریں۔",
  "home.emergencyTitle": "ہنگامی رابطے",
  "home.emergencySubtitle": "ہنگامی صورتحال میں براہِ راست کال کریں — معاون کا انتظار نہ کریں۔",
  "home.getStarted": "شروع کریں",

  "common.loading": "لوڈ ہو رہا ہے…",
  "common.error": "کچھ غلط ہو گیا۔",
  "common.retry": "دوبارہ کوشش کریں",
  "common.back": "واپس",
  "common.close": "بند کریں",
  "common.save": "محفوظ کریں",
  "common.cancel": "منسوخ کریں",
};

const pa: Dictionary = {
  "nav.home": "ہوم",
  "nav.about": "جان پچھان",
  "nav.assistant": "مددگار",
  "nav.signIn": "سائن اِن",
  "nav.openAssistant": "مددگار کھولو",
  "nav.language": "زبان",

  "chat.title": "اے آئی شہری سہولت مددگار",
  "chat.greeting": "میں اج تہاڈی کی مدد کر سکدا واں؟",
  "chat.placeholder": "سرٹیفکیٹ، زمین ریکارڈ، شکایتاں بارے پُچھو…",
  "chat.send": "سنیہا بھیجو",
  "chat.stop": "روکو",
  "chat.newChat": "نویں گل بات",
  "chat.voice": "آواز",
  "chat.online": "مددگار آن لائن اے",
  "chat.trySuggestion": "ایہناں بارے پُچھ سکدے او…",
  "chat.disclaimer":
    "مددگار توں غلطی ہو سکدی اے۔ ضروری تفصیلاں ڈی سی آفس دے سرکاری ذرائع توں تصدیق کرو۔",
  "chat.attach": "فائل، تصویر یا پی ڈی ایف نتھی کرو",
  "chat.copy": "نقل کرو",
  "chat.copied": "نقل ہو گیا",
  "chat.speak": "اُچی آواز وچ پڑھو",
  "chat.connectionError":
    "معافی، مددگار تیکر پہنچ نہیں ہو سکی۔ انٹرنیٹ ویکھ کے مُڑ کوشش کرو۔",

  "quick.documents": "لوڑیندی دستاویزاں",
  "quick.timings": "دفتری ویلا",
  "quick.fees": "فیس دی معلومات",
  "quick.contact": "رابطہ فہرست",
  "quick.complaint": "شکایت کِنج درج کرنی اے",

  "home.heroTitle": "اے آئی شہری سہولت مددگار",
  "home.heroSubtitle": "تہاڈا ڈیجیٹل شہری سہولت مددگار",
  "home.servicesTitle": "اسیں تہاڈی کی مدد کر سکنے آں؟",
  "home.servicesSubtitle": "گل بات شروع کرن لئی کوئی سروس چُنو۔",
  "home.emergencyTitle": "ہنگامی رابطے",
  "home.emergencySubtitle": "ہنگامی حالت وچ سِدھا کال کرو — مددگار دی اڈیک نہ کرو۔",
  "home.getStarted": "شروع کرو",

  "common.loading": "لوڈ ہو ریا اے…",
  "common.error": "کُج غلط ہو گیا۔",
  "common.retry": "مُڑ کوشش کرو",
  "common.back": "واپس",
  "common.close": "بند کرو",
  "common.save": "سانبھو",
  "common.cancel": "منسوخ کرو",
};

export const DICTIONARIES: Record<Language, Dictionary> = { en, ur, pa };

/** Look up a key, falling back to English and finally to the key itself. */
export function translate(lang: Language, key: string): string {
  return DICTIONARIES[lang]?.[key] ?? DICTIONARIES.en[key] ?? key;
}
