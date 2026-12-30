/**
 * Words for the Creation and Architecture pages. Layout lives in the page
 * components; change text here.
 *
 * NEEDS YOUR REVIEW before launch:
 *  - hero descriptions and small labels were read from a small Figma
 *    screenshot and may not match your wording exactly;
 *  - the Q&A answers are written from what the site already says. Answers
 *    marked CONFIRM make a promise on your behalf (pricing, timelines,
 *    support, what you take on). Edit or delete any that are not true.
 *
 * To add a question: add { q: "...", a: ["paragraph", "paragraph"] } to `items`.
 */
export type PageCopy = {
  hero: {
    index: string;
    trail: string;
    title: string;
    tagline: string[];
    description: string;
    action: string;
    listLabel: string;
    /** `name` is the picture in public/images/pages/ and its video loop in public/videos/pages/<name>.mp4. */
    image: { name: string; widths: number[]; width: number; height: number };
  };
  /** The Q&A block. Each question opens on click to show its answer. */
  question: { eyebrow: string; heading: string; intro: string; items: { q: string; a: string[] }[] };
  cta: { eyebrow: string; heading: string[]; label: string; note: string };
};

export const creationPage: PageCopy = {
  hero: {
    index: "01 / SOFTWARE & PRODUCTS",
    trail: "NOVEXARC / CREATION",
    title: "CREATION",
    tagline: ["Beyond concepts.", "Into reality."],
    description: "A collection of digital experiences engineered, developed, and brought to life.",
    action: "Explore the creations",
    listLabel: "Selected creations",
    image: { name: "creation-earthrise", widths: [900, 1672], width: 1672, height: 941 },
  },
  question: {
    eyebrow: "Questions & answers",
    heading: "Asked about Creation.",
    intro: "Select a question to open its answer.",
    items: [
      { q: "Why is this page called Creation?", a: [
        "Creation is where ideas become working products.",
        "This page gathers the software we have engineered, developed, and brought to life: the systems behind real day-to-day operations, from the first concept to a product people can use.",
      ] },
      { q: "What is the difference between Creation and Architecture?", a: [
        "Creation is software we built: working systems with code, data, and logic behind them.",
        "Architecture is interface design: how a product looks, flows, and feels before it is built. Many projects need both, and we do both.",
      ] },
      { q: "What kind of products do you build?", a: [
        "Web products and the systems behind them: point-of-sale and inventory systems, e-commerce and ordering platforms, dashboards, customer portals, and admin tools.",
        "The projects on this page cover furniture retail, retail operations, stock control, and online ordering.",
      ] },
      { q: "What will I find inside a case study?", a: [
        "The problem the product solves, how the system is structured, how its data is organised, every main module with its real screen, the security measures, how the work was planned, what went wrong along the way and how it was fixed, and the outcome.",
      ] },
      { q: "Are the screens real, or are they mockups?", a: [
        "The screens in the Creation case studies are screenshots of the working software. Design-only work is kept separately on the Architecture page and is labelled as a design.",
      ] },
      { q: "What technologies do you work with?", a: [
        "On the interface: React, Next.js, Vue.js, Svelte, TypeScript, and Flutter. Behind it: Node.js, Python, Java, PHP, Laravel, and Go, with PostgreSQL, MySQL, or MongoDB for data.",
        "We choose the stack that suits the product, not the other way around. Each case study lists exactly what that project used.",
      ] },
      { q: "Why do your case studies include what went wrong?", a: [
        "Because every real project runs into problems, and how they are found and fixed says more about a team than a list of features. Each case study documents the symptom, the cause, and the permanent fix.",
      ] },
      { q: "How do you keep a system secure?", a: [
        "Security is planned from the start, not added at the end: sign-in with expiring tokens, hashed passwords, role-based permissions on every action, validation of everything a user submits, rate limiting, and an audit trail of who changed what.",
      ] },
      { q: "Do you design the product too, or only build it?", a: [
        "Both. Interface design is its own discipline here, shown on the Architecture page. A product can come to us as an idea, as a finished design to build, or anywhere in between.",
      ] },
      // CONFIRM: the next five answers describe how you work with clients.
      { q: "I only have an idea. Is that enough to start?", a: [
        "Yes. Tell us what you want to solve and who it is for. We turn that into a clear scope, a structure, and a plan before any code is written.",
      ] },
      { q: "How long does a project take?", a: [
        "It depends on the scope. A focused product is planned in short sprints with something working at the end of each one. After a first conversation we can give you a timeline for your project specifically.",
      ] },
      { q: "How much does a project cost?", a: [
        "It depends on what is being built. We give a quote after understanding the scope, so you know the cost before work begins.",
      ] },
      { q: "Can you improve or rebuild a system I already have?", a: [
        "Yes. Tell us what you have and where it falls short, and we will recommend whether to improve it or rebuild it.",
      ] },
      { q: "What happens after the product launches?", a: [
        "We hand over a product that is documented and deployed, and we can keep maintaining and extending it with you.",
      ] },
      { q: "How do I start a project with NOVEXARC?", a: [
        "Send a short message describing your idea, your goals, and your timeline using the contact details below. We reply to arrange a first conversation.",
      ] },
    ],
  },
  cta: {
    eyebrow: "Next / Your idea",
    heading: ["Let’s create", "what comes next."],
    label: "Start a conversation",
    note: "Thoughtful experiences start with a conversation.",
  },
};

