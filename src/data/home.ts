/**
 * Homepage wording that is not part of the company text (company.ts), the
 * services (services.ts), the technology cards (capabilities.ts) or the
 * contact section (contact.ts). Layout lives in the section components.
 *
 * Like the other wording, it can be changed in the content manager
 * (/azhrock-cms, "Site text"); what is written here is the starting point and
 * the fallback.
 */
export const home = {
  introduction: {
    // The large heading is three lines. In the first, one word carries the Earth colour.
    heading: { before: "BUILT ON", highlight: "EARTH", after: ".", second: "DESIGNED TO", third: "STAND OUT." },
    /** The same heading as a sentence, for screen readers. */
    spoken: "Built on Earth. Designed to stand out.",
    description: "We craft custom websites and digital experiences that bring ambitious ideas to life.",
  },
  services: { heading: "OUR SERVICES" },
  build: {
    heading: "HOW WE",
    highlightedWord: "BUILD",
    introduction: "You do not need to choose the technology. We choose the tools that fit the product, then explain the trade-offs in plain language.",
  },
  portfolio: {
    creation: { eyebrow: "SELECTED WORK / SOFTWARE & PRODUCTS", heading: "CREATION", link: "Explore Creation" },
    architecture: {
      eyebrow: "SELECTED WORK / UI & UX DESIGN", heading: "ARCHITECTURE", subtitle: "The art behind the interface.",
      link: "Explore Architecture", cardEyebrow: "ARCHITECTURE / INTERFACE EXPLORATION",
    },
    orbit: { eyebrow: "SELECTED WORK / MOBILE APPS", heading: "ORBIT", subtitle: "Always moving. Always with you.", link: "Explore Orbit" },
  },
};
