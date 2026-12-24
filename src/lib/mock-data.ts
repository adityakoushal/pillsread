import type { CabinetMedicine, MedicineAnalysis, PharmacyResult } from "./types";

/**
 * Curated Indian medicine catalog used both for the 1-click Hackathon Demo
 * and as a deterministic fallback if AWS Bedrock credentials aren't configured.
 */
export const SAMPLE_MEDICINES: MedicineAnalysis[] = [
  {
    medicine_name: "Dolo 650",
    active_salt: "Paracetamol (650mg)",
    purpose_plain:
      "Helps reduce fever and eases mild-to-moderate aches like headache, toothache, or body pain.",
    purpose_plain_hi:
      "बुखार कम करने और सिरदर्द, दाँत दर्द या शरीर दर्द जैसी हल्की से मध्यम तकलीफ़ में राहत देने के लिए उपयोग होती है।",
    dosage_timing: "After food, up to 3–4 times a day as directed by your doctor",
    dosage_timing_hi: "खाने के बाद, डॉक्टर के निर्देशानुसार दिन में 3–4 बार तक",
    expiry_date: "2027-08-31",
    warnings: [
      "Avoid combining with other cold/flu tablets containing Paracetamol.",
      "Do not exceed 4 tablets (2600–4000mg total Paracetamol) in 24 hours.",
      "Check with a doctor if fever lasts more than 3 days.",
    ],
    warnings_hi: [
      "पैरासिटामोल वाली किसी अन्य सर्दी-जुकाम की गोली के साथ न लें।",
      "24 घंटे में तय सीमा से अधिक न लें (लिवर पर असर पड़ सकता है)।",
      "3 दिन से ज़्यादा बुखार रहे तो डॉक्टर को दिखाएँ।",
    ],
    confidence: "high",
    source: "demo-catalog",
  },
  {
    medicine_name: "Azithral 500",
    active_salt: "Azithromycin (500mg)",
    purpose_plain:
      "An antibiotic prescribed to clear bacterial infections such as throat, sinus, chest, or ear infections.",
    purpose_plain_hi:
      "यह एक एंटीबायोटिक है जो गले, साइनस, छाती या कान के बैक्टीरियल संक्रमण को ठीक करने में मदद करती है।",
    dosage_timing: "Once daily, at the same time each day; complete the full course",
    dosage_timing_hi: "दिन में एक बार एक निश्चित समय पर; पूरा कोर्स समाप्त करें",
    expiry_date: "2027-01-25",
    warnings: [
      "Does not work for viral colds or flu.",
      "Do not stop midway even if you feel better, unless advised by your doctor.",
      "Avoid antacids containing aluminium or magnesium within 2 hours.",
    ],
    warnings_hi: [
      "यह वायरल सर्दी या फ्लू में काम नहीं करती।",
      "बेहतर लगने पर भी डॉक्टर से पूछे बिना बीच में न छोड़ें।",
      "एंटासिड के साथ 2 घंटे का अंतर रखें।",
    ],
    confidence: "high",
    source: "demo-catalog",
  },
  {
    medicine_name: "Pan-D",
    active_salt: "Pantoprazole (40mg) + Domperidone (30mg)",
    purpose_plain:
      "Reduces excess stomach acid, heartburn, acid reflux, and relieves nausea or bloating.",
    purpose_plain_hi:
      "पेट में ज़्यादा एसिड, सीने की जलन, गैस और जी मिचलाने की समस्या से राहत दिलाती है।",
    dosage_timing: "Before breakfast on an empty stomach, swallowed whole",
    dosage_timing_hi: "सुबह नाश्ते से पहले खाली पेट, बिना चबाए पूरी निगलें",
    expiry_date: "2026-11-15",
    warnings: [
      "Do not crush or chew the capsule (it is sustained-release).",
      "Long-term daily use should be reviewed by a doctor.",
    ],
    warnings_hi: [
      "कैप्सूल को तोड़ें या चबाएँ नहीं।",
      "लंबे समय तक रोज़ाना लेने से पहले डॉक्टर से सलाह लें।",
    ],
    confidence: "high",
    source: "demo-catalog",
  },
  {
    medicine_name: "Cetirizine 10mg",
    active_salt: "Cetirizine Hydrochloride (10mg)",
    purpose_plain:
      "Relieves allergy symptoms like sneezing, runny nose, watery eyes, and mild skin itching.",
    purpose_plain_hi:
      "छींक आना, नाक बहना, आँखों से पानी और हल्की त्वचा की खुजली जैसी एलर्जी में आराम देती है।",
    dosage_timing: "Once daily, preferably at night after food",
    dosage_timing_hi: "दिन में एक बार, बेहतर है रात को खाने के बाद",
    expiry_date: "2027-04-30",
    warnings: [
      "May cause mild drowsiness — avoid driving if you feel sleepy.",
      "Avoid alcohol while taking this medicine.",
    ],
    warnings_hi: [
      "हल्की नींद आ सकती है — सुस्ती लगे तो गाड़ी न चलाएँ।",
      "इस दवा के साथ शराब से बचें।",
    ],
    confidence: "high",
    source: "demo-catalog",
  },
];

