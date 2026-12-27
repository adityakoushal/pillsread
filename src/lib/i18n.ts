import type { Language } from "./types";

export const UI_COPY: Record<
  Language,
  {
    nav: {
      scanner: string;
      cabinet: string;
      pharmacies: string;
      signIn: string;
      signOut: string;
    };
    hero: {
      badge: string;
      titleLine1: string;
      titleLine2: string;
      subtitle: string;
      dropTitle: string;
      dropHint: string;
      uploadBtn: string;
      cameraBtn: string;
      searchPlaceholder: string;
      searchBtn: string;
      sampleBtn: string;
      sampleHint: string;
      trust1: string;
      trust2: string;
      trust3: string;
    };
    analysis: {
      medicineNotFound: string;
      imageNotMedicine: string;
      serviceUnavailable: string;
      lookupFailed: string;
    };
    scanSteps: [string, string, string];
    result: {
      duplicateTitle: string;
      duplicateBody: string;
      safeBanner: string;
      activeSalt: string;
      confidence: string;
      whatItTreats: string;
      whenToTake: string;
      expiryStatus: string;
      safe: string;
      expiringSoon: string;
      expired: string;
      unknownExpiry: string;
      daysLeft: string;
      expiredAgo: string;
      safetyNotes: string;
      disclaimer: string;
      saveCabinet: string;
      savedCabinet: string;
      findStores: string;
      scanAnother: string;
    };
    pharmacies: {
      title: string;
      subtitle: string;
      openOnly: string;
      openNow: string;
      closingSoon: string;
      closed: string;
      directions: string;
      whatsappCheck: string;
      markFound: string;
      marked: string;
      verifiedCommunity: string;
      verifiedPharmacy: string;
      noResults: string;
      backToScanner: string;
      usingFallback: string;
    };
    cabinet: {
      title: string;
      subtitle: string;
      emptyTitle: string;
      emptyBody: string;
      goScan: string;
      doctorTitle: string;
      doctorBody: string;
      generateLink: string;
      copyLink: string;
      copied: string;
      expiresIn24: string;
      deleteBtn: string;
      sortExpiry: string;
      sortRecent: string;
      demoNotice: string;
    };
    emergency: {
      badge: string;
      title: string;
      subtitle: string;
      expiredTitle: string;
      expiredBody: string;
      medCount: string;
      activeSalt: string;
      dosage: string;
      expiry: string;
      printBtn: string;
    };
  }
