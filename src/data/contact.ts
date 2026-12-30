/** Contact-section copy from the supplied Figma reference. */
export const contactContent = {
  eyebrow: "Contact us",
  heading: ["LET’S BUILD", "WHAT’S NEXT."],
  introduction:
    "A new website, a better experience, or your next big idea. Tell us what you have in mind — we’ll take it from there.",
  steps: [
    { number: "01", title: "Share your idea", description: "Tell us what you’re working on." },
    { number: "02", title: "Shape the direction", description: "Align the goals, the scope, and the next steps." },
    { number: "03", title: "Bring it to life", description: "Move from a clear plan to a thoughtful build." },
  ],
  formTitle: "Tell us about your project",
  formIntroduction: "A few details are enough to get started.",
  closing: "Let’s turn a good conversation into a great project.",
} as const;

/** Visitors can select more than one service. No backend credentials belong here. */
export const contactServices = [
  { id: "website", label: "Website / Web app" },
  { id: "mobile", label: "Mobile app" },
  { id: "design", label: "UI/UX design" },
  { id: "other", label: "Something else" },
] as const;

export type ContactServiceId = (typeof contactServices)[number]["id"];
