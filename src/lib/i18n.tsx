import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "en" | "hi";

export interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Brand & Navigation
    "app.name": "KaryaSetu",
    "app.tagline": "India's Verified Blue-Collar Services Marketplace",
    "nav.home": "Home",
    "nav.explore": "Find Workers",
    "nav.stores": "Cashback Stores",
    "nav.services": "Services",
    "nav.howItWorks": "How It Works",
    "nav.myBookings": "My Bookings",
    "nav.workerPortal": "Worker Desk",
    "nav.adminDesk": "Super Admin",
    "nav.login": "Login / Sign Up",
    "nav.logout": "Sign Out",
    "nav.joinAsWorker": "Join as Worker",
    "nav.customerMode": "Customer Mode",
    "nav.workerMode": "Worker Mode",
    "nav.adminMode": "Super Admin Mode",
    "city.select": "Select City",

    // Common Actions
    "btn.save": "Save Changes",
    "btn.cancel": "Cancel",
    "btn.confirm": "Confirm",
    "btn.accept": "Accept",
    "btn.reject": "Reject",
    "btn.viewDetails": "View Details",
    "btn.bookNow": "Book Worker",
    "btn.submit": "Submit",
    "btn.apply": "Apply Filters",
    "btn.clear": "Clear",
    "btn.downloadInvoice": "Download Invoice",
    "btn.withdraw": "Withdraw Funds",
    "btn.approve": "Approve",
    "btn.suspend": "Suspend",
    "btn.exportCsv": "Export CSV",

    // Statuses
    "status.requested": "Requested",
    "status.accepted": "Confirmed",
    "status.inProgress": "In Progress",
    "status.completed": "Completed",
    "status.cancelled": "Cancelled",
    "status.disputed": "Disputed",
    "status.pending": "Pending Review",
    "status.verified": "Verified",
    "status.rejected": "Rejected",
    "status.online": "Online",
    "status.offline": "Offline",

    // Public Landing Page
    "hero.title": "Book Verified & Skilled Technicians at Your Doorstep",
    "hero.subtitle": "Transparent pricing, background-verified professionals, and guaranteed quality for your home and workplace.",
    "hero.searchPlaceholder": "Search for electrician, plumber, carpenter, AC tech...",
    "hero.popularCategories": "Popular Services",
    "features.verifiedBadge": "100% Background Verified",
    "features.transparentRates": "Standard Transparent Pricing",
    "features.arrivalOtp": "Arrival OTP Protection",
    "features.instantSupport": "Dedicated Support & Warranty",
    "landing.categoriesTitle": "Explore Top Services",
    "landing.howItWorksTitle": "How KaryaSetu Works",
    "landing.verifiedWorkersTitle": "Top Rated & Verified Professionals",
    "landing.reviewsTitle": "What Our Customers Say",
    "landing.ctaTitle": "Are You a Skilled Professional?",
    "landing.ctaSubtitle": "Join thousands of verified electricians, plumbers, and technicians earning more with KaryaSetu.",
    "landing.ctaButton": "Register as a Worker Partner",

    // Customer Portal
    "customer.dashboard": "Customer Dashboard",
    "customer.activeBookings": "Active Bookings",
    "customer.pastBookings": "Booking History",
    "customer.addressBook": "Saved Addresses",
    "customer.supportDisputes": "Support & Disputes",
    "customer.otpNotice": "Share this 4-digit OTP with your technician upon arrival at your premises",
    "customer.addAddress": "Add New Address",
    "customer.defaultAddress": "Default Address",
    "customer.rateService": "Rate & Review Technician",
    "customer.raiseDispute": "Raise a Dispute",

    // Worker Portal
    "worker.dashboard": "Worker Operations Desk",
    "worker.profileCompleteness": "Profile Completeness",
    "worker.jobRequests": "Incoming Job Requests",
    "worker.activeTimeline": "Active Job Timeline",
    "worker.schedule": "Working Hours & Slots",
    "worker.kycCenter": "KYC Verification Center",
    "worker.wallet": "Earnings & Wallet",
    "worker.reviews": "Customer Ratings",
    "worker.markArrived": "Mark Arrived & Verify OTP",
    "worker.enterOtp": "Enter Customer 4-Digit Arrival OTP",
    "worker.startJob": "Start Work",
    "worker.completeJob": "Mark Job Completed",
    "worker.acceptUrgent": "Accept Emergency / Urgent Jobs",

    // Super Admin Panel
    "admin.dashboard": "Executive Control Center",
    "admin.gmv": "Gross Merchandise Value",
    "admin.revenue": "Platform Revenue (5%)",
    "admin.totalBookings": "Total Bookings",
    "admin.activeWorkers": "Active Workers",
    "admin.customers": "Registered Customers",
    "admin.kycQueue": "KYC Verification Desk",
    "admin.worker360": "Worker Management 360°",
    "admin.customer360": "Customer Directory",
    "admin.bookingsMaster": "Bookings & Orders Master",
    "admin.disputes": "Dispute Resolution Desk",
    "admin.serviceCatalog": "Service Catalog CRUD",
    "admin.finance": "Finance & Payouts",
    "admin.broadcast": "Broadcast Announcements",
    "admin.settings": "Platform Settings & Audit Logs",
    "admin.approveWorker": "Approve Worker Profile",
    "admin.rejectReason": "Select Rejection Reason",

    // Onboarding Wizard
    "onboarding.step1": "1. Basic & Trade Profile",
    "onboarding.step2": "2. KYC Documents",
    "onboarding.step3": "3. Rate Card & Offerings",
    "onboarding.step4": "4. Working Schedule",
    "onboarding.step5": "5. Agreement & Submit",
    "onboarding.uploadAadhaar": "Upload Aadhaar Card (Front/Back)",
    "onboarding.uploadPan": "Upload PAN Card",
    "onboarding.uploadCert": "Upload Skill / Trade Certificate",
    "onboarding.submitForReview": "Submit Application for Verification"
  },
  hi: {
    // Brand & Navigation
    "app.name": "कार्यसेतु",
    "app.tagline": "भारत का विश्वसनीय कुशल कारीगर और सेवा मंच",
    "nav.home": "होम",
    "nav.explore": "कारीगर खोजें",
    "nav.stores": "कैशबैक स्टोर्स",
    "nav.services": "सेवाएं",
    "nav.howItWorks": "यह कैसे काम करता है",
    "nav.myBookings": "मेरी बुकिंग",
    "nav.workerPortal": "कारीगर पोर्टल",
    "nav.adminDesk": "सुपर एडमिन",
    "nav.login": "लॉग इन / साइन अप",
    "nav.logout": "लॉग आउट",
    "nav.joinAsWorker": "कारीगर बनें",
    "nav.customerMode": "ग्राहक मोड",
    "nav.workerMode": "कारीगर मोड",
    "nav.adminMode": "एडमिन मोड",
    "city.select": "शहर चुनें",

    // Common Actions
    "btn.save": "परिवर्तन सहेजें",
    "btn.cancel": "रद्द करें",
    "btn.confirm": "पुष्टि करें",
    "btn.accept": "स्वीकार करें",
    "btn.reject": "अस्वीकार करें",
    "btn.viewDetails": "विवरण देखें",
    "btn.bookNow": "कारीगर बुक करें",
    "btn.submit": "जमा करें",
    "btn.apply": "फ़िल्टर लागू करें",
    "btn.clear": "हटाएं",
    "btn.downloadInvoice": "रसीद डाउनलोड करें",
    "btn.withdraw": "पैसे निकालें",
    "btn.approve": "स्वीकृत करें",
    "btn.suspend": "निलंबित करें",
    "btn.exportCsv": "CSV निर्यात करें",

    // Statuses
    "status.requested": "अनुरोध भेजा गया",
    "status.accepted": "स्वीकृत",
    "status.inProgress": "कार्य प्रगति पर",
    "status.completed": "पूर्ण हुआ",
    "status.cancelled": "रद्द हुआ",
    "status.disputed": "विवादित",
    "status.pending": "समीक्षा लंबित",
    "status.verified": "सत्यापित",
    "status.rejected": "अस्वीकृत",
    "status.online": "ऑनलाइन",
    "status.offline": "ऑफलाइन",

    // Public Landing Page
    "hero.title": "सत्यापित एवं कुशल कारीगर सीधे अपने द्वार पर पाएं",
    "hero.subtitle": "पारदर्शी दरें, पृष्ठभूमि सत्यापित पेशेवर, और आपके घर व कार्यस्थल के लिए गुणवत्ता की गारंटी।",
    "hero.searchPlaceholder": "इलेक्ट्रीशियन, प्लंबर, कारपेंटर, एसी मैकेनिक खोजें...",
    "hero.popularCategories": "प्रमुख सेवाएं",
    "features.verifiedBadge": "100% पृष्ठभूमि सत्यापित",
    "features.transparentRates": "मानक पारदर्शी दरें",
    "features.arrivalOtp": "आगमन ओटीपी सुरक्षा",
    "features.instantSupport": "समर्पित ग्राहक सहायता",
    "landing.categoriesTitle": "सभी सेवाएं देखें",
    "landing.howItWorksTitle": "कार्यसेतु कैसे काम करता है",
    "landing.verifiedWorkersTitle": "शीर्ष रेटेड व सत्यापित कारीगर",
    "landing.reviewsTitle": "ग्राहकों के अनुभव",
    "landing.ctaTitle": "क्या आप एक कुशल कारीगर हैं?",
    "landing.ctaSubtitle": "कार्यसेतु से जुड़कर अपनी कमाई बढ़ाएं और हजारों ग्राहकों तक पहुंचें।",
    "landing.ctaButton": "कारीगर पार्टनर के रूप में जुड़ें",

    // Customer Portal
    "customer.dashboard": "ग्राहक डैशबोर्ड",
    "customer.activeBookings": "सक्रिय बुकिंग",
    "customer.pastBookings": "पिछली बुकिंग",
    "customer.addressBook": "सहेजे गए पते",
    "customer.supportDisputes": "सहायता एवं विवाद",
    "customer.otpNotice": "कारीगर के आगमन पर यह 4-अंकीय ओटीपी साझा करें",
    "customer.addAddress": "नया पता जोड़ें",
    "customer.defaultAddress": "प्राथमिक पता",
    "customer.rateService": "कारीगर का मूल्यांकन करें",
    "customer.raiseDispute": "शिकायत दर्ज करें",

    // Worker Portal
    "worker.dashboard": "कारीगर कार्यक्षेत्र",
    "worker.profileCompleteness": "प्रोफ़ाइल पूर्णता",
    "worker.jobRequests": "नए कार्य अनुरोध",
    "worker.activeTimeline": "सक्रिय कार्य समयरेखा",
    "worker.schedule": "समय एवं स्लॉट कैलेंडर",
    "worker.kycCenter": "केवाईसी सत्यापन केंद्र",
    "worker.wallet": "कमाई और वॉलेट",
    "worker.reviews": "ग्राहक रेटिंग्स",
    "worker.markArrived": "पहुंचे व ओटीपी दर्ज करें",
    "worker.enterOtp": "ग्राहक का 4-अंकीय आगमन ओटीपी दर्ज करें",
    "worker.startJob": "कार्य शुरू करें",
    "worker.completeJob": "कार्य पूर्ण चिह्नित करें",
    "worker.acceptUrgent": "आपातकालीन कार्य स्वीकार करें",

    // Super Admin Panel
    "admin.dashboard": "कार्यकारी नियंत्रण कक्ष",
    "admin.gmv": "कुल व्यापार मूल्य (GMV)",
    "admin.revenue": "प्लेटफ़ॉर्म आय (5%)",
    "admin.totalBookings": "कुल बुकिंग्स",
    "admin.activeWorkers": "सक्रिय कारीगर",
    "admin.customers": "पंजीकृत ग्राहक",
    "admin.kycQueue": "केवाईसी सत्यापन डेस्क",
    "admin.worker360": "कारीगर प्रबंधन 360°",
    "admin.customer360": "ग्राहक निर्देशिका",
    "admin.bookingsMaster": "बुकिंग मास्टर",
    "admin.disputes": "विवाद निवारण डेस्क",
    "admin.serviceCatalog": "सेवा कैटलॉग प्रबंधन",
    "admin.finance": "वित्तीय संचालन व भुगतान",
    "admin.broadcast": "सार्वजनिक घोषणाएं",
    "admin.settings": "सिस्टम सेटिंग्स व ऑडिट लॉग्स",
    "admin.approveWorker": "कारीगर प्रोफ़ाइल स्वीकृत करें",
    "admin.rejectReason": "अस्वीकृति का कारण चुनें",

    // Onboarding Wizard
    "onboarding.step1": "1. मूल एवं व्यापारिक विवरण",
    "onboarding.step2": "2. केवाईसी दस्तावेज़",
    "onboarding.step3": "3. दर सूची एवं सेवाएं",
    "onboarding.step4": "4. कार्य समय एवं स्लॉट",
    "onboarding.step5": "5. अनुबंध एवं सबमिट",
    "onboarding.uploadAadhaar": "आधार कार्ड अपलोड करें (आगे/पीछे)",
    "onboarding.uploadPan": "पैन कार्ड अपलोड करें",
    "onboarding.uploadCert": "कौशल / व्यापार प्रमाणपत्र अपलोड करें",
    "onboarding.submitForReview": "सत्यापन हेतु आवेदन सबमिट करें"
  }
};

const I18nContext = createContext<I18nContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key: string, fallback?: string) => fallback || key,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("karyasetu_lang") as Language;
      if (stored === "en" || stored === "hi") return stored;
    }
    return "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("karyasetu_lang", lang);
    }
  };

  const t = (key: string, fallback?: string): string => {
    const langDict = translations[language] || translations.en;
    if (langDict && langDict[key]) {
      return langDict[key];
    }
    const defaultDict = translations.en;
    if (defaultDict && defaultDict[key]) {
      return defaultDict[key];
    }
    return fallback || key;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  return useContext(I18nContext);
}
