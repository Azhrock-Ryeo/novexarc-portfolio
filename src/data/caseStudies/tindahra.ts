import type { CaseStudy } from "./types";

const img = (name: string) => `images/work/tindahra/${name}.webp`;

/**
 * Written from the Tindahra repository's own documents (its docs/ folder and
 * commit history, December 2026). The screenshots are of the storefront only;
 * the staff screens need a sign-in and have no pictures here yet.
 * Tindahra is a learning project: its orders, payments and deliveries are simulated.
 */
export const tindahra: CaseStudy = {
  slug: "tindahra",
  accent: { primary: "#D9A072", secondary: "#E8D9BE", tertiary: "#9DB58A" },

  hero: {
    kicker: "CASE STUDY: 04",
    name: "TINDAHRA",
    subtitle: "Furniture Storefront & Store Management",
    tagline: "Your home. Your own way.",
    lead: "A furniture store with the workspace that runs it: one system for the shopper, the website team, and the business.",
    description: "A full-stack furniture commerce platform with a calm editorial storefront, shopper accounts and orders, and a staff area split into a website workspace and a business workspace. A learning project: orders, payments, and deliveries are simulated.",
    status: "LEARNING PROJECT · SIMULATED ORDERS & PAYMENTS",
    image: img("home"),
    imageAlt: "Tindahra furniture storefront homepage: a living room with a cream sofa under the heading Your home. Your own way.",
  },

  metaCards: [
    { label: "Platform Stack", value: "Next.js + PostgreSQL", lines: ["React, TypeScript, Drizzle"] },
    { label: "Access Tiers", value: "Customer, Admin, Owner", lines: ["Twenty staff permissions"] },
    { label: "Staff Area", value: "Two Workspaces", lines: ["Website and Business"] },
    { label: "Checkout", value: "Simulated", lines: ["No real payment details"] },
  ],

  techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Drizzle ORM", "Better Auth", "Cloudflare R2", "Resend", "Vercel"],

  problem: {
    title: "A Real Shop Is More Than a Product Page",
    body: "Tindahra began as a practice project with one question: how does a real furniture shop work, from the product list to the order history? Answering it means building both sides: the pages a shopper sees, and the tools the people behind the store use every day.",
    painPoints: [
      "A storefront alone does not show how stock, orders, and prices stay correct.",
      "Staff need to change the website without asking a developer.",
      "Different staff need different access, and the owner needs to control it.",
      "Each store needs its own name, colours, and policies without a code change.",
    ],
    goalsIntro: "Build one system where the shopper's experience and the store's daily work share the same data and the same rules.",
    goals: [
      { title: "Calm Editorial Storefront", body: "Rooms, categories, ideas, and products presented with large photography and plain language." },
      { title: "Complete Order Journey", body: "Bag, checkout, order numbers, tracking, cancellation, and returns, all simulated end to end." },
      { title: "Staff Workspaces", body: "One workspace for the website and one for the business, each showing only what a person may open." },
      { title: "One Store per Client", body: "Name, logo, brand colour, contact details, and policies are settings the owner changes on screen." },
    ],
  },

  architecture: {
    title: "One Application, Clear Layers",
    lead: "A modular monolith: the storefront, the staff area, the rules, and the database code live in one Next.js application, in separate folders with separate jobs. The hosted site runs the storefront and shopping stages; the staff workspaces are built and tested on a local demo copy and not yet released.",
    tiers: [
      { num: "01", title: "Storefront & Staff Pages", body: "Server-rendered pages for shoppers and for staff, sharing the same storefront components.", stack: ["Storefront: shop, rooms, ideas, account", "/admin-cms: website workspace", "/admin-erp: business workspace"], hosted: "Vercel · Singapore" },
      { num: "02", title: "Rules & Services", body: "Route handlers check who is asking, apply the store's rules, and call the services.", stack: ["Better Auth sessions", "Permissions read on every staff request", "Pricing, stock, and order rules", "Email through Resend"], hosted: "Vercel functions" },
      { num: "03", title: "Data & Media", body: "PostgreSQL holds the catalog, carts, orders, stock, and audit history; pictures live in object storage.", stack: ["PostgreSQL on Neon", "Drizzle ORM", "Cloudflare R2 pictures", "Separate dev and production databases"], hosted: "Neon · Singapore" },
    ],
    pipeline: ["Session Check", "Permission Check", "Stock & Price Recheck", "Order Written Once"],
    realtime: {
      title: "A Visual Editor on the Real Page",
      body: "Staff edit the storefront by looking at it: the real page sits in a frame in the middle of the screen, they click an editable heading, banner, or menu link and type, and nothing reaches shoppers until they publish with a written reason.",
      events: [
        "editor -> preview: the unpublished draft and the selected item",
        "preview -> editor: what was clicked on the page",
      ],
      footnote: "The live site and the editor draw the same components, so the two cannot drift apart.",
    },
  },

  dataModel: {
    title: "Rules the Database Enforces Itself",
    lead: "The important rules are not only in the code. The database refuses anything that would break them, whichever screen or script asks.",
    domains: [
      { num: "01", title: "Money & Orders", body: "Totals are checked where they are stored, so an order can never save with numbers that do not add up.", facts: ["Money is stored as whole centavos, never a decimal", "Order total must equal subtotal + shipping + tax − discount", "One order per cart, and one per retry key", "Order numbers such as TN-20261209-A1B2C3"], rule: "A retried checkout never creates a second order." },
      { num: "02", title: "Stock & History", body: "Stock cannot go below zero, and the records of what happened cannot be rewritten.", facts: ["Stock below zero is refused", "1 to 20 units per bag line", "Audit log, stock movements, and order status history are append-only", "Products and orders are never removed by a cascade"], rule: "History can be added to, never edited or deleted." },
    ],
  },

  modules: {
    title: "Storefront & Staff Feature Suite",
    lead: "What shoppers see, followed by what the people behind the store use.",
    items: [
      { num: "1.1", title: "Homepage", body: "A slide carousel, shop-by-category rail, editorial gallery, everyday favourites, and a rooms index. Staff can edit the banners, the main heading and introduction, and the gallery.", tag: "ROUTE: /", image: img("home") },
      { num: "1.2", title: "Product Listing & Filters", body: "Filter by category, room, price, colour, material, and stock, and sort four ways. A filtered list lives in the address, so it can be bookmarked and shared.", tag: "ROUTE: /products", image: img("products") },
      { num: "1.3", title: "Product Page", body: "Large photo, price, stock line, colour choices, sizes, materials, and care, with tools that draw the piece to scale beside a person and inside a room.", tag: "ROUTE: /products/[name]", image: img("product") },
      { num: "1.4", title: "Rooms", body: "Each room has its own photo, description, and product count, and opens the same filterable listing limited to that room.", tag: "ROUTE: /rooms", image: img("rooms") },
      { num: "1.5", title: "Room Pages", body: "A hero for the room, then the pieces that belong in it.", tag: "ROUTE: /rooms/bedroom", image: img("room-bedroom") },
      { num: "1.6", title: "Planning & Ideas", body: "Editorial guides for small spaces, storage, lighting, and the bedroom.", tag: "ROUTE: /ideas", image: img("ideas") },
      { num: "1.7", title: "Offers", body: "An honest offers page: no invented sale prices or countdowns, and a pointer to the budget filter instead.", tag: "ROUTE: /offers", image: img("offers") },
      { num: "1.8", title: "Bag & Demo Checkout", body: "Guests can fill a bag and keep it after signing in. Checkout rechecks stock and prices, then places a clearly labelled demo order.", tag: "ROUTE: /cart", image: img("bag") },
      { num: "2.1", title: "Visual Storefront Editor", body: "Click a banner, heading, menu link, gallery picture, or guide text on the real page to change it. Desktop, tablet, and phone previews, undo and redo, and a publish step that records the reason.", tag: "WORKSPACE: WEBSITE" },
      { num: "2.2", title: "Catalog, Media & Promotions", body: "Products move from draft to published to archived, with a list of what is still missing. Categories, rooms, pictures, vouchers, and review moderation sit beside them.", tag: "WORKSPACE: WEBSITE" },
      { num: "2.3", title: "Orders & Stock", body: "Staff move an order only to its next allowed status, with a recorded reason. Stock is kept per location, with transfers, suppliers, and purchase orders.", tag: "WORKSPACE: BUSINESS" },
      { num: "2.4", title: "Business Dashboard & Reports", body: "Thirty-day sales, order journey, best sellers, and stock to review, plus reports for finance, sales trend, customer groups, and returns. The dashboard and the finance report are labelled as simulated figures.", tag: "WORKSPACE: BUSINESS" },
    ],
  },

  security: {
    title: "Access Control & Safeguards",
    lead: "Protection is applied on the server and in the database, not only in what the screen shows.",
    items: [
      { label: "Three Tiers, Twenty Permissions", body: "Customer, Admin, and Owner. A staff role can only narrow what an Admin may do, never widen it" },
      { label: "Checked on Every Request", body: "Staff permissions are read each time, so a change applies at once; suspended accounts are signed out everywhere" },
      { label: "Sign-up & Sign-in Protection", body: "Bot check on sign-up and password reset, email confirmation before ordering, and a sign-in attempt limit" },
      { label: "No Real Payment Details", body: "Checkout never asks for a card or bank details; payments and deliveries are simulated" },
    ],
  },

  process: {
    eyebrow: "Roadmap",
    title: "Built in Stages",
    lead: "Built stage by stage, each with its own automated tests and a written record. Manual testing of the later stages was kept for a final test stage. Development started on December 5, 2026.",
    items: [
      { name: "Stage 0: Proof", desc: "Proved the chosen tools work together on the real host before any feature was built." },
      { name: "Stage 1: Design & Layouts", desc: "Design system and storefront pages on placeholder products, with an accessibility pass." },
      { name: "Stage 2: Database & Accounts", desc: "The core tables, sign-up, sign-in, email confirmation, password reset, roles, and permissions." },
      { name: "Stage 3: Catalog & Media", desc: "A database-backed catalog, product pictures in object storage, and the editorial redesign." },
      { name: "Stage 4: Shopping", desc: "Bag, favourites, addresses, simulated checkout, order processing, and order tracking." },
      { name: "Stages 5 to 10: Staff & Business", desc: "Staff administration, support and returns, stock and purchasing, store settings, the visual editor, and the business dashboard." },
      { name: "Stage 11: Testing (in progress)", desc: "Every page visited as guest, customer, and owner on desktop and phone widths on a demo copy, with the issues found fixed. Manual testing continues." },
    ],
  },

  postMortem: {
    eyebrow: "Lessons",
    title: "Problems Found & Fixed",
    lead: "Real issues from the project's own records, and what was done about each.",
    incidents: [
      {
        num: "01", title: "The Server Was on the Wrong Continent",
        symptom: "A simple database check took about 4,100 ms on the first deployment.",
        cause: "The application ran in Washington, D.C. while the database is in Singapore, so every query crossed the world.",
        fix: "Moved the application's functions to Singapore, next to the database.",
        resolved: "Resolved: the same check took 86 ms",
      },
      {
        num: "02", title: "Empty Lists After the Staff Area Was Split",
        symptom: "The item lists on the Transfers and Suppliers screens showed nothing.",
        cause: "They had been empty since the staff area was divided into two workspaces, and went unnoticed until full testing.",
        fix: "Items are now chosen by name or SKU.",
        resolved: "Resolved in Stage 11 testing",
      },
      {
        num: "03", title: "Checkout Offered a Choice That Did Not Exist",
        symptom: "Checkout offered store collection even when no store offered it.",
        cause: "The option was shown without checking the store's settings.",
        fix: "Collection now appears only when a store actually offers it.",
        resolved: "Resolved in Stage 11 testing",
      },
    ],
  },

  outcome: {
    tag: "PROJECT OUTCOME",
    title: "A Working Store, Front to Back",
    body: "Tindahra covers the whole life of a furniture order, from browsing a room to a staff member marking it delivered, with the rules that keep stock and money correct enforced in the database. It remains a learning project: orders and payments are simulated. The version described here was tested on a local demo copy with fictional data; the release of the staff workspaces to the live site, and testing on Safari, Firefox, real phones, and screen readers, are still to come.",
    checks: ["351 Automated Tests Passing", "388 Page Addresses Checked", "Automated Accessibility Scan: No Open Finding"],
    statLabel: "LATEST TEST PASS",
    statValue: "Stage 11",
    statSub: "DECEMBER 2026 · DEMO DATA · TESTING CONTINUES",
  },
};
