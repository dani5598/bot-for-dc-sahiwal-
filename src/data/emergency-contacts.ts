/**
 * District Sahiwal emergency and helpline directory.
 *
 * Numbers listed here are the nationally/provincially published short codes.
 * District-specific landlines are intentionally left for the administration to
 * add through Admin → Emergency Contacts rather than being hard-coded, so that
 * nothing unverified is ever quoted to a citizen.
 */
export interface EmergencyContact {
  name: string;
  nameUr: string;
  namePa: string;
  phone: string;
  category: "Emergency" | "Health" | "Administration" | "Utilities";
  description: string;
  /** Shown on the homepage strip. */
  featured: boolean;
}

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    name: "Rescue 1122",
    nameUr: "ریسکیو ۱۱۲۲",
    namePa: "ریسکیو ۱۱۲۲",
    phone: "1122",
    category: "Emergency",
    description: "Ambulance, fire and disaster response. Available 24/7 across Punjab.",
    featured: true,
  },
  {
    name: "Police Emergency",
    nameUr: "پولیس ایمرجنسی",
    namePa: "پولیس ایمرجنسی",
    phone: "15",
    category: "Emergency",
    description: "Nationwide police emergency helpline.",
    featured: true,
  },
  {
    name: "Punjab Emergency Service (Fire)",
    nameUr: "فائر بریگیڈ",
    namePa: "فائر بریگیڈ",
    phone: "16",
    category: "Emergency",
    description: "Fire brigade control room.",
    featured: false,
  },
  {
    name: "Edhi Ambulance",
    nameUr: "ایدھی ایمبولینس",
    namePa: "ایدھی ایمبولینس",
    phone: "115",
    category: "Health",
    description: "Edhi Foundation ambulance and welfare services.",
    featured: true,
  },
  {
    name: "Punjab Chief Minister's Complaint Cell",
    nameUr: "وزیراعلیٰ پنجاب شکایت سیل",
    namePa: "وزیراعلیٰ پنجاب شکایت سیل",
    phone: "1100",
    category: "Administration",
    description: "Provincial grievance redressal helpline for government services.",
    featured: true,
  },
  {
    name: "Pakistan Citizen Portal",
    nameUr: "پاکستان سٹیزن پورٹل",
    namePa: "پاکستان سٹیزن پورٹل",
    phone: "1100",
    category: "Administration",
    description:
      "Federal complaint platform. Complaints can also be lodged through the mobile application.",
    featured: false,
  },
  {
    name: "Anti-Corruption Establishment Punjab",
    nameUr: "اینٹی کرپشن اسٹیبلشمنٹ پنجاب",
    namePa: "اینٹی کرپشن اسٹیبلشمنٹ پنجاب",
    phone: "1717",
    category: "Administration",
    description: "Report corruption in provincial government departments.",
    featured: false,
  },
  {
    name: "Rescue Helpline for Women (Punjab)",
    nameUr: "خواتین ہیلپ لائن پنجاب",
    namePa: "زنانیاں لئی ہیلپ لائن پنجاب",
    phone: "1043",
    category: "Emergency",
    description: "Punjab Women Helpline for legal and emergency assistance.",
    featured: false,
  },
  {
    name: "Child Protection Helpline (Punjab)",
    nameUr: "چائلڈ پروٹیکشن ہیلپ لائن",
    namePa: "بال تحفظ ہیلپ لائن",
    phone: "1121",
    category: "Emergency",
    description: "Punjab Child Protection & Welfare Bureau helpline.",
    featured: false,
  },
  {
    name: "WAPDA / Electricity Complaints",
    nameUr: "بجلی شکایات",
    namePa: "بجلی شکایتاں",
    phone: "118",
    category: "Utilities",
    description: "Power outage and electricity supply complaints.",
    featured: false,
  },
  {
    name: "Sui Gas Complaints",
    nameUr: "سوئی گیس شکایات",
    namePa: "سوئی گیس شکایتاں",
    phone: "1199",
    category: "Utilities",
    description: "Gas leakage and supply complaints.",
    featured: false,
  },
];
