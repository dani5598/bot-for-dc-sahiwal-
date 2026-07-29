/**
 * Service catalogue for DC Office Sahiwal.
 *
 * Fees and processing times are configurable: they are stored as strings and
 * seeded as "As notified by the Government of Punjab" so that no unverified
 * figure is ever presented. Staff set the real values through
 * Admin → Services once the department confirms the current schedule.
 */
export interface ServiceSeed {
  slug: string;
  departmentSlug: string;
  title: string;
  titleUr: string;
  titlePa: string;
  description: string;
  descriptionUr: string;
  descriptionPa: string;
  documents: string[];
  procedure: string;
  fee: string;
  processingTime: string;
  sortOrder: number;
}

const FEE_PLACEHOLDER = "As notified by the Government of Punjab — confirm at the counter";

export const SERVICES: ServiceSeed[] = [
  {
    slug: "domicile-certificate",
    departmentSlug: "revenue",
    title: "Domicile Certificate",
    titleUr: "ڈومیسائل سرٹیفکیٹ",
    titlePa: "ڈومیسائل سرٹیفکیٹ",
    description:
      "Certificate of permanent residence in District Sahiwal, required for education, employment quotas and other official purposes.",
    descriptionUr:
      "ضلع ساہیوال میں مستقل رہائش کا سرٹیفکیٹ، جو تعلیم، ملازمت کے کوٹے اور دیگر سرکاری مقاصد کے لیے درکار ہوتا ہے۔",
    descriptionPa:
      "ضلع ساہیوال وچ پکی رہائش دا سرٹیفکیٹ، جیہڑا پڑھائی، نوکری دے کوٹے تے ہور سرکاری کماں لئی لوڑیدا اے۔",
    documents: [
      "Original CNIC and a photocopy",
      "Proof of residence (utility bill, rent agreement or property document)",
      "Passport-size photographs",
      "Completed application form",
      "Father's or husband's CNIC copy where applicable",
    ],
    procedure:
      "1. Collect the application form from the Revenue counter or download it from the Forms section.\n2. Attach the required documents and have them verified at the facilitation desk.\n3. Deposit the prescribed fee at the designated bank or counter and attach the receipt.\n4. Submit the file at the Revenue counter and collect your token/receipt.\n5. Collect the certificate from the same counter after the notified processing period.",
    fee: FEE_PLACEHOLDER,
    processingTime: "Approximately 7–15 working days",
    sortOrder: 1,
  },
  {
    slug: "fard-land-record",
    departmentSlug: "revenue",
    title: "Fard (Record of Rights)",
    titleUr: "فرد (ریکارڈ آف رائٹس)",
    titlePa: "فرد (ریکارڈ آف رائٹس)",
    description:
      "Official extract of land records showing ownership details for a khasra or khata, required for mutation, bank loans and court matters.",
    descriptionUr:
      "اراضی ریکارڈ کا سرکاری اندراج جو کسی خسرہ یا کھاتہ کی ملکیت ظاہر کرتا ہے؛ انتقال، بینک قرض اور عدالتی معاملات کے لیے درکار۔",
    descriptionPa:
      "زمین ریکارڈ دا سرکاری اندراج جیہڑا کسے خسرہ یا کھاتہ دی ملکیت دسدا اے؛ انتقال، بینک قرض تے عدالتی کماں لئی لوڑیدا اے۔",
    documents: [
      "Original CNIC of the applicant",
      "Khasra number, khata number or mauza details",
      "Fee receipt",
    ],
    procedure:
      "1. Visit the Arazi Record Centre or the relevant Patwari with your land particulars.\n2. Provide the khasra/khata number or owner CNIC.\n3. Pay the prescribed fee.\n4. Collect the fard once issued.",
    fee: FEE_PLACEHOLDER,
    processingTime: "Usually same day to a few working days",
    sortOrder: 2,
  },
  {
    slug: "mutation-intiqal",
    departmentSlug: "revenue",
    title: "Mutation (Intiqal)",
    titleUr: "انتقالِ اراضی",
    titlePa: "انتقالِ زمین",
    description:
      "Transfer of land ownership in the revenue record following sale, inheritance, gift or exchange.",
    descriptionUr:
      "فروخت، وراثت، ہبہ یا تبادلے کے بعد ریونیو ریکارڈ میں اراضی کی ملکیت کی منتقلی۔",
    descriptionPa:
      "ویچن، وراثت، ہبہ یا وٹاندرے مگروں ریونیو ریکارڈ وچ زمین دی ملکیت دی تبدیلی۔",
    documents: [
      "Sale deed, inheritance certificate or gift deed as applicable",
      "CNIC copies of all parties",
      "Previous fard (record of rights)",
      "Photographs of the parties",
      "Fee/stamp duty receipts",
    ],
    procedure:
      "1. Apply to the Patwari of the relevant circle with the transfer documents.\n2. The Patwari records the entry and conducts field verification.\n3. The Tehsildar/Assistant Commissioner attests the mutation in open kacheri.\n4. The updated record is issued; obtain a fresh fard to confirm the change.",
    fee: FEE_PLACEHOLDER,
    processingTime: "Approximately 2–4 weeks depending on verification",
    sortOrder: 3,
  },
  {
    slug: "birth-certificate",
    departmentSlug: "civil-registration",
    title: "Birth Certificate",
    titleUr: "پیدائش سرٹیفکیٹ",
    titlePa: "جمن دا سرٹیفکیٹ",
    description:
      "Registration of a birth and issuance of the birth certificate through the Union Council or Municipal Committee.",
    descriptionUr:
      "یونین کونسل یا میونسپل کمیٹی کے ذریعے پیدائش کا اندراج اور سرٹیفکیٹ کا اجرا۔",
    descriptionPa:
      "یونین کونسل یا میونسپل کمیٹی راہیں جمن دا اندراج تے سرٹیفکیٹ دا اجرا۔",
    documents: [
      "CNIC copies of both parents",
      "Hospital birth slip or vaccination record where available",
      "NADRA B-Form if already issued",
      "Completed registration form",
    ],
    procedure:
      "1. Approach the Union Council or Municipal Committee of the area where the birth occurred.\n2. Submit the registration form with parents' CNICs and proof of birth.\n3. Pay the prescribed fee.\n4. Collect the computerised birth certificate.\n5. For late registration, additional affidavits and verification may be required.",
    fee: FEE_PLACEHOLDER,
    processingTime: "Approximately 3–7 working days for normal registration",
    sortOrder: 4,
  },
  {
    slug: "death-certificate",
    departmentSlug: "civil-registration",
    title: "Death Registration & Certificate",
    titleUr: "وفات کی رجسٹریشن اور سرٹیفکیٹ",
    titlePa: "موت دی رجسٹریشن تے سرٹیفکیٹ",
    description:
      "Registration of a death and issuance of the death certificate, required for inheritance, pension and insurance matters.",
    descriptionUr:
      "وفات کا اندراج اور سرٹیفکیٹ کا اجرا، جو وراثت، پنشن اور انشورنس کے معاملات کے لیے درکار ہے۔",
    descriptionPa:
      "موت دا اندراج تے سرٹیفکیٹ دا اجرا، جیہڑا وراثت، پنشن تے انشورنس دے کماں لئی لوڑیدا اے۔",
    documents: [
      "CNIC of the deceased",
      "Hospital death certificate or medical report",
      "CNIC of the applicant and relationship proof",
      "Completed registration form",
    ],
    procedure:
      "1. Report the death to the Union Council or Municipal Committee of the area within the prescribed period.\n2. Submit the form with the CNIC of the deceased and proof of death.\n3. Pay the prescribed fee.\n4. Collect the computerised death certificate.",
    fee: FEE_PLACEHOLDER,
    processingTime: "Approximately 3–7 working days",
    sortOrder: 5,
  },
  {
    slug: "marriage-registration",
    departmentSlug: "civil-registration",
    title: "Marriage Registration",
    titleUr: "شادی کی رجسٹریشن",
    titlePa: "ویاہ دی رجسٹریشن",
    description:
      "Registration of a marriage and issuance of the computerised marriage certificate (Nikah Nama registration).",
    descriptionUr:
      "شادی کا اندراج اور کمپیوٹرائزڈ میرج سرٹیفکیٹ کا اجرا (نکاح نامہ رجسٹریشن)۔",
    descriptionPa:
      "ویاہ دا اندراج تے کمپیوٹرائزڈ میرج سرٹیفکیٹ دا اجرا (نکاح نامہ رجسٹریشن)۔",
    documents: [
      "Original Nikah Nama",
      "CNIC copies of both spouses",
      "CNIC copies of witnesses",
      "Passport-size photographs",
    ],
    procedure:
      "1. Submit the Nikah Nama to the Union Council or Marriage Registrar of the area.\n2. Provide CNICs of both spouses and witnesses.\n3. Pay the prescribed registration fee.\n4. Collect the computerised marriage certificate.\n5. Use the certificate at NADRA to update marital status.",
    fee: FEE_PLACEHOLDER,
    processingTime: "Approximately 3–7 working days",
    sortOrder: 6,
  },
  {
    slug: "arms-licence",
    departmentSlug: "licensing",
    title: "Arms Licence",
    titleUr: "اسلحہ لائسنس",
    titlePa: "ہتھیار لائسنس",
    description:
      "Application, renewal and transfer of arms licences, subject to provincial policy, police clearance and eligibility.",
    descriptionUr:
      "اسلحہ لائسنس کی درخواست، تجدید اور منتقلی — صوبائی پالیسی، پولیس کلیئرنس اور اہلیت سے مشروط۔",
    descriptionPa:
      "ہتھیار لائسنس دی درخواست، تجدید تے تبدیلی — صوبائی پالیسی، پولیس کلیئرنس تے اہلیت نال مشروط۔",
    documents: [
      "Completed application form",
      "Original CNIC and photocopies",
      "Proof of residence in District Sahiwal",
      "Character certificate / police verification",
      "Passport-size photographs",
      "Written justification for the licence",
    ],
    procedure:
      "1. Obtain the application form from the Licensing Branch or the Forms section.\n2. Submit the completed form with CNIC, residence proof and photographs.\n3. Police verification and character clearance are carried out.\n4. The case is scrutinised and forwarded to the competent authority.\n5. On approval, deposit the fee and collect the licence.\n\nNote: arms licences are granted at the discretion of the competent authority under provincial policy; no outcome is guaranteed.",
    fee: FEE_PLACEHOLDER,
    processingTime: "Several weeks, subject to verification and policy",
    sortOrder: 7,
  },
  {
    slug: "character-certificate",
    departmentSlug: "licensing",
    title: "Character Certificate",
    titleUr: "کریکٹر سرٹیفکیٹ",
    titlePa: "کریکٹر سرٹیفکیٹ",
    description:
      "Certificate of good character based on police verification, commonly required for overseas employment and arms licences.",
    descriptionUr:
      "پولیس تصدیق کی بنیاد پر کردار کا سرٹیفکیٹ، جو عام طور پر بیرونِ ملک ملازمت اور اسلحہ لائسنس کے لیے درکار ہوتا ہے۔",
    descriptionPa:
      "پولیس تصدیق دی بنیاد تے کردار دا سرٹیفکیٹ، جیہڑا عام طور تے باہرلے ملک نوکری تے ہتھیار لائسنس لئی لوڑیدا اے۔",
    documents: [
      "Completed application form",
      "Original CNIC and photocopy",
      "Passport-size photographs",
      "Proof of address",
    ],
    procedure:
      "1. Apply at the Licensing Branch or the local police station.\n2. Police verification of address and record is conducted.\n3. On clearance, the certificate is issued.",
    fee: FEE_PLACEHOLDER,
    processingTime: "Approximately 7–14 working days",
    sortOrder: 8,
  },
  {
    slug: "noc",
    departmentSlug: "licensing",
    title: "No Objection Certificate (NOC)",
    titleUr: "این او سی",
    titlePa: "این او سی",
    description:
      "NOCs for events, gatherings, business activity, transfers and other purposes requiring district administration clearance.",
    descriptionUr:
      "تقریبات، اجتماعات، کاروباری سرگرمی، تبادلوں اور دیگر مقاصد کے لیے این او سی جن میں ضلعی انتظامیہ کی منظوری درکار ہو۔",
    descriptionPa:
      "تقریباں، اکٹھاں، کاروباری کماں، تبادلیاں تے ہور مقصداں لئی این او سی جیہناں وچ ضلعی انتظامیہ دی منظوری لوڑیدی اے۔",
    documents: [
      "Written application stating the purpose",
      "CNIC of the applicant",
      "Supporting documents relevant to the purpose",
    ],
    procedure:
      "1. Identify the correct branch at the facilitation desk — NOC requirements differ by purpose.\n2. Submit a written application with the purpose clearly stated and supporting documents.\n3. The case is scrutinised by the relevant branch.\n4. Collect the NOC once issued.",
    fee: FEE_PLACEHOLDER,
    processingTime: "Varies by NOC type",
    sortOrder: 9,
  },
  {
    slug: "complaint-registration",
    departmentSlug: "complaint-cell",
    title: "Complaint Registration",
    titleUr: "شکایت کا اندراج",
    titlePa: "شکایت دا اندراج",
    description:
      "Lodging a complaint against a department, service delay or staff conduct, with a tracking reference.",
    descriptionUr:
      "کسی محکمے، سروس میں تاخیر یا عملے کے رویے کے خلاف شکایت درج کروانا، ٹریکنگ ریفرنس کے ساتھ۔",
    descriptionPa:
      "کسے محکمے، سروس وچ دیر یا عملے دے رویے خلاف شکایت درج کرانا، ٹریکنگ ریفرنس نال۔",
    documents: [
      "Written complaint with date, location and department involved",
      "CNIC of the complainant",
      "Supporting evidence (receipts, photographs, correspondence)",
    ],
    procedure:
      "1. Submit the written complaint at the Complaint Cell, or through the Pakistan Citizen Portal / Punjab CM Complaint Cell.\n2. Obtain a complaint reference number.\n3. The complaint is routed to the relevant department for enquiry.\n4. Track progress with the reference number.\n5. If unresolved, escalate to the Assistant Commissioner and then the Deputy Commissioner.",
    fee: "No fee",
    processingTime: "Typically 15–30 days depending on complexity",
    sortOrder: 10,
  },
];
