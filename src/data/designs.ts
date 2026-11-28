// Architecture is the UI/UX portfolio, not the website's code architecture.
// Copy describes the supplied desktop/mobile exports, not a deployed store.
//
// To add a design: add an entry here and its images in homePortfolioMedia.ts
// (architecturePreviews, keyed by slug). On the Architecture page, rows
// alternate sides automatically and each row takes its colours from `theme`,
// so a design is always shown on its own website's colours.
export type Design = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  disciplines: string[];
  /** Colours of the design's own website: panel background, text, and quieter text. */
  theme: { surface: string; ink: string; soft: string };
  /** The design study at /architecture/<slug>. Leave out and the row has no "Explore the design" link. */
  study?: DesignStudy;
};

/** Image paths are relative to public/. */
export type DesignStudy = {
  facts: { label: string; value: string }[];
  overview: string[];
  typography: {
    lead: string;
    /** `face` is the typeface name. `sample` is a crop of it from the design itself. */
    faces: { role: string; face: string; style: string; usedFor: string; why: string; sample: string; sampleAlt: string; dark?: boolean }[];
  };
  colour: {
    lead: string;
    /** `share` is roughly how much of the page the colour covers, in percent; it sizes the proportion bar. */
    swatches: { name: string; hex: string; role: string; share: number }[];
  };
  principles: { title: string; body: string }[];
  desktop: { lead: string; full: string; sections: { title: string; note: string; image: string; width: number; height: number }[] };
  mobile: { lead: string; screens: { title: string; note: string; image: string }[] };
};

const seoulform = (name: string) => `images/designs/seoulform/${name}.webp`;

