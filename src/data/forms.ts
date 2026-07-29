/**
 * Downloadable application forms.
 *
 * These are seeded as INACTIVE placeholders: the district administration
 * uploads the authoritative PDF for each form through Admin → Downloadable
 * Forms, which activates it. Until then the assistant tells citizens to collect
 * the form from the facilitation desk rather than linking to a missing file.
 */
export interface FormSeed {
  title: string;
  titleUr: string;
  titlePa: string;
  description: string;
  fileName: string;
  fileUrl: string;
  category: string;
}

export const FORM_CATEGORIES = [
  "Revenue",
  "Civil Registration",
  "Licensing",
  "Complaints",
  "Public Welfare",
] as const;

export const DOWNLOADABLE_FORMS: FormSeed[] = [
  {
    title: "Domicile Certificate Application Form",
    titleUr: "ڈومیسائل سرٹیفکیٹ درخواست فارم",
    titlePa: "ڈومیسائل سرٹیفکیٹ درخواست فارم",
    description: "Application for a domicile certificate for District Sahiwal.",
    fileName: "domicile-application-form.pdf",
    fileUrl: "/forms/domicile-application-form.pdf",
    category: "Revenue",
  },
  {
    title: "Fard / Land Record Request Form",
    titleUr: "فرد / اراضی ریکارڈ درخواست فارم",
    titlePa: "فرد / زمین ریکارڈ درخواست فارم",
    description: "Request for a record of rights (fard) from the Arazi Record Centre.",
    fileName: "fard-request-form.pdf",
    fileUrl: "/forms/fard-request-form.pdf",
    category: "Revenue",
  },
  {
    title: "Mutation (Intiqal) Application Form",
    titleUr: "انتقالِ اراضی درخواست فارم",
    titlePa: "انتقالِ زمین درخواست فارم",
    description: "Application to record a transfer of land ownership.",
    fileName: "mutation-application-form.pdf",
    fileUrl: "/forms/mutation-application-form.pdf",
    category: "Revenue",
  },
  {
    title: "Birth Registration Form",
    titleUr: "پیدائش رجسٹریشن فارم",
    titlePa: "جمن رجسٹریشن فارم",
    description: "Union Council birth registration form.",
    fileName: "birth-registration-form.pdf",
    fileUrl: "/forms/birth-registration-form.pdf",
    category: "Civil Registration",
  },
  {
    title: "Death Registration Form",
    titleUr: "وفات رجسٹریشن فارم",
    titlePa: "موت رجسٹریشن فارم",
    description: "Union Council death registration form.",
    fileName: "death-registration-form.pdf",
    fileUrl: "/forms/death-registration-form.pdf",
    category: "Civil Registration",
  },
  {
    title: "Marriage Registration Form",
    titleUr: "شادی رجسٹریشن فارم",
    titlePa: "ویاہ رجسٹریشن فارم",
    description: "Union Council marriage (Nikah Nama) registration form.",
    fileName: "marriage-registration-form.pdf",
    fileUrl: "/forms/marriage-registration-form.pdf",
    category: "Civil Registration",
  },
  {
    title: "Arms Licence Application Form",
    titleUr: "اسلحہ لائسنس درخواست فارم",
    titlePa: "ہتھیار لائسنس درخواست فارم",
    description: "Application for a new arms licence or renewal.",
    fileName: "arms-licence-application-form.pdf",
    fileUrl: "/forms/arms-licence-application-form.pdf",
    category: "Licensing",
  },
  {
    title: "Character Certificate Application Form",
    titleUr: "کریکٹر سرٹیفکیٹ درخواست فارم",
    titlePa: "کریکٹر سرٹیفکیٹ درخواست فارم",
    description: "Application for a character certificate following police verification.",
    fileName: "character-certificate-form.pdf",
    fileUrl: "/forms/character-certificate-form.pdf",
    category: "Licensing",
  },
  {
    title: "No Objection Certificate (NOC) Request Form",
    titleUr: "این او سی درخواست فارم",
    titlePa: "این او سی درخواست فارم",
    description: "General-purpose NOC request form for district administration clearance.",
    fileName: "noc-request-form.pdf",
    fileUrl: "/forms/noc-request-form.pdf",
    category: "Licensing",
  },
  {
    title: "Citizen Complaint Form",
    titleUr: "شہری شکایت فارم",
    titlePa: "شہری شکایت فارم",
    description: "Form for lodging a complaint with the DC Office Complaint Cell.",
    fileName: "citizen-complaint-form.pdf",
    fileUrl: "/forms/citizen-complaint-form.pdf",
    category: "Complaints",
  },
  {
    title: "Relief / Disaster Compensation Claim Form",
    titleUr: "امدادی معاوضہ کلیم فارم",
    titlePa: "امدادی معاوضہ کلیم فارم",
    description: "Claim form for disaster relief and compensation assessment.",
    fileName: "relief-claim-form.pdf",
    fileUrl: "/forms/relief-claim-form.pdf",
    category: "Public Welfare",
  },
];
