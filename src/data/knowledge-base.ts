import type { KnowledgeEntry } from "@/types";

/**
 * Structured knowledge base for Deputy Commissioner Office, Sahiwal.
 * The assistant answers from THIS content first. Fees and timings must be
 * verified by the department before going live.
 */
export const KB_CATEGORIES = [
  "General Information",
  "Revenue Department",
  "Civil Registration",
  "Licensing",
  "Complaints",
  "Public Welfare",
  "Emergency",
] as const;

export const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  // ── General Information ──────────────────────────────────────────────────
  {
    id: "gen-timings",
    category: "General Information",
    question: "What are the office timings of the Deputy Commissioner Office Sahiwal?",
    answer:
      "The Deputy Commissioner Office Sahiwal is generally open Monday to Friday, 9:00 AM to 4:00 PM (with a lunch break around 1:00–2:00 PM). Saturday hours may vary for specific counters. Public holidays follow the official Punjab government calendar. For urgent matters, contact the District Control Room. Always confirm timings before visiting, especially during Ramadan or special holidays.",
    keywords: ["timings", "hours", "office time", "open", "close", "schedule", "working hours"],
  },
  {
    id: "gen-address",
    category: "General Information",
    question: "What is the address of the Deputy Commissioner Office Sahiwal?",
    answer:
      "The Deputy Commissioner Office is located in Sahiwal District, Punjab, Pakistan. The main DC Office complex houses the Deputy Commissioner, Assistant Commissioners, and various departmental counters. Citizens should enter through the main facilitation desk and obtain a token for the relevant service. For exact location and directions, contact the DC Office helpline or visit the official district website.",
    keywords: ["address", "location", "where", "office", "dc office", "sahiwal"],
  },
  {
    id: "gen-departments",
    category: "General Information",
    question: "What departments are under the Deputy Commissioner Office Sahiwal?",
    answer:
      "The DC Office Sahiwal oversees: Revenue Department (domicile, land records, mutation, fard), Civil Registration (birth, death, marriage certificates), Licensing (arms license guidance, character certificates, NOCs), Complaint Cell, Public Welfare schemes, and coordination with Tehsil offices (Sahiwal, Chichawatni, etc.). Each department has designated counters and officials.",
    keywords: ["departments", "sections", "units", "revenue", "registration"],
  },
  {
    id: "gen-holidays",
    category: "General Information",
    question: "What is the holiday schedule for government offices in Sahiwal?",
    answer:
      "Government offices in Sahiwal follow the Punjab provincial holiday calendar, including national days (Independence Day, Pakistan Day), religious holidays (Eid ul-Fitr, Eid ul-Adha, Muharram), and optional holidays announced by the provincial government. Emergency services remain available. Check public notices on the DC Office notice board or this assistant for upcoming closures.",
    keywords: ["holiday", "holidays", "closed", "off day", "public holiday"],
  },
  {
    id: "gen-charter",
    category: "General Information",
    question: "What is the Citizen Charter of DC Office Sahiwal?",
    answer:
      "The Citizen Charter outlines the services, timelines, fees, and citizen rights when dealing with the DC Office. It commits to transparent processing, grievance redressal, and accessible services. Citizens can request a copy at the facilitation desk or download it from the official portal. If service standards are not met, you may lodge a complaint through the complaint cell.",
    keywords: ["citizen charter", "charter", "rights", "service standards"],
  },
  {
    id: "gen-notices",
    category: "General Information",
    question: "How can I view public notices from DC Office Sahiwal?",
    answer:
      "Public notices, press releases, and emergency alerts are displayed on the DC Office notice board, official website, and through this AI assistant. Important notices may also be published in local newspapers. For land acquisition, auction, or recruitment notices, visit the Revenue or relevant department counter.",
    keywords: ["notice", "notices", "announcement", "public notice", "press release"],
  },

  // ── Revenue Department ───────────────────────────────────────────────────
  {
    id: "rev-domicile",
    category: "Revenue Department",
    question: "How do I apply for a Domicile Certificate in Sahiwal?",
    answer:
      "To obtain a Domicile Certificate: 1) Visit the Revenue Department counter at DC Office Sahiwal or your Tehsil office. 2) Submit application form with CNIC, proof of residence (utility bill, rent agreement, or property documents), and passport-size photographs. 3) Pay the prescribed fee at the designated bank or counter. 4) Processing typically takes 7–15 working days. 5) Collect the certificate from the same office or via notified delivery. Bring original documents for verification.",
    keywords: ["domicile", "domicile certificate", "residence certificate", "apply domicile"],
  },
  {
    id: "rev-mutation",
    category: "Revenue Department",
    question: "What is mutation and how do I apply for it?",
    answer:
      "Mutation (Intiqal) is the process of updating land ownership records when property is transferred through sale, inheritance, or gift. Apply at the Patwari or Tehsildar office with: sale deed or inheritance documents, CNIC of all parties, and previous fard. The Patwari verifies the site, and the Tehsildar approves the mutation. Fees depend on property value. Processing may take 2–4 weeks.",
    keywords: ["mutation", "intiqal", "transfer", "land transfer", "ownership change"],
  },
  {
    id: "rev-fard",
    category: "Revenue Department",
    question: "How do I obtain a Fard (land record extract)?",
    answer:
      "A Fard is an official extract from land records showing ownership and details of a specific khasra (plot). Visit your Patwari or the Arazi Record Centre with the khasra number, khata number, or CNIC of the owner. Pay the fee and receive the fard, usually on the same day or within a few days. Fard is required for mutation, court cases, and bank loans.",
    keywords: ["fard", "land record", "khasra", "extract", "record of rights"],
  },
  {
    id: "rev-land-record",
    category: "Revenue Department",
    question: "How can I get guidance on land records in Sahiwal?",
    answer:
      "Land records in Sahiwal are maintained by the Revenue Department through Patwar circles. Each tehsil (Sahiwal, Chichawatni, etc.) has Patwaris and Tehsildars. For land disputes, ownership verification, or record correction, visit the relevant Patwari with your CNIC and property details. Digital land records may be available through the Punjab Land Record Authority portal.",
    keywords: ["land record", "land", "property", "patwari", "tehsildar", "khasra"],
  },
  {
    id: "rev-patwari",
    category: "Revenue Department",
    question: "How do I contact the Patwari for my area?",
    answer:
      "Each Patwari is assigned a specific circle (mauza/village). To find your Patwari: visit the Tehsil Revenue office with your property location or khasra number. The facilitation desk can direct you to the correct Patwari. Patwari visits the field on scheduled days; for urgent matters, contact the Tehsildar office.",
    keywords: ["patwari", "patwari contact", "circle", "revenue officer"],
  },
  {
    id: "rev-tehsildar",
    category: "Revenue Department",
    question: "Where are the Tehsildar offices in Sahiwal district?",
    answer:
      "Tehsildar offices are located in each tehsil headquarters: Sahiwal Tehsil and Chichawatni Tehsil. They handle revenue certificates, mutation approval, land disputes, and coordination with Patwaris. Visit during office hours with relevant documents. The DC Office can provide exact addresses and contact numbers.",
    keywords: ["tehsildar", "tehsil office", "revenue office"],
  },
  {
    id: "rev-ac",
    category: "Revenue Department",
    question: "What is the role of Assistant Commissioner offices?",
    answer:
      "Assistant Commissioner (AC) offices handle magisterial functions, revenue appeals, law and order coordination, and supervision of Tehsil administration. For appeals against Tehsildar orders or complex revenue matters, contact the AC office. Each tehsil has an AC who reports to the Deputy Commissioner.",
    keywords: ["assistant commissioner", "ac office", "magistrate"],
  },
  {
    id: "rev-revenue-cert",
    category: "Revenue Department",
    question: "What revenue certificates are available at DC Office?",
    answer:
      "Revenue certificates include: Domicile, Income Certificate, Property Certificate, and other attestations. Each has specific requirements and fees. Apply at the Revenue counter with CNIC, supporting documents, and fee payment. Processing times vary by certificate type.",
    keywords: ["revenue certificate", "income certificate", "property certificate"],
  },

  // ── Civil Registration ───────────────────────────────────────────────────
  {
    id: "civil-birth",
    category: "Civil Registration",
    question: "How do I obtain a Birth Certificate in Sahiwal?",
    answer:
      "For a Birth Certificate: 1) If registered at birth, apply at the Union Council or Municipal Committee where the birth was registered. 2) Submit application with CNIC of parents, child's details, and hospital birth slip if available. 3) Pay the fee. 4) For unregistered births, late registration procedures apply with additional documentation. NADRA B-Form may also be required for CNIC purposes.",
    keywords: ["birth certificate", "birth", "newborn", "registration"],
  },
  {
    id: "civil-death",
    category: "Civil Registration",
    question: "How do I register a death and obtain a Death Certificate?",
    answer:
      "Death registration: 1) Report the death to the Union Council or Municipal Committee within the prescribed period. 2) Submit application with CNIC of deceased, hospital death certificate or medical report, and CNIC of applicant. 3) Pay the fee. 4) Death Certificate is issued for legal, inheritance, and insurance purposes. For delayed registration, additional verification may be required.",
    keywords: ["death certificate", "death registration", "death"],
  },
  {
    id: "civil-marriage",
    category: "Civil Registration",
    question: "How do I register a marriage in Sahiwal?",
    answer:
      "Marriage registration: 1) Submit Nikah Nama (marriage contract) and CNIC of both spouses to the Union Council or Marriage Registrar. 2) Witnesses may be required. 3) Pay the registration fee. 4) Marriage Certificate is issued for legal and official purposes. For NADRA marital status update, use the registered certificate at NADRA office.",
    keywords: ["marriage", "marriage registration", "nikah", "marriage certificate"],
  },
  {
    id: "civil-docs",
    category: "Civil Registration",
    question: "What documents are required for civil registration certificates?",
    answer:
      "Common requirements: CNIC of applicant and relevant parties, proof of event (hospital slip for birth, death report for death, Nikah Nama for marriage), passport-size photographs, and fee payment. Requirements may vary; confirm at the Union Council or DC Office facilitation desk before applying.",
    keywords: ["documents", "required documents", "requirements"],
  },
  {
    id: "civil-fees",
    category: "Civil Registration",
    question: "What are the fees for birth, death, and marriage certificates?",
    answer:
      "Fees for civil registration certificates are set by the provincial government and may change. Standard fees apply for normal processing; late registration may incur additional charges. Confirm current fees at the Union Council, Municipal Committee, or DC Office counter before applying.",
    keywords: ["fee", "fees", "cost", "charges", "price"],
  },
  {
    id: "civil-processing",
    category: "Civil Registration",
    question: "How long does it take to get civil registration certificates?",
    answer:
      "Normal processing: Birth/Death/Marriage certificates typically take 3–7 working days when all documents are complete. Late registration or missing documents may extend processing. Same-day service may be available at some counters for standard cases.",
    keywords: ["processing time", "how long", "duration", "days"],
  },

  // ── Licensing ────────────────────────────────────────────────────────────
  {
    id: "lic-arms",
    category: "Licensing",
    question: "How do I apply for an Arms License in Sahiwal?",
    answer:
      "Arms License application: 1) Obtain application form from DC Office or download from official portal. 2) Submit with CNIC, proof of residence, character certificate, and justification for license. 3) Police verification and clearance required. 4) DC Office forwards to relevant authority for approval. 5) Processing can take several weeks. Arms licenses are subject to strict eligibility and provincial rules.",
    keywords: ["arms license", "weapon license", "gun license", "firearm"],
  },
  {
    id: "lic-character",
    category: "Licensing",
    question: "How do I get a Character Certificate?",
    answer:
      "Character Certificate: Apply at the DC Office or local police station with CNIC, passport-size photographs, and application form. Police verification of your address and background is conducted. Processing typically takes 7–14 days. Required for employment abroad, arms license, and other official purposes.",
    keywords: ["character certificate", "character", "police verification"],
  },
  {
    id: "lic-noc",
    category: "Licensing",
    question: "How do I obtain an NOC (No Objection Certificate)?",
    answer:
      "NOC types vary: NOC for employment abroad, event permission, business, etc. Apply at the relevant department (DC Office, AC office, or specialized section) with CNIC, application stating purpose, and supporting documents. Each NOC has specific requirements. Contact the facilitation desk to identify the correct department.",
    keywords: ["noc", "no objection", "no objection certificate"],
  },
  {
    id: "lic-verification",
    category: "Licensing",
    question: "What verification procedures are available at DC Office?",
    answer:
      "Verification services include: document attestation, character verification, address verification, and certificate authenticity checks. Submit original documents with CNIC and application fee. Used by employers, embassies, and other institutions. Processing times vary by type.",
    keywords: ["verification", "attestation", "verify", "authenticate"],
  },

  // ── Complaints ───────────────────────────────────────────────────────────
  {
    id: "comp-submit",
    category: "Complaints",
    question: "How do I submit a complaint to DC Office Sahiwal?",
    answer:
      "Submit complaints: 1) Visit the Complaint Cell at DC Office with written complaint, CNIC, and supporting evidence. 2) Or use the online complaint portal if available. 3) Provide clear details: date, location, department involved, and desired resolution. 4) Receive a complaint reference number for tracking. 5) Complaints are forwarded to the relevant department for investigation.",
    keywords: ["complaint", "submit complaint", "file complaint", "grievance"],
  },
  {
    id: "comp-departments",
    category: "Complaints",
    question: "Which departments handle different types of complaints?",
    answer:
      "Revenue complaints → Revenue Department. Service delay → Facilitation/Complaint Cell. Corruption → Anti-Corruption or DC Office directly. Land disputes → Revenue/AC office. Staff conduct → DC Office administration. Public service issues → relevant department head. The Complaint Cell routes complaints to the correct department.",
    keywords: ["departments", "which department", "complaint routing"],
  },
  {
    id: "comp-escalation",
    category: "Complaints",
    question: "What is the complaint escalation process?",
    answer:
      "Escalation: 1) First level: Department head. 2) If unresolved, escalate to Assistant Commissioner or Deputy Commissioner. 3) For corruption, contact Anti-Corruption Establishment. 4) Citizens can also use the Punjab Chief Minister's Complaint Cell. Keep your complaint reference number for all follow-ups.",
    keywords: ["escalation", "appeal", "higher authority", "unresolved"],
  },
  {
    id: "comp-tracking",
    category: "Complaints",
    question: "How can I track my complaint status?",
    answer:
      "Track complaints using the reference number provided at submission. Visit the Complaint Cell or call the DC Office helpline with your reference. Online tracking may be available through the official portal. Response times depend on complaint complexity; simple cases may resolve within 15–30 days.",
    keywords: ["track", "tracking", "status", "complaint status", "follow up"],
  },

  // ── Public Welfare ───────────────────────────────────────────────────────
  {
    id: "welfare-schemes",
    category: "Public Welfare",
    question: "What government schemes are available for citizens in Sahiwal?",
    answer:
      "Government schemes include: Ehsaas/Benazir Income Support, Punjab Social Protection, agricultural subsidies, health initiatives, education scholarships, and disaster relief. Eligibility and application procedures vary. Visit the DC Office Public Welfare section or Union Council for scheme details, forms, and deadlines.",
    keywords: ["schemes", "government schemes", "welfare", "programs"],
  },
  {
    id: "welfare-scholarships",
    category: "Public Welfare",
    question: "How do I apply for scholarships in Sahiwal?",
    answer:
      "Scholarships: Punjab Educational Endowment Fund, HEC scholarships, and provincial merit-based programs. Apply through designated channels with academic records, CNIC, and income certificate. Deadlines and eligibility criteria are announced annually. Check DC Office notices and official education department websites.",
    keywords: ["scholarship", "scholarships", "education", "student"],
  },
  {
    id: "welfare-relief",
    category: "Public Welfare",
    question: "What relief programs are available during emergencies?",
    answer:
      "Relief programs include: flood/drought assistance, fire victim support, and disaster compensation. During emergencies, DC Office coordinates with PDMA and district administration. Report damage to the DC Office or Union Council with CNIC and proof of loss. Relief distribution follows official assessment procedures.",
    keywords: ["relief", "disaster", "emergency relief", "compensation"],
  },
  {
    id: "welfare-agriculture",
    category: "Public Welfare",
    question: "What agriculture support is available in Sahiwal district?",
    answer:
      "Agriculture support: subsidies on seeds and fertilizer, crop insurance, extension services, and loan schemes through Agriculture Department. Contact the District Agriculture Officer or visit the Agriculture office at DC complex. Kisan cards and seasonal programs are announced through official channels.",
    keywords: ["agriculture", "farmer", "crop", "subsidy", "kisan"],
  },
  {
    id: "welfare-health",
    category: "Public Welfare",
    question: "What health initiatives are available in Sahiwal?",
    answer:
      "Health initiatives: Sehat Sahulat Program, vaccination campaigns, maternal health programs, and DHQ Hospital services. DC Office coordinates with Health Department for public health campaigns. For Sehat Card enrollment, visit designated centers with CNIC.",
    keywords: ["health", "hospital", "sehat", "medical"],
  },
  {
    id: "welfare-education",
    category: "Public Welfare",
    question: "What education programs are available?",
    answer:
      "Education programs: school enrollment drives, free textbooks, stipends for girls' education, and vocational training. Contact the District Education Officer or visit the Education office. Special programs for out-of-school children are announced periodically.",
    keywords: ["education", "school", "student", "enrollment"],
  },

  // ── Emergency ────────────────────────────────────────────────────────────
  {
    id: "emerg-police",
    category: "Emergency",
    question: "What is the police emergency number?",
    answer:
      "Police emergency: 15 (nationwide). For Sahiwal district, dial 15 for immediate police assistance. For non-emergency police matters, contact the local police station. Rescue 1122 handles medical and fire emergencies.",
    keywords: ["police", "15", "emergency", "police number"],
  },
  {
    id: "emerg-rescue",
    category: "Emergency",
    question: "What is the Rescue 1122 number?",
    answer:
      "Rescue 1122: Dial 1122 for ambulance, fire, and disaster response. Available 24/7 in Sahiwal and across Punjab. No charge for emergency response. Provide clear location and nature of emergency when calling.",
    keywords: ["rescue", "1122", "ambulance", "fire"],
  },
  {
    id: "emerg-hospitals",
    category: "Emergency",
    question: "What hospitals are available in Sahiwal?",
    answer:
      "Sahiwal has DHQ Hospital (District Headquarters Hospital), Tehsil Headquarters Hospitals, and private hospitals. DHQ Hospital provides emergency and specialist care. For emergencies, call Rescue 1122 or go directly to the nearest hospital emergency department.",
    keywords: ["hospital", "dhq", "medical", "healthcare"],
  },
  {
    id: "emerg-control",
    category: "Emergency",
    question: "What is the District Control Room number?",
    answer:
      "The District Control Room coordinates emergencies and disaster response under the DC Office. Contact the DC Office main number during office hours for control room details. During disasters, the control room is activated and numbers are publicized through official channels.",
    keywords: ["control room", "district control", "disaster"],
  },
  {
    id: "emerg-disaster",
    category: "Emergency",
    question: "Who handles disaster management in Sahiwal?",
    answer:
      "Disaster management is coordinated by the DC Office with PDMA (Provincial Disaster Management Authority). During floods, earthquakes, or other disasters, the DC Office activates response plans. Report damage to Union Council or DC Office. Relief camps and assistance are set up as per official assessment.",
    keywords: ["disaster", "flood", "earthquake", "pdma", "relief"],
  },
  {
    id: "emerg-all",
    category: "Emergency",
    question: "What are all the important emergency contact numbers?",
    answer:
      "Key emergency numbers: Police 15, Rescue 1122 (ambulance/fire), Edhi Foundation, and District Control Room. Keep these numbers accessible. For non-emergency DC Office services, visit during office hours or use this assistant.",
    keywords: ["emergency", "helpline", "contact", "numbers", "all emergency"],
  },

  // ── Forms & Downloads ────────────────────────────────────────────────────
  {
    id: "forms-download",
    category: "General Information",
    question: "Where can I download application forms?",
    answer:
      "Application forms for domicile, revenue certificates, complaints, and other services are available at the DC Office facilitation desk and may be downloadable from the official district portal. Ask this assistant about a specific form, or visit the Download Forms section on the website.",
    keywords: ["forms", "download", "application form", "pdf"],
  },
  {
    id: "forms-contact",
    category: "General Information",
    question: "How can I contact DC Office Sahiwal?",
    answer:
      "Contact DC Office Sahiwal: Visit in person during office hours, call the main office number (confirm from official sources), or use this AI assistant for guidance. For specific departments, the facilitation desk can direct you. Official email and phone numbers should be verified on the district website.",
    keywords: ["contact", "phone", "email", "helpline", "directory"],
  },
];
