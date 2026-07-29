/**
 * Central branding constants for DC Office Sahiwal AI Citizen Facilitation Chatbot.
 * Powered by BITSOL Marketing (Private) Limited.
 */
export const BRANDING = {
  product: {
    name: "DC Office Sahiwal AI Assistant",
    shortName: "DC Sahiwal AI",
    subtitle: "Your Digital Citizen Facilitation Assistant",
    department: "District Administration Sahiwal",
    office: "Deputy Commissioner Office, Sahiwal",
    poweredBy: "Powered by Artificial Intelligence",
  },
  developer: {
    name: "BITSOL Marketing (Private) Limited",
    url: "https://bitsolmarketing.com",
    tagline: "Empowering Public Services with Artificial Intelligence",
    attribution: "Powered by BITSOL Marketing (Private) Limited",
  },
  theme: {
    primary: "#006747",
    secondary: "#FFFFFF",
    accent: "#C5A572",
  },
} as const;

export const brandName =
  process.env.NEXT_PUBLIC_BRAND_NAME ?? BRANDING.developer.name;
export const brandUrl =
  process.env.NEXT_PUBLIC_BRAND_URL ?? BRANDING.developer.url;
export const brandTagline =
  process.env.NEXT_PUBLIC_BRAND_TAGLINE ?? BRANDING.developer.tagline;
