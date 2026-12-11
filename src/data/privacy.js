/**
 * Privacy policy content (single source of truth for /privacy).
 * Written for a Spain-based individual/sole-trader site under GDPR and
 * LSSI-CE. Update the controller details if the business entity changes.
 */

export const siteMeta = {
  siteName: "joshuadolor.com",
  siteUrl: "https://joshuadolor.com",
  email: "dev.joshuadolor@gmail.com",
  phone: "+34 673 452 825",
  phoneHref: "tel:+34673452825",
  controllerName: "Joshua Dolor",
  controllerBusiness: "DLR Web Solutions LLC",
  country: "Spain",
  region: "Comunidad Valenciana",
  updated: "10 December 2026",
  analyticsProvider: "Google Ireland Limited",
  analyticsProduct: "Google Analytics 4",
};

export const privacySections = [
  {
    id: "controller",
    title: "Who is responsible for your data",
    body: [
      `The data controller for ${siteMeta.siteName} is ${siteMeta.controllerName}, operating as ${siteMeta.controllerBusiness}, based in the ${siteMeta.region}, ${siteMeta.country}.`,
      `You can reach the controller at ${siteMeta.email} or ${siteMeta.phone} for any question about this policy or to exercise your rights.`,
    ],
  },
  {
    id: "what-we-collect",
    title: "What data we collect",
    body: [
      "This is a personal portfolio. It does not offer accounts, payments, or forms that store personal data on a server.",
      "If you contact me by email or phone, I receive the details you choose to share (for example your name, email address, and message) so I can reply. That correspondence is used only to answer you.",
      "If you opt in to analytics, aggregate usage data is collected as described below. If you do not opt in, no analytics identifiers are created.",
    ],
  },
  {
    id: "analytics",
    title: "Analytics and cookies",
    body: [
      `Analytics is provided by ${siteMeta.analyticsProvider} (${siteMeta.analyticsProduct}). It is loaded only after you press “Accept analytics”. On first visit, and if you choose “Reject analytics”, no Google Analytics script runs and no _ga or _ga_* cookies are set.`,
      "When you consent, Google Analytics 4 sets first-party cookies such as _ga and _ga_KCXQJK4SB5 to distinguish visitors and sessions, and processes data such as pages viewed, approximate location (derived from IP), device and browser type, and referral source. IP anonymisation is enabled and Google signals and ad personalisation are disabled.",
      "Your choice is stored in your browser's localStorage under the key jd-cookie-consent. This storage is strictly necessary to remember your decision and is not shared with anyone.",
      "You can change or withdraw your choice at any time using the Cookie settings link in the footer, or below. Withdrawing removes the Google Analytics cookies on this site.",
    ],
  },
  {
    id: "legal-basis",
    title: "Legal basis",
    body: [
      "Analytics cookies are used only with your consent (Article 6(1)(a) GDPR and Article 22.2 LSSI-CE). Consent is optional and can be withdrawn at any time without affecting your access to the site.",
      "Responding to an email or phone enquiry is based on your request and, where relevant, the legitimate interest in answering prospective clients and employers (Article 6(1)(b) and 6(1)(f) GDPR).",
    ],
  },
  {
    id: "retention",
    title: "How long data is kept",
    body: [
      "Google Analytics 4 property data is retained for 14 months, after which it is deleted or aggregated automatically.",
      "Email and phone correspondence is kept only as long as needed to handle your enquiry and any follow-up, then deleted unless a legal obligation requires longer storage.",
    ],
  },
  {
    id: "processors",
    title: "Service providers and transfers",
    body: [
      `Google Ireland Limited processes analytics data on my behalf under Google's data processing terms. Data may be transferred outside the European Economic Area under the European Commission's Standard Contractual Clauses and the EU-US Data Privacy Framework where applicable.`,
      "The site is hosted on servers within the European Union. No data is sold or shared for advertising.",
    ],
  },
  {
    id: "rights",
    title: "Your rights",
    body: [
      "Under GDPR you have the right to access, rectify, erase, restrict, or object to the processing of your personal data, and the right to data portability. Where processing relies on consent, you can withdraw it at any time.",
      `To exercise any right, email ${siteMeta.email}. You also have the right to lodge a complaint with the Spanish supervisory authority, the Agencia Española de Protección de Datos (AEPD), at aepd.es.`,
    ],
  },
];
