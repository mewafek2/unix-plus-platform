export const platform = { name: "UNIX PLUS", defaultLanguage: "ar", languages: ["ar", "en"] } as const;

// Presentation defaults only. Server authorization must independently enforce access.
export const featureFlags = {
  community: false,
  officeHours: false,
  aiSupport: false,
  whatsappNotifications: false,
  webPush: false,
  aiAssessment: false,
  aiSales: false,
} as const;

export const direction = (language: "ar" | "en") => language === "ar" ? "rtl" : "ltr";