export const designs: Design[] = [
  {
    slug: "seoulform",
    title: "SEOULFORM",
    tagline: "A considered shopping experience.",
    summary: "A fashion e-commerce interface exploration for desktop and mobile. Editorial photography, expressive typography, and clear collection navigation shape an understated shopping experience around refined everyday wear.",
    disciplines: ["UI design", "Responsive layouts", "E-commerce"],
    theme: { surface: "#d9d4cb", ink: "#191816", soft: "#55504a" },
    study: {
      facts: [
        { label: "Type", value: "Fashion e-commerce concept" },
        { label: "Platforms", value: "Desktop and mobile" },
        { label: "Scope", value: "1 desktop page, 8 mobile screens" },
        { label: "Made in", value: "Adobe Photoshop" },
      ],
      overview: [
        "SEOULFORM is a storefront for all-black, minimal everyday wear. The design has one job: let the clothes and the photography speak, and keep everything else quiet.",
        "It does that with three decisions. Colour is removed almost entirely, so black garments sit on warm ivory and stone. Typography carries the personality, with four typefaces that each have one clear role. And the page alternates between calm product grids and full-width editorial photographs, so shopping feels like turning the pages of a magazine.",
      ],
      // CONFIRM: typeface names are the closest match by eye from the mockup.
      // Replace `face` with the exact fonts used in the Photoshop file.
      typography: {
        lead: "Four typefaces, each with one job. The contrast between them is deliberate: wide and engraved for the brand, tall and condensed for impact, round and geometric for everything you read or tap.",
        faces: [
          { role: "Brand & headings", face: "Copperplate Gothic", style: "Light, wide, small caps", usedFor: "The SEOULFORM logotype, section headings such as New Arrivals and Best Sellers, and editorial titles.",
            why: "Its wide letters and tiny engraved serifs feel like a label stitched inside a garment: established, quiet, and expensive without decoration.",
            sample: seoulform("type-logotype"), sampleAlt: "The SEOULFORM logotype set in a wide, light typeface with small engraved serifs.", dark: true },
          { role: "Hero statement", face: "Bebas Neue", style: "Bold condensed, all caps", usedFor: "The main headline, Refined Everyday Wear, on desktop and mobile.",
            why: "Tall, narrow letters stack into a dense block that reads at a glance and echoes the long vertical silhouette of the coat beside it.",
            sample: seoulform("type-condensed"), sampleAlt: "Refined Everyday Wear set in tall, bold condensed capitals over a photograph.", dark: true },
          { role: "Editorial titles", face: "Copperplate Gothic", style: "Regular, small caps", usedFor: "Statement lines such as Two Expressions. One Form. and A Study in Simplicity.",
            why: "Small caps keep a sentence calm and even, so a title reads as a caption to the photograph and never competes with it.",
            sample: seoulform("type-smallcaps"), sampleAlt: "Two Expressions. One Form. set in wide small capitals on a stone background." },
          { role: "Interface & body", face: "Century Gothic", style: "Regular and bold", usedFor: "Navigation, product names, prices, buttons, forms, and every paragraph.",
            why: "Round, open letterforms stay legible at very small sizes and feel modern and neutral, which is what the shopping parts of the page need.",
            sample: seoulform("type-geometric"), sampleAlt: "A product name, star rating, and price set in a round geometric typeface." },
          { role: "Emphasis", face: "Extended heavy grotesque", style: "Black, extended", usedFor: "A single word of weight: STYLE in the Timeless Style band.",
            why: "Pairing a light engraved word with a heavy one on the same line makes the second word land. It is used once, so it stays special.",
            sample: seoulform("type-extended"), sampleAlt: "Timeless in a light wide typeface beside Style in a heavy extended typeface, white on black.", dark: true },
        ],
      },
      // Measured from the exported mockups.
      colour: {
        lead: "A palette with almost no colour in it. Warm neutrals replace pure grey so the page feels like paper and stone, and black is saved for the product, the type, and the actions.",
        swatches: [
          { name: "Ivory", hex: "#f8f5ef", role: "Main page background. Warmer than white, so black clothing looks rich, not harsh.", share: 26 },
          { name: "White", hex: "#ffffff", role: "Navigation bar and the New Arrivals section, for the cleanest product view.", share: 14 },
          { name: "Tile", hex: "#e4e1dc", role: "The backdrop behind every product photo, so each item sits on the same quiet surface.", share: 12 },
          { name: "Stone", hex: "#e4dbd0", role: "Editorial text panels placed beside photography.", share: 8 },
          { name: "Concrete", hex: "#786f65", role: "The mid-tone of the photography itself: walls, floors, and light.", share: 12 },
          { name: "Charcoal", hex: "#242220", role: "Shadows in the photography and secondary dark surfaces.", share: 10 },
          { name: "Ink", hex: "#0b0a0a", role: "Text, icons, and every button. The only strong contrast on the page, so actions are easy to find.", share: 8 },
          { name: "Black", hex: "#000000", role: "The Timeless Style band and the footer, which close the page.", share: 10 },
        ],
      },
      principles: [
        { title: "Photography leads", body: "Full-width editorial images open the page, break up the product grids, and close it. The interface is designed around them, never on top of them." },
        { title: "One accent: black", body: "With no brand colour, every black rectangle is an action. Explore the Collection, Add to Cart, and Proceed to Checkout are instantly the most visible thing on their screen." },
        { title: "Uneven grids", body: "Product tiles change size within a row. A tall coat gets a tall tile; sneakers get a small one. The grid feels curated, like a lookbook spread, not a catalogue." },
        { title: "Rhythm of light and dark", body: "Ivory sections and dark photographic bands alternate down the page, so the eye gets a rest between products and a reason to keep scrolling." },
        { title: "Wide letter-spacing", body: "Navigation, labels, and buttons are set in spaced capitals. The extra air slows reading slightly and gives small text a considered, premium tone." },
        { title: "The same calm on a phone", body: "The mobile screens keep the palette and type roles, but become one clear task per screen: browse, choose, review, pay, track." },
      ],
      desktop: {
        lead: "One long home page, read from top to bottom. Each band has a single purpose.",
        full: seoulform("desktop-full"),
        sections: [
          { title: "Hero", note: "The outlined brand name sits behind the model and the headline in front, creating depth. One line of promise, one button.", image: seoulform("desktop-01-hero"), width: 1399, height: 845 },
          { title: "Find Your Form", note: "Four categories as photographs, not menu links. Accessories gets the largest tile to pull attention to the right.", image: seoulform("desktop-02-categories"), width: 1399, height: 683 },
          { title: "New Arrivals", note: "An uneven grid on pure white. Each tile is sized to the garment, and names and prices stay small beneath.", image: seoulform("desktop-03-new-arrivals"), width: 1399, height: 1055 },
          { title: "Editorial", note: "Two portraits beside a stone text panel. A pause from shopping that sells the mood and leads to the lookbook.", image: seoulform("desktop-04-editorial"), width: 1399, height: 574 },
          { title: "Best Sellers", note: "Back to ivory. A hover state reveals View Item over the product, so the grid stays clean until you show interest.", image: seoulform("desktop-05-best-sellers"), width: 1399, height: 643 },
          { title: "Quiet Style, Strong Presence", note: "The largest image on the page, with the brand statement set in the open space of the photograph.", image: seoulform("desktop-06-quiet-style"), width: 1399, height: 997 },
          { title: "Timeless Style", note: "Detail shots of leather and eyewear above a black band where light and heavy type meet.", image: seoulform("desktop-07-timeless"), width: 1399, height: 625 },
          { title: "Brand story", note: "Numbered images beside two short texts explain the philosophy behind the brand, with one button to read more.", image: seoulform("desktop-08-story"), width: 1399, height: 590 },
          { title: "Newsletter & footer", note: "A light sign-up strip, then a black footer that ends on the logotype at full width.", image: seoulform("desktop-09-footer"), width: 1399, height: 835 },
        ],
      },
      mobile: {
        lead: "Eight screens that follow one purchase from start to finish.",
        screens: [
          { title: "Home", note: "The headline stacks into three lines and the button becomes a full-width bar within thumb reach.", image: seoulform("mobile-01-home") },
          { title: "Categories", note: "Four full-width photographs. Each one is a large, obvious tap target.", image: seoulform("mobile-02-categories") },
          { title: "Product list", note: "Filter chips scroll sideways; products sit two to a row with a save icon on each.", image: seoulform("mobile-03-listing") },
          { title: "Product", note: "A large image first, then name, rating, price, size, and quantity. Add to Cart stays at the bottom.", image: seoulform("mobile-04-product") },
          { title: "Cart", note: "Every item can be adjusted, saved, or removed in place. The total and next step are always in view.", image: seoulform("mobile-07-cart") },
          { title: "Checkout", note: "Address, shipping, and summary on one screen, each with its own Edit link.", image: seoulform("mobile-05-checkout") },
          { title: "Order successful", note: "The only dark screen in the flow, so the moment of success feels different from everything before it.", image: seoulform("mobile-06-order-success") },
          { title: "Track order", note: "A vertical timeline shows what is done and what comes next.", image: seoulform("mobile-08-track-order") },
        ],
      },
    },
  },
];