export const INITIAL_DEMO_CABINET: CabinetMedicine[] = [
  {
    id: "demo-crocin-1",
    medicine_name: "Crocin Advance",
    active_salt: "Paracetamol (500mg)",
    purpose_plain: "Used for fever, headache, and mild body pain.",
    dosage_timing: "After food, as needed",
    expiry_date: "2027-02-14",
    language: "en",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
  {
    id: "demo-ecosprin-2",
    medicine_name: "Allegra 120",
    active_salt: "Fexofenadine (120mg)",
    purpose_plain: "Non-drowsy relief for seasonal sneezing and runny nose.",
    dosage_timing: "Once daily before meal",
    expiry_date: "2026-12-30",
    language: "en",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
  },
];

export function matchCatalogMedicine(query: string): MedicineAnalysis {
  const q = query.trim().toLowerCase();
  const found = SAMPLE_MEDICINES.find(
    (m) =>
      m.medicine_name.toLowerCase().includes(q) ||
      q.includes(m.medicine_name.toLowerCase().split(" ")[0]) ||
      m.active_salt.toLowerCase().includes(q)
  );
  if (found) return found;

  // Smart generic fallback for any other medicine name typed during a live demo
  return {
    medicine_name: query.trim() || "Dolo 650",
    active_salt: "Paracetamol (650mg)",
    purpose_plain:
      "Commonly used to manage fever and mild-to-moderate pain. Connect Amazon Bedrock credentials for live AI lookup of any strip.",
    purpose_plain_hi:
      "आमतौर पर बुखार और हल्के दर्द में राहत के लिए उपयोग की जाती है। लाइव AI जांच के लिए Amazon Bedrock कॉन्फ़िगर करें।",
    dosage_timing: "As directed by your doctor, typically after food",
    dosage_timing_hi: "डॉक्टर के निर्देशानुसार, सामान्यतः खाने के बाद",
    expiry_date: "2027-06-30",
    warnings: [
      "Always verify the active salt printed on the back of your strip.",
      "Do not take alongside medicines containing the same active salt.",
    ],
    warnings_hi: [
      "हमेशा पत्ती के पीछे लिखा सक्रिय सॉल्ट ज़रूर जांच लें।",
      "एक ही सॉल्ट वाली दो दवाइयाँ एक साथ न लें।",
    ],
    confidence: "medium",
    source: "demo-catalog",
  };
}

export function getFallbackPharmacies(
  lat = 26.2183,
  lng = 78.1828
): PharmacyResult[] {
  const twoHoursAgo = new Date(Date.now() - 1000 * 60 * 115).toISOString();
  const fortyMinsAgo = new Date(Date.now() - 1000 * 60 * 42).toISOString();

  return [
    {
      place_id: "place-apollo-1",
      store_name: "Apollo Pharmacy — 24x7 Care",
      address: "City Centre Main Road, Near Govindpuri Chauraha",
      distance_km: 0.7,
      is_open: true,
      hours_label: "Open 24 Hours",
      phone: "919826012345",
      lat: lat + 0.004,
      lng: lng + 0.003,
      stock_signal: {
        in_stock: true,
        verified_by_role: "pharmacy",
        updated_at: fortyMinsAgo,
        label: "Pharmacy Confirmed • 42m ago",
      },
    },
    {
      place_id: "place-medplus-2",
      store_name: "MedPlus Chemist & Druggist",
      address: "Shop 4, Patel Nagar Square, Ground Floor",
      distance_km: 1.4,
      is_open: true,
      hours_label: "Open until 11:00 PM",
      phone: "919826054321",
      lat: lat - 0.006,
      lng: lng + 0.008,
      stock_signal: {
        in_stock: true,
        verified_by_role: "community",
        updated_at: twoHoursAgo,
        label: "Verified In Stock • 2h ago",
      },
    },
    {
      place_id: "place-janaushadhi-3",
      store_name: "PM Bhartiya Jan Aushadhi Kendra",
      address: "Hospital Road, Opposite District Clinic Gate 2",
      distance_km: 2.2,
      is_open: true,
      closing_soon: true,
      hours_label: "Closes soon • 10:00 PM",
      phone: "919826067890",
      lat: lat + 0.011,
      lng: lng - 0.005,
      stock_signal: {
        in_stock: true,
        verified_by_role: "community",
        updated_at: twoHoursAgo,
        label: "Generic Equivalent In Stock • 2h ago",
      },
    },
    {
      place_id: "place-wellness-4",
      store_name: "Wellness Forever Medical Store",
      address: "University Road, Beside Metro Plaza",
      distance_km: 3.1,
      is_open: true,
      hours_label: "Open 24 Hours",
      phone: "919826098765",
      lat: lat - 0.015,
      lng: lng - 0.011,
      stock_signal: null,
    },
    {
      place_id: "place-sunrise-5",
      store_name: "Sunrise Family Pharmacy",
      address: "Lashkar Market, Lane 3, Near Clock Tower",
      distance_km: 4.3,
      is_open: false,
      hours_label: "Closed • Opens 8:00 AM",
      phone: "919826045678",
      lat: lat + 0.022,
      lng: lng + 0.014,
      stock_signal: null,
    },
  ];
}
