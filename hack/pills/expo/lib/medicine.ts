// Pure rules and sample data for PillsRead. No react-native imports: tested with `bun test`.

export type Lang = "en" | "hi";
export type Confidence = "high" | "medium" | "low";
export type ExpiryStatus = "safe" | "soon" | "expired" | "unknown";

export type Bilingual = { en: string; hi: string };

export type MedicineResult = {
  medicine_name: string;
  active_salt: string;
  purpose_plain: Bilingual;
  dosage_timing: Bilingual;
  /** YYYY-MM-DD, or null when it could not be read. */
  expiry_date: string | null;
  warnings: Bilingual[];
  confidence: Confidence;
};

export type CabinetMedicine = {
  id: string;
  medicine_name: string;
  active_salt: string;
  purpose_plain: Bilingual;
  dosage_timing: Bilingual;
  expiry_date: string | null;
  created_at: number;
  /** True for the medicines the app ships as examples. */
  example?: boolean;
};

export const DAY = 24 * 60 * 60 * 1000;
/** A medicine counts as "expiring soon" within this many days of its expiry date. */
export const EXPIRING_SOON_DAYS = 60;
/** A doctor link stays valid this long. */
export const SHARE_TTL = 24 * 60 * 60 * 1000;

/** Local midnight of a YYYY-MM-DD date. */
export function parseDate(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function toYmd(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

/** Whole days from today to the expiry date; negative once it has passed. */
export function daysUntil(ymd: string, now: Date): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((parseDate(ymd).getTime() - today.getTime()) / DAY);
}

export function expiryStatus(ymd: string | null, now: Date): ExpiryStatus {
  if (!ymd) return "unknown";
  const days = daysUntil(ymd, now);
  if (days < 0) return "expired";
  if (days <= EXPIRING_SOON_DAYS) return "soon";
  return "safe";
}

/** "Ibuprofen 400 mg + Paracetamol 325 mg" → ["ibuprofen", "paracetamol"]. */
export function saltParts(salt: string): string[] {
  return salt
    .toLowerCase()
    .split(/[+,/&]| and /)
    .map((part) =>
      part
        .replace(/\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|%)?/g, " ")
        .replace(/[^a-z ]/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean);
}

export type SaltOverlap = { medicine: CabinetMedicine; salt: string };

/** Cabinet medicines that share an active salt with the scanned one (the same medicine by name is not an overlap). */
export function findSaltOverlaps(result: Pick<MedicineResult, "medicine_name" | "active_salt">, cabinet: readonly CabinetMedicine[]): SaltOverlap[] {
  const parts = saltParts(result.active_salt);
  const overlaps: SaltOverlap[] = [];
  for (const medicine of cabinet) {
    if (medicine.medicine_name.trim().toLowerCase() === result.medicine_name.trim().toLowerCase()) continue;
    const shared = saltParts(medicine.active_salt).find((part) => parts.includes(part));
    if (shared) overlaps.push({ medicine, salt: shared.replace(/\b[a-z]/g, (c) => c.toUpperCase()) });
  }
  return overlaps;
}

export function isShareActive(expiresAt: number, now: number): boolean {
  return now < expiresAt;
}

export type OpenState = "open" | "closing" | "closed";

/** Opening hours as minutes from midnight; `close` past 1440 runs into the next day; open === close means 24 hours. */
export function openState(hours: { open: number; close: number }, now: Date): OpenState {
  if (hours.open === hours.close) return "open";
  const minute = now.getHours() * 60 + now.getMinutes();
  const candidates = [minute, minute + 1440];
  for (const m of candidates) {
    if (m >= hours.open && m < hours.close) return hours.close - m <= 60 ? "closing" : "open";
  }
  return "closed";
}

const b = (en: string, hi: string): Bilingual => ({ en, hi });

type CatalogEntry = Omit<MedicineResult, "expiry_date" | "confidence"> & { aliases: string[]; expiresInDays: number };

const afterFood = b("After food, as directed by your doctor", "खाने के बाद, डॉक्टर की सलाह के अनुसार");

/** The sample medicines the app can read until a real label reader is connected. */
export const CATALOG: CatalogEntry[] = [
  {
    medicine_name: "Dolo 650",
    active_salt: "Paracetamol 650 mg",
    aliases: ["dolo", "dolo650"],
    purpose_plain: b("Brings down fever and eases mild to moderate pain such as headache or body ache.", "बुखार कम करती है और सिरदर्द या बदन दर्द जैसे हल्के से मध्यम दर्द में आराम देती है।"),
    dosage_timing: b("After food. Keep at least 4 to 6 hours between doses, as directed by your doctor.", "खाने के बाद। दो खुराकों के बीच कम से कम 4 से 6 घंटे का अंतर रखें, डॉक्टर की सलाह के अनुसार।"),
    warnings: [
      b("Do not take with another medicine that also contains paracetamol.", "इसे पैरासिटामोल वाली किसी दूसरी दवा के साथ न लें।"),
      b("Avoid alcohol while taking it.", "इसे लेते समय शराब से बचें।"),
    ],
    expiresInDays: 410,
  },
  {
    medicine_name: "Crocin Advance",
    active_salt: "Paracetamol 500 mg",
    aliases: ["crocin"],
    purpose_plain: b("Brings down fever and relieves headache, toothache and body pain.", "बुखार कम करती है और सिरदर्द, दांत दर्द और बदन दर्द में आराम देती है।"),
    dosage_timing: afterFood,
    warnings: [b("Do not take with another medicine that also contains paracetamol.", "इसे पैरासिटामोल वाली किसी दूसरी दवा के साथ न लें।")],
    expiresInDays: 240,
  },
  {
    medicine_name: "Azithral 500",
    active_salt: "Azithromycin 500 mg",
    aliases: ["azithral", "azee"],
    purpose_plain: b("An antibiotic for bacterial infections of the throat, chest, ear and skin. It does not work on colds or flu.", "गले, छाती, कान और त्वचा के बैक्टीरिया वाले संक्रमण की एंटीबायोटिक दवा। यह सर्दी-जुकाम या फ्लू पर काम नहीं करती।"),
    dosage_timing: b("Once a day at the same time, one hour before or two hours after food. Finish the full course.", "दिन में एक बार, एक ही समय पर, खाने से एक घंटा पहले या दो घंटे बाद। पूरा कोर्स खत्म करें।"),
    warnings: [
      b("Take only when a doctor has prescribed it.", "केवल डॉक्टर के लिखने पर ही लें।"),
      b("Do not stop early even if you feel better.", "ठीक महसूस होने पर भी बीच में न छोड़ें।"),
    ],
    expiresInDays: 300,
  },
  {
    medicine_name: "Pan 40",
    active_salt: "Pantoprazole 40 mg",
    aliases: ["pan", "pantop"],
    purpose_plain: b("Reduces stomach acid. Used for acidity, heartburn and stomach ulcers.", "पेट का एसिड कम करती है। एसिडिटी, सीने की जलन और पेट के अल्सर में दी जाती है।"),
    dosage_timing: b("Once a day on an empty stomach, 30 to 60 minutes before breakfast.", "दिन में एक बार खाली पेट, नाश्ते से 30 से 60 मिनट पहले।"),
    warnings: [b("Long-term use should be reviewed by your doctor.", "लंबे समय तक लेने से पहले डॉक्टर से सलाह लें।")],
    expiresInDays: 40,
  },
  {
    medicine_name: "Combiflam",
    active_salt: "Ibuprofen 400 mg + Paracetamol 325 mg",
    aliases: ["combiflam"],
    purpose_plain: b("Relieves pain and swelling, such as muscle pain, joint pain or period pain, and lowers fever.", "मांसपेशियों, जोड़ों या माहवारी के दर्द और सूजन में आराम देती है और बुखार कम करती है।"),
    dosage_timing: afterFood,
    warnings: [
      b("Contains paracetamol: do not combine with other paracetamol medicines.", "इसमें पैरासिटामोल है: पैरासिटामोल वाली दूसरी दवाओं के साथ न लें।"),
      b("Not on an empty stomach. Ask a doctor first if you have stomach, kidney or heart problems.", "खाली पेट न लें। पेट, किडनी या दिल की समस्या हो तो पहले डॉक्टर से पूछें।"),
    ],
    expiresInDays: 520,
  },
  {
    medicine_name: "Cetzine",
    active_salt: "Cetirizine 10 mg",
    aliases: ["cetzine", "cetirizine", "okacet"],
    purpose_plain: b("Relieves allergy symptoms such as sneezing, a runny nose, itching and watery eyes.", "छींक, बहती नाक, खुजली और आंखों से पानी जैसे एलर्जी के लक्षणों में आराम देती है।"),
    dosage_timing: b("Once a day, usually at night, with or without food.", "दिन में एक बार, आमतौर पर रात को, खाने के साथ या बिना।"),
    warnings: [b("May cause drowsiness. Avoid driving after taking it.", "नींद आ सकती है। लेने के बाद गाड़ी न चलाएं।")],
    expiresInDays: -12,
  },
  {
    medicine_name: "Telma 40",
    active_salt: "Telmisartan 40 mg",
    aliases: ["telma", "telmisartan"],
    purpose_plain: b("Lowers high blood pressure and helps protect the heart.", "बढ़ा हुआ ब्लड प्रेशर कम करती है और दिल की सुरक्षा में मदद करती है।"),
    dosage_timing: b("Once a day at the same time, with or without food.", "दिन में एक बार, एक ही समय पर, खाने के साथ या बिना।"),
    warnings: [b("Do not stop suddenly without asking your doctor.", "डॉक्टर से पूछे बिना अचानक बंद न करें।")],
    expiresInDays: 430,
  },
  {
    medicine_name: "Glycomet 500",
    active_salt: "Metformin 500 mg",
    aliases: ["glycomet", "metformin"],
    purpose_plain: b("Helps control blood sugar in type 2 diabetes.", "टाइप 2 डायबिटीज में ब्लड शुगर को नियंत्रित रखने में मदद करती है।"),
    dosage_timing: b("With or just after food, as directed by your doctor.", "खाने के साथ या तुरंत बाद, डॉक्टर की सलाह के अनुसार।"),
    warnings: [b("Do not skip meals while taking it.", "इसे लेते समय खाना न छोड़ें।")],
    expiresInDays: 365,
  },
  {
    medicine_name: "Allegra 120",
    active_salt: "Fexofenadine 120 mg",
    aliases: ["allegra", "fexofenadine"],
    purpose_plain: b("Relieves seasonal allergy symptoms such as sneezing and an itchy, runny nose, with little drowsiness.", "छींक और खुजली वाली बहती नाक जैसे मौसमी एलर्जी के लक्षणों में आराम देती है, नींद कम आती है।"),
    dosage_timing: b("Once a day with water. Avoid fruit juice around the dose.", "दिन में एक बार पानी के साथ। खुराक के आसपास फलों का रस न लें।"),
    warnings: [b("Keep a two-hour gap from antacids.", "एंटासिड से दो घंटे का अंतर रखें।")],
    expiresInDays: 600,
  },
];

function squash(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function toResult(entry: CatalogEntry, now: Date, confidence: Confidence): MedicineResult {
  const { aliases: _aliases, expiresInDays, ...rest } = entry;
  return { ...rest, expiry_date: toYmd(new Date(now.getTime() + expiresInDays * DAY)), confidence };
}

/** Finds a sample medicine by what the person typed ("dolo 650", "Dolo-650", "crocin"). */
export function lookupMedicine(query: string, now: Date): MedicineResult | null {
  const q = squash(query);
  if (q.length < 2) return null;
  const entry =
    CATALOG.find((e) => squash(e.medicine_name) === q || e.aliases.includes(q)) ??
    CATALOG.find((e) => squash(e.medicine_name).startsWith(q) || q.startsWith(squash(e.medicine_name))) ??
    CATALOG.find((e) => e.aliases.some((a) => q.startsWith(a) || a.startsWith(q)) || saltParts(e.active_salt).some((s) => squash(s) === q));
  return entry ? toResult(entry, now, "high") : null;
}

export function sampleResult(name: string, now: Date, confidence: Confidence = "high"): MedicineResult {
  const entry = CATALOG.find((e) => e.medicine_name === name) ?? CATALOG[0];
  return toResult(entry, now, confidence);
}

/** The cabinet a new install opens with, so expiry and duplicate checks have something to work on. */
export function exampleCabinet(now: Date): CabinetMedicine[] {
  const pick = (name: string, addedDaysAgo: number): CabinetMedicine => {
    const r = sampleResult(name, now);
    return {
      id: `example-${squash(name)}`,
      medicine_name: r.medicine_name,
      active_salt: r.active_salt,
      purpose_plain: r.purpose_plain,
      dosage_timing: r.dosage_timing,
      expiry_date: r.expiry_date,
      created_at: now.getTime() - addedDaysAgo * DAY,
      example: true,
    };
  };
  return [pick("Crocin Advance", 21), pick("Pan 40", 9), pick("Cetzine", 64), pick("Telma 40", 3)];
}

export type Pharmacy = {
  place_id: string;
  store_name: string;
  address: string;
  distance_km: number;
  hours: { open: number; close: number };
  /** Sample stock reports: medicine name → hours since it was verified. */
  stock: Record<string, number>;
};

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/** Example stores. Real listings need a places service connected. */
export const PHARMACIES: Pharmacy[] = [
  { place_id: "p1", store_name: "Sanjeevani Medicals", address: "12th Main Road, Indiranagar", distance_km: 0.4, hours: { open: 0, close: 0 }, stock: { "Dolo 650": 2, "Pan 40": 5, "Azithral 500": 1 } },
  { place_id: "p2", store_name: "Arogya Pharmacy", address: "CMH Road, near the metro station", distance_km: 0.8, hours: { open: h(8), close: h(22, 30) }, stock: { "Dolo 650": 6, Combiflam: 3 } },
  { place_id: "p3", store_name: "Sri Lakshmi Medical Stores", address: "80 Feet Road, Indiranagar", distance_km: 1.6, hours: { open: h(9), close: h(21) }, stock: { "Azithral 500": 9, "Telma 40": 4 } },
  { place_id: "p4", store_name: "City Care Chemist", address: "Old Madras Road, Halasuru", distance_km: 2.3, hours: { open: h(7), close: h(25) }, stock: { "Glycomet 500": 2, "Dolo 650": 20 } },
  { place_id: "p5", store_name: "Dhanvantari Medicals", address: "Domlur Layout, 2nd Stage", distance_km: 2.9, hours: { open: h(10), close: h(20) }, stock: {} },
  { place_id: "p6", store_name: "Good Health Pharma", address: "HAL 2nd Stage, Kodihalli", distance_km: 3.7, hours: { open: h(8, 30), close: h(23) }, stock: { "Allegra 120": 7, Cetzine: 12 } },
  { place_id: "p7", store_name: "Jeevan Jyoti Drug House", address: "Jeevan Bima Nagar Main Road", distance_km: 4.6, hours: { open: h(9), close: h(13) }, stock: { "Pan 40": 30 } },
];

export function filterPharmacies(list: readonly Pharmacy[], radiusKm: number, openOnly: boolean, now: Date): Pharmacy[] {
  return list
    .filter((p) => p.distance_km <= radiusKm && (!openOnly || openState(p.hours, now) !== "closed"))
    .sort((a, b2) => a.distance_km - b2.distance_km);
}

export function whatsappMessage(medicine: string, salt: string): string {
  return `Hi, is ${medicine} (${salt}) available right now?`;
}