> = {
  en: {
    nav: {
      scanner: "Scanner",
      cabinet: "Cabinet",
      pharmacies: "Pharmacies",
      signIn: "Sign in",
      signOut: "Sign out",
    },
    hero: {
      badge: "AI-Powered • Plain English & हिंदी • AWS Amplify Gen 3",
      titleLine1: "Scan a strip. Understand it clearly.",
      titleLine2: "Find it open nearby.",
      subtitle:
        "Snap any medicine strip or type its name to check what it treats, spot expiry dates & dangerous duplicate salts in your Family Cabinet, and locate open pharmacies with stock.",
      dropTitle: "Drop a medicine strip photo here",
      dropHint: "Supports JPG, PNG, WebP • Private & encrypted",
      uploadBtn: "Upload Photo",
      cameraBtn: "Use Camera",
      searchPlaceholder: "Or type a name, e.g., Dolo 650, Azithral 500, Pan-D...",
      searchBtn: "Analyze",
      sampleBtn: "Try Sample Strip (1-Click Demo)",
      sampleHint: "Pre-loads Dolo 650 (triggers Duplicate Salt Guard vs Crocin)",
      trust1: "AI Label Read",
      trust2: "Duplicate Salt Guard",
      trust3: "Live Open Stores",
    },
    analysis: {
      medicineNotFound:
        "Medicine not found. Please check the spelling and enter a valid medicine name.",
      imageNotMedicine:
        "This does not look like a medicine strip. Please upload a clear photo of a medicine strip or label.",
      serviceUnavailable:
        "Live AI service is currently unavailable. Please check the Bedrock configuration and try again.",
      lookupFailed: "The lookup could not be completed. Please try again.",
    },
    scanSteps: [
      "Reading label...",
      "Checking active salt...",
      "Scanning Family Cabinet...",
    ],
    result: {
      duplicateTitle: "Duplicate Salt Detected",
      duplicateBody:
        "Taking two medicines with the same active ingredient risks accidental overdose. Check with your doctor or pharmacist before combining.",
      safeBanner: "No duplicate salt overlap found against your Family Cabinet.",
      activeSalt: "Active Salt",
      confidence: "confidence",
      whatItTreats: "What It Treats",
      whenToTake: "When to Take It",
      expiryStatus: "Expiry Status",
      safe: "Safe",
      expiringSoon: "Expiring Soon",
      expired: "Expired",
      unknownExpiry: "Check Strip",
      daysLeft: "days left",
      expiredAgo: "days ago",
      safetyNotes: "Plain-Language Safety Notes",
      disclaimer:
        "Informational aid only — always follow your doctor's prescription.",
      saveCabinet: "Save to Family Cabinet",
      savedCabinet: "Saved in Cabinet",
      findStores: "Find Nearby Open Stores",
      scanAnother: "Scan another medicine",
    },
    pharmacies: {
      title: "Nearby Open Pharmacies",
      subtitle: "Live open status & community stock verification around you.",
      openOnly: "Open Now Only",
      openNow: "OPEN NOW",
      closingSoon: "CLOSING SOON",
      closed: "CLOSED",
      directions: "Directions",
      whatsappCheck: "WhatsApp Check",
      markFound: "Mark Found Here",
      marked: "Verified In Stock",
      verifiedCommunity: "Verified In Stock",
      verifiedPharmacy: "Pharmacy Confirmed",
      noResults: "No pharmacies match your current filters. Try widening the radius.",
      backToScanner: "Back to Scanner",
      usingFallback:
        "Showing demo nearby pharmacies (grant GPS or add GEOAPIFY_API_KEY for live lookup).",
    },
    cabinet: {
      title: "Family Cabinet",
      subtitle: "Your private medicine shelf protected by PostgreSQL Row-Level Security.",
      emptyTitle: "Your cabinet is empty",
      emptyBody:
        "Scan a medicine strip on the home screen to save it here and enable Duplicate Salt Guard.",
      goScan: "Scan a Medicine",
      doctorTitle: "Generate 24-Hour Doctor Link",
      doctorBody:
        "Create a time-limited, read-only emergency view of your active medicines to share with any doctor via WhatsApp or QR.",
      generateLink: "Generate 24-Hour Link",
      copyLink: "Copy Link",
      copied: "Copied!",
      expiresIn24: "Link valid for 24 hours • Read-only • No login needed for doctor",
      deleteBtn: "Remove",
      sortExpiry: "Soonest expiry",
      sortRecent: "Recently added",
      demoNotice:
        "Demo mode active — pre-loaded with Crocin Advance so you can test Duplicate Salt Guard immediately. Sign in when Amplify backend is connected for cloud RLS sync.",
    },
    emergency: {
      badge: "24-Hour Read-Only Doctor View",
      title: "Patient Active Medicine List",
      subtitle:
        "Generated via PillsRead Emergency Share. Verify dosages directly with the patient or caregiver.",
      expiredTitle: "Share Link Expired or Invalid",
      expiredBody:
        "For patient privacy, emergency links automatically expire after 24 hours. Please ask the family to generate a new link from their Family Cabinet.",
      medCount: "Active Medicines",
      activeSalt: "Active Salt",
      dosage: "Dosage & Timing",
      expiry: "Expiry",
      printBtn: "Print Summary",
    },
  },
  hi: {
    nav: {
      scanner: "स्कैनर",
      cabinet: "दवा अलमारी",
      pharmacies: "दवा दुकानें",
      signIn: "साइन इन",
      signOut: "साइन आउट",
    },
    hero: {
      badge: "AI-संचालित • सरल हिंदी और English • AWS Amplify Gen 3",
      titleLine1: "दवा की पत्ती स्कैन करें। आसानी से समझें।",
      titleLine2: "नज़दीकी खुली दुकान तुरंत खोजें।",
      subtitle:
        "किसी भी दवा की पत्ती की फोटो लें या नाम लिखें — उसका उपयोग जानें, एक्सपायरी और एक जैसे सॉल्ट (ओवरडोज़) का खतरा पकड़ें और खुली मेडिकल दुकान खोजें।",
      dropTitle: "दवा की पत्ती की फोटो यहाँ डालें",
      dropHint: "JPG, PNG, WebP समर्थित • पूरी तरह निजी",
      uploadBtn: "फोटो चुनें",
      cameraBtn: "कैमरा खोलें",
      searchPlaceholder: "या नाम लिखें, जैसे Dolo 650, Azithral 500, Pan-D...",
      searchBtn: "जाँच करें",
      sampleBtn: "सैंपल पत्ती आज़माएँ (1-क्लिक डेमो)",
      sampleHint: "Dolo 650 लोड होगा (Crocin के साथ डुप्लिकेट सॉल्ट अलर्ट दिखेगा)",
      trust1: "AI लेबल रीड",
      trust2: "डुप्लिकेट सॉल्ट गार्ड",
      trust3: "लाइव खुली दुकानें",
    },
    analysis: {
      medicineNotFound:
        "दवा नहीं मिली। कृपया वर्तनी जाँचें और दवा का सही नाम लिखें।",
      imageNotMedicine:
        "यह दवा की पत्ती जैसी नहीं दिखती। कृपया दवा की पत्ती या लेबल की साफ़ फोटो अपलोड करें।",
      serviceUnavailable:
        "लाइव AI सेवा अभी उपलब्ध नहीं है। कृपया Bedrock कॉन्फ़िगरेशन जांचें और फिर प्रयास करें।",
      lookupFailed: "जाँच पूरी नहीं हो सकी। कृपया फिर से प्रयास करें।",
    },
    scanSteps: [
      "लेबल पढ़ा जा रहा है...",
      "सॉल्ट की जाँच हो रही है...",
      "फ़ैमिली कैबिनेट से मिलान...",
    ],
    result: {
      duplicateTitle: "डुप्लिकेट सॉल्ट मिला",
      duplicateBody:
        "एक ही सक्रिय सॉल्ट वाली दो दवाइयाँ साथ लेने से ओवरडोज़ का खतरा हो सकता है। लेने से पहले डॉक्टर या फार्मासिस्ट से सलाह लें।",
      safeBanner: "आपकी दवा अलमारी में इस सॉल्ट की कोई दूसरी दवा नहीं मिली।",
      activeSalt: "मुख्य सॉल्ट",
      confidence: "सटीकता",
      whatItTreats: "यह किस काम आती है",
      whenToTake: "कब लेनी है",
      expiryStatus: "एक्सपायरी स्थिति",
      safe: "सुरक्षित",
      expiringSoon: "जल्द एक्सपायर",
      expired: "एक्सपायर हो चुकी",
      unknownExpiry: "पत्ती जाँचें",
      daysLeft: "दिन बाकी",
      expiredAgo: "दिन पहले एक्सपायर",
      safetyNotes: "सरल सुरक्षा सुझाव",
      disclaimer:
        "यह केवल जानकारी के लिए है — हमेशा अपने डॉक्टर की सलाह का पालन करें।",
      saveCabinet: "फ़ैमिली कैबिनेट में सहेजें",
      savedCabinet: "कैबिनेट में सहेजी गई",
      findStores: "नज़दीकी खुली दुकान खोजें",
      scanAnother: "दूसरी दवा स्कैन करें",
    },
    pharmacies: {
      title: "नज़दीकी खुली दवा दुकानें",
      subtitle: "लाइव खुलने की स्थिति और समुदाय द्वारा जाँचा गया स्टॉक।",
      openOnly: "केवल अभी खुली",
      openNow: "अभी खुली है",
      closingSoon: "जल्द बंद होगी",
      closed: "बंद है",
      directions: "रास्ता देखें",
      whatsappCheck: "WhatsApp जाँच",
      markFound: "यहाँ उपलब्ध है",
      marked: "उपलब्धता दर्ज",
      verifiedCommunity: "उपलब्ध बताया गया",
      verifiedPharmacy: "दुकान द्वारा पक्का",
      noResults: "इस दूरी में कोई दुकान नहीं मिली। दूरी बढ़ाकर देखें।",
      backToScanner: "स्कैनर पर लौटें",
      usingFallback:
        "डेमो नज़दीकी दुकानें दिख रही हैं (लाइव डेटा के लिए GPS अनुमति दें)।",
    },
    cabinet: {
      title: "फ़ैमिली कैबिनेट",
      subtitle: "आपकी निजी दवा सूची — PostgreSQL Row-Level Security से सुरक्षित।",
      emptyTitle: "आपकी दवा अलमारी खाली है",
      emptyBody:
        "होम स्क्रीन से कोई दवा स्कैन करके यहाँ सहेजें ताकि डुप्लिकेट सॉल्ट अलर्ट काम करे।",
      goScan: "दवा स्कैन करें",
      doctorTitle: "24 घंटे का डॉक्टर लिंक बनाएँ",
      doctorBody:
        "डॉक्टर को दिखाने के लिए अपनी दवाइयों की एक सुरक्षित, रीड-ओनली सूची का 24 घंटे वाला लिंक बनाएँ।",
      generateLink: "24 घंटे का लिंक बनाएँ",
      copyLink: "लिंक कॉपी करें",
      copied: "कॉपी हो गया!",
      expiresIn24: "24 घंटे के लिए मान्य • रीड-ओनली • डॉक्टर को लॉगिन की ज़रूरत नहीं",
      deleteBtn: "हटाएँ",
      sortExpiry: "जल्द एक्सपायर",
      sortRecent: "हाल ही में जोड़ी",
      demoNotice:
        "डेमो मोड चालू है — डुप्लिकेट सॉल्ट अलर्ट तुरंत टेस्ट करने के लिए Crocin Advance पहले से जोड़ी गई है।",
    },
    emergency: {
      badge: "24-घंटे रीड-ओनली डॉक्टर दृश्य",
      title: "मरीज़ की सक्रिय दवा सूची",
      subtitle:
        "PillsRead इमरजेंसी शेयर द्वारा बनाया गया। खुराक की पुष्टि सीधे डॉक्टर/परिवार से करें।",
      expiredTitle: "शेयर लिंक समाप्त या अमान्य है",
      expiredBody:
        "निजता की सुरक्षा के लिए इमरजेंसी लिंक 24 घंटे बाद अपने आप बंद हो जाते हैं।",
      medCount: "सक्रिय दवाइयाँ",
      activeSalt: "मुख्य सॉल्ट",
      dosage: "खुराक और समय",
      expiry: "एक्सपायरी",
      printBtn: "प्रिंट करें",
    },
  },
};