export const architecturePage: PageCopy = {
  hero: {
    index: "02 / UI & UX DESIGN",
    trail: "NOVEXARC / ARCHITECTURE",
    title: "ARCHITECTURE",
    tagline: ["The art behind", "the interface."],
    description: "Before anything is built comes the experience: the interfaces, flows, and visual direction that shape it.",
    action: "Explore the designs",
    listLabel: "Selected architecture",
    image: { name: "architecture-nebula", widths: [900, 1586], width: 1586, height: 992 },
  },
  question: {
    eyebrow: "Questions & answers",
    heading: "Asked about Architecture.",
    intro: "Select a question to open its answer.",
    items: [
      { q: "Why is this page called Architecture?", a: [
        "Architecture is our name for interface design.",
        "Before a product is built, someone has to shape how it looks, how it flows, and how it feels to use. This page is our UI and UX portfolio: the layouts, journeys, and visual direction behind the interface. It is not about code architecture or buildings.",
      ] },
      { q: "What is the difference between Architecture and Creation?", a: [
        "Architecture is design: screens, flows, and visual direction. Creation is software: products that were engineered and run.",
        "A design here may never have been built. A product in Creation always was.",
      ] },
      { q: "Are these live websites?", a: [
        "No. The work on this page is interface design, presented as mockups for desktop and mobile. It shows how a product would look and work, not a store you can buy from.",
      ] },
      { q: "What is a design study?", a: [
        "A closer look at one design: the typefaces and why they were paired, the colour palette with its exact values, how the pages are laid out, and every screen of the journey from first visit to order tracking.",
      ] },
      { q: "Why is each design shown on its own colours?", a: [
        "A design should be judged in its own world, not ours. Each one sits on the colours of the website it belongs to, so you see it the way its visitors would.",
      ] },
      { q: "What tools do you design with?", a: [
        "Mainly Figma and Photoshop. The tool matters less than the thinking: structure and flow first, visual polish after.",
      ] },
      { q: "Do you design for both phone and desktop?", a: [
        "Yes. Every design is planned for both from the start. The phone version is its own layout, not a shrunken desktop page.",
      ] },
      { q: "How do you choose typography and colour?", a: [
        "From the brand's character and the people it speaks to. Typefaces set the voice, colour sets the mood, and both are kept to a small, deliberate set so the content stays in front.",
      ] },
      { q: "What does UI and UX mean here?", a: [
        "UI is what you see: layout, type, colour, and components. UX is what you go through: how easily you find, choose, and finish what you came for. We design both together.",
      ] },
      { q: "Can you build the designs you make?", a: [
        "Yes. Design and engineering are done by the same team, so what is designed is what gets built. Built products are on the Creation page.",
      ] },
      // CONFIRM: the next three answers describe what you take on.
      { q: "Can I hire you for design only?", a: [
        "Yes. We can deliver the design on its own, ready for your developers to build.",
      ] },
      { q: "Can you redesign a website or app I already have?", a: [
        "Yes. We start from what works and what does not in the current version, then redesign around the people who use it.",
      ] },
      { q: "What do I receive at the end of a design project?", a: [
        "The finished screens for desktop and mobile, with the typography, colours, and components documented so the design can be built consistently.",
      ] },
      { q: "How do I start a design project?", a: [
        "Send a short message about your brand, your audience, and what you need designed using the contact details below. We reply to arrange a first conversation.",
      ] },
    ],
  },
  cta: {
    eyebrow: "Next / Your idea",
    heading: ["Let’s shape", "what comes next."],
    label: "Start a conversation",
    note: "Thoughtful experiences start with a conversation.",
  },
};

export const orbitPage: PageCopy = {
  hero: {
    index: "03 / MOBILE APPS",
    trail: "NOVEXARC / ORBIT",
    title: "ORBIT",
    tagline: ["Always moving.", "Always with you."],
    description: "Mobile apps we design and build, made for the device that never leaves your side.",
    action: "Explore the apps",
    listLabel: "Apps in orbit",
    image: { name: "orbit-phones", widths: [900, 1664], width: 1664, height: 908 },
  },
  question: {
    eyebrow: "Questions & answers",
    heading: "Asked about Orbit.",
    intro: "Select a question to open its answer.",
    items: [
      { q: "Why is this page called Orbit?", a: [
        "A phone circles your day the way a satellite circles a planet: always moving, never far away.",
        "This page gathers the mobile apps we design and build for it.",
      ] },
      { q: "What is the difference between Orbit and Creation?", a: [
        "Orbit is for mobile apps you install on a phone or tablet. Creation is for websites and web-based systems you open in a browser.",
      ] },
      { q: "Are the screens real?", a: [
        "Yes. The phone frames are drawn by this site, but the screens inside them are taken from the apps themselves.",
      ] },
      { q: "What do you build mobile apps with?", a: [
        "Native Android in Kotlin and Jetpack Compose, or a shared codebase when one app needs to run on more than one platform. We choose what suits the product.",
      ] },
      // CONFIRM: the next four answers describe what you take on.
      { q: "Do you build for both Android and iPhone?", a: [
        "The apps shown here are for Android. If you need iPhone as well, tell us at the start, because it affects how the app should be built.",
      ] },
      { q: "Can you turn my website into an app?", a: [
        "Often, yes. We first look at what people would do in the app that the website cannot already do well, then recommend whether an app is worth building.",
      ] },
      { q: "Can you help publish and update the app?", a: [
        "Yes. We can prepare the release and set up a way for new versions to reach the people using it.",
      ] },
      { q: "How do I start a mobile app project?", a: [
        "Send a short message describing your idea, who it is for, and the phones it needs to run on. We reply to arrange a first conversation.",
      ] },
    ],
  },
  cta: {
    eyebrow: "Next / Your idea",
    heading: ["Let’s launch", "what comes next."],
    label: "Start a conversation",
    note: "Thoughtful experiences start with a conversation.",
  },
};
