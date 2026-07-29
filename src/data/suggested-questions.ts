import {
  FileText,
  Baby,
  HeartPulse,
  Heart,
  MapPin,
  Receipt,
  Shield,
  Megaphone,
  MessageSquareWarning,
  Clock,
  Phone,
  Gift,
  Download,
  Siren,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface SuggestedTopic {
  icon: LucideIcon;
  title: string;
  titleUr: string;
  titlePa: string;
  prompt: string;
}

/**
 * The fourteen quick-service buttons shown on the homepage and in the chat
 * empty state, in the order specified by the district administration.
 */
export const SUGGESTED_TOPICS: SuggestedTopic[] = [
  {
    icon: FileText,
    title: "Domicile Certificate",
    titleUr: "ڈومیسائل سرٹیفکیٹ",
    titlePa: "ڈومیسائل سرٹیفکیٹ",
    prompt: "How do I apply for a Domicile Certificate in Sahiwal?",
  },
  {
    icon: Baby,
    title: "Birth Certificate",
    titleUr: "پیدائش سرٹیفکیٹ",
    titlePa: "جمن دا سرٹیفکیٹ",
    prompt: "How do I obtain a Birth Certificate in Sahiwal?",
  },
  {
    icon: HeartPulse,
    title: "Death Registration",
    titleUr: "وفات کی رجسٹریشن",
    titlePa: "موت دی رجسٹریشن",
    prompt: "How do I register a death and get a Death Certificate?",
  },
  {
    icon: Heart,
    title: "Marriage Registration",
    titleUr: "شادی کی رجسٹریشن",
    titlePa: "ویاہ دی رجسٹریشن",
    prompt: "How do I register a marriage in Sahiwal?",
  },
  {
    icon: MapPin,
    title: "Land Record Guidance",
    titleUr: "اراضی ریکارڈ رہنمائی",
    titlePa: "زمین ریکارڈ دی رہنمائی",
    prompt: "How can I get guidance on land records and fard in Sahiwal?",
  },
  {
    icon: Receipt,
    title: "Revenue Services",
    titleUr: "ریونیو خدمات",
    titlePa: "ریونیو سروساں",
    prompt: "What revenue services are available at DC Office Sahiwal?",
  },
  {
    icon: Shield,
    title: "Arms License Information",
    titleUr: "اسلحہ لائسنس معلومات",
    titlePa: "ہتھیار لائسنس دی معلومات",
    prompt: "How do I apply for an Arms License in Sahiwal?",
  },
  {
    icon: Megaphone,
    title: "Public Notices",
    titleUr: "عوامی نوٹس",
    titlePa: "عوامی نوٹس",
    prompt: "How can I view public notices from DC Office Sahiwal?",
  },
  {
    icon: MessageSquareWarning,
    title: "Complaint Guidance",
    titleUr: "شکایت کی رہنمائی",
    titlePa: "شکایت دی رہنمائی",
    prompt: "How do I submit a complaint to DC Office Sahiwal?",
  },
  {
    icon: Clock,
    title: "Office Timings",
    titleUr: "دفتر کے اوقات",
    titlePa: "دفتر دے ویلے",
    prompt: "What are the office timings of DC Office Sahiwal?",
  },
  {
    icon: Phone,
    title: "Contact Directory",
    titleUr: "رابطہ فہرست",
    titlePa: "رابطہ فہرست",
    prompt: "How can I contact DC Office Sahiwal?",
  },
  {
    icon: Gift,
    title: "Government Schemes",
    titleUr: "سرکاری اسکیمیں",
    titlePa: "سرکاری سکیماں",
    prompt: "What government schemes are available for citizens in Sahiwal?",
  },
  {
    icon: Download,
    title: "Download Forms",
    titleUr: "فارمز ڈاؤن لوڈ",
    titlePa: "فارم ڈاؤن لوڈ",
    prompt: "Where can I download application forms for DC Office services?",
  },
  {
    icon: Siren,
    title: "Emergency Contacts",
    titleUr: "ہنگامی رابطے",
    titlePa: "ہنگامی رابطے",
    prompt: "What are the important emergency contact numbers in Sahiwal?",
  },
];

/**
 * Quick-reply chips under the composer. `key` is an i18n dictionary key so the
 * label follows the citizen's chosen language; `prompt` is always sent in
 * English because the assistant is instructed to answer in the citizen's
 * language regardless of the query language.
 */
export const QUICK_REPLIES: { key: string; prompt: string }[] = [
  { key: "quick.documents", prompt: "What documents are required?" },
  { key: "quick.timings", prompt: "What are the office timings of DC Office Sahiwal?" },
  { key: "quick.fees", prompt: "What is the fee for this service?" },
  { key: "quick.contact", prompt: "How can I contact DC Office Sahiwal?" },
  { key: "quick.complaint", prompt: "How do I submit a complaint to DC Office Sahiwal?" },
];
