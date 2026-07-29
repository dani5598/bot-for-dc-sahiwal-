/**
 * Baseline application settings, editable by administrators through
 * Admin → Settings and Admin → Language Management.
 *
 * Values are stored as JSON in the `Setting` table so a setting can be a
 * scalar, a list or a nested object without a schema change.
 */
export interface SettingSeed {
  key: string;
  group: "general" | "office" | "ai" | "languages" | "whatsapp" | "notifications";
  label: string;
  value: unknown;
}

export const DEFAULT_SETTINGS: SettingSeed[] = [
  // --- General --------------------------------------------------------------
  {
    key: "site.name",
    group: "general",
    label: "Application name",
    value: "DC Office Sahiwal AI Assistant",
  },
  {
    key: "site.subtitle",
    group: "general",
    label: "Subtitle",
    value: "Your Digital Citizen Facilitation Assistant",
  },
  {
    key: "site.department",
    group: "general",
    label: "Department name",
    value: "District Administration Sahiwal",
  },

  // --- Office ---------------------------------------------------------------
  {
    key: "office.timings",
    group: "office",
    label: "Office timings",
    value: {
      weekdays: "Monday to Friday, 9:00 AM – 4:00 PM",
      lunchBreak: "1:00 PM – 2:00 PM",
      saturday: "Counter timings vary — confirm before visiting",
      note: "Public holidays follow the Punjab government calendar.",
    },
  },
  {
    key: "office.address",
    group: "office",
    label: "Office address",
    value: "Deputy Commissioner Office Complex, Sahiwal, Punjab, Pakistan",
  },
  {
    key: "office.helpline",
    group: "office",
    label: "Public helpline number",
    value: "",
  },
  {
    key: "office.email",
    group: "office",
    label: "Official email address",
    value: "",
  },

  // --- Assistant behaviour --------------------------------------------------
  {
    key: "ai.escalationEnabled",
    group: "ai",
    label: "Escalate difficult cases to a human operator",
    value: true,
  },
  {
    key: "ai.maxKnowledgeMatches",
    group: "ai",
    label: "Knowledge-base matches per answer",
    value: 6,
  },
  {
    key: "ai.rateLimitPerMinute",
    group: "ai",
    label: "Chat messages allowed per IP per minute",
    value: 30,
  },

  // --- Languages ------------------------------------------------------------
  {
    key: "languages.enabled",
    group: "languages",
    label: "Enabled languages",
    value: ["en", "ur", "pa"],
  },
  {
    key: "languages.default",
    group: "languages",
    label: "Default language",
    value: "en",
  },

  // --- WhatsApp -------------------------------------------------------------
  {
    key: "whatsapp.enabled",
    group: "whatsapp",
    label: "WhatsApp channel enabled",
    value: false,
  },
  {
    key: "whatsapp.welcomeMessage",
    group: "whatsapp",
    label: "WhatsApp welcome message",
    value:
      "Welcome to the DC Office Sahiwal AI Citizen Facilitation Assistant. Choose a service below or type your question in English, Urdu or Punjabi.",
  },

  // --- Notifications --------------------------------------------------------
  {
    key: "notifications.channels",
    group: "notifications",
    label: "Enabled notification channels",
    value: ["EMAIL"],
  },
];
