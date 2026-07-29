/**
 * Departments and sections of the Deputy Commissioner Office, Sahiwal.
 *
 * Contact numbers and officer names are deliberately omitted — the district
 * administration populates them through Admin → Departments so nothing
 * unverified is ever shown to a citizen.
 */
export interface DepartmentSeed {
  slug: string;
  name: string;
  nameUr: string;
  namePa: string;
  description: string;
  headTitle: string;
  location: string;
  sortOrder: number;
}

export const DEPARTMENTS: DepartmentSeed[] = [
  {
    slug: "revenue",
    name: "Revenue Department",
    nameUr: "محکمہ مال",
    namePa: "محکمہ مال",
    description:
      "Domicile certificates, land records, fard, mutation (intiqal), revenue certificates and coordination with Patwar circles and Tehsildar offices.",
    headTitle: "Additional Deputy Commissioner (Revenue)",
    location: "DC Office Complex, Sahiwal",
    sortOrder: 1,
  },
  {
    slug: "civil-registration",
    name: "Civil Registration",
    nameUr: "سول رجسٹریشن",
    namePa: "سول رجسٹریشن",
    description:
      "Guidance on birth, death and marriage registration in coordination with Union Councils, Municipal Committees and NADRA.",
    headTitle: "Assistant Commissioner (General)",
    location: "DC Office Complex, Sahiwal",
    sortOrder: 2,
  },
  {
    slug: "licensing",
    name: "Licensing Branch",
    nameUr: "لائسنسنگ برانچ",
    namePa: "لائسنسنگ برانچ",
    description:
      "Arms licence applications and renewals, character certificates, No Objection Certificates and document attestation.",
    headTitle: "Deputy Commissioner (Licensing)",
    location: "DC Office Complex, Sahiwal",
    sortOrder: 3,
  },
  {
    slug: "complaint-cell",
    name: "Complaint Cell",
    nameUr: "شکایت سیل",
    namePa: "شکایت سیل",
    description:
      "Receipt, routing, tracking and escalation of citizen complaints against departments and staff.",
    headTitle: "Focal Person, Complaint Cell",
    location: "Citizen Facilitation Desk, DC Office Sahiwal",
    sortOrder: 4,
  },
  {
    slug: "public-welfare",
    name: "Public Welfare & Social Protection",
    nameUr: "عوامی فلاح و بہبود",
    namePa: "عوامی بھلائی",
    description:
      "Government schemes, scholarships, relief programmes, agriculture support, health initiatives and education programmes.",
    headTitle: "Assistant Commissioner (Coordination)",
    location: "DC Office Complex, Sahiwal",
    sortOrder: 5,
  },
  {
    slug: "disaster-management",
    name: "District Disaster Management & Control Room",
    nameUr: "ڈسٹرکٹ ڈیزاسٹر مینجمنٹ",
    namePa: "ڈسٹرکٹ ڈیزاسٹر مینجمنٹ",
    description:
      "District Control Room, flood and emergency response, PDMA coordination and relief assessment.",
    headTitle: "District Officer (Disaster Management)",
    location: "District Control Room, DC Office Sahiwal",
    sortOrder: 6,
  },
  {
    slug: "tehsil-sahiwal",
    name: "Tehsil Administration — Sahiwal",
    nameUr: "تحصیل انتظامیہ ساہیوال",
    namePa: "تحصیل انتظامیہ ساہیوال",
    description:
      "Assistant Commissioner and Tehsildar offices for Sahiwal tehsil: revenue matters, magisterial functions and Patwari supervision.",
    headTitle: "Assistant Commissioner, Sahiwal",
    location: "Tehsil Complex, Sahiwal",
    sortOrder: 7,
  },
  {
    slug: "tehsil-chichawatni",
    name: "Tehsil Administration — Chichawatni",
    nameUr: "تحصیل انتظامیہ چیچہ وطنی",
    namePa: "تحصیل انتظامیہ چیچہ وطنی",
    description:
      "Assistant Commissioner and Tehsildar offices for Chichawatni tehsil: revenue matters, magisterial functions and Patwari supervision.",
    headTitle: "Assistant Commissioner, Chichawatni",
    location: "Tehsil Complex, Chichawatni",
    sortOrder: 8,
  },
];
