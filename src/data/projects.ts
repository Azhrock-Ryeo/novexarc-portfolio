export type Project = {
  slug: string;
  title: string;
  summary: string;
  featured: boolean;
  tagline: string;
  highlights: string[];
};

// Descriptions are condensed from the original novex.zip case-study files.
// See docs/HOME-ARTWORK-SOURCES.md for exact source fields and limitations.
// Repeated StockKernel mock cards were layout slots, not separate projects.
// Technology stacks, deployment status, and performance claims are not added.
export const projects: Project[] = [
  {
    slug: "agora",
    title: "AGORA",
    tagline: "Retail operations, connected.",
    summary: "A retail workspace connecting point-of-sale checkout, live inventory, payments, and reporting. Camera-assisted QR/barcode scanning, low-stock alerts, role-based access, and audit history bring daily store operations into one place.",
    featured: true,
    highlights: ["Point of sale", "Live inventory", "Reports & analytics"],
  },
  {
    slug: "premium",
    title: "Premium Coffee Experience",
    tagline: "From storefront to fulfillment.",
    summary: "A coffee storefront and order-management platform connecting online shopping with counter pickup and delivery. Product browsing, cart and Buy Now checkout, order tracking, and customer-support conversations share one workflow.",
    featured: true,
    highlights: ["E-commerce", "Pickup & delivery", "Order management"],
  },
  {
    slug: "stockkernel",
    title: "StockKernel",
    tagline: "Every sale. Every stock movement.",
    summary: "An inventory and point-of-sale system for products, suppliers, and stock movements. Camera scanning, discounts, cash receipts, sales reports, and an audit trail help staff follow each sale and stock adjustment.",
    featured: true,
    highlights: ["Inventory", "Point of sale", "Audit trail"],
  },
];
