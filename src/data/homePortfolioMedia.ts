/**
 * Uploaded artwork, stored locally as WebP copies (the original PNGs remain
 * beside them, untouched). No generated mockup is used.
 * Paths are relative to public/; BASE_URL is added by each consuming component.
 */
export type PortfolioImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** A 960-pixel-wide copy for ordinary screens: lighter to load and to draw. */
  small?: string;
};

type DesignPreview = {
  desktop: PortfolioImage | null;
  mobile: PortfolioImage | null;
};

export const portfolioBackground: PortfolioImage = {
  // A small, pre-softened copy of the Milky Way photo, used only as a colour
  // wash behind browser-drawn stars (see PortfolioSection.module.css).
  src: "images/portfolio/milky-way-soft-v2.webp",
  alt: "",
  width: 480,
  height: 888,
};

export const creationCovers: Record<string, PortfolioImage | null> = {
  tindahra: {
    src: "images/portfolio/tindahra-home.webp",
    small: "images/portfolio/tindahra-home-960.webp",
    alt: "Tindahra furniture storefront homepage: a living room with a cream sofa under the heading Your home. Your own way.",
    width: 1920,
    height: 1080,
  },
  agora: {
    src: "images/portfolio/agora-reports.webp",
    small: "images/portfolio/agora-reports-960.webp",
    alt: "AGORA Reports and Analytics interface with sales trends, top-selling products, and inventory movement.",
    width: 1920,
    height: 1080,
  },
  premium: {
    src: "images/portfolio/premium-coffee.webp",
    small: "images/portfolio/premium-coffee-960.webp",
    alt: "Premium Coffee Experience storefront with coffee categories, product search, and the Brewed For You hero.",
    width: 1920,
    height: 1080,
  },
  stockkernel: {
    src: "images/portfolio/stockkernel-pos.webp",
    small: "images/portfolio/stockkernel-pos-960.webp",
    alt: "StockKernel point-of-sale interface with a product catalog, barcode entry, current order, and payment panel.",
    width: 1916,
    height: 997,
  },
};

export const architecturePreviews: Record<string, DesignPreview> = {
  seoulform: {
    desktop: {
      src: "images/portfolio/seoulform-desktop.webp",
      small: "images/portfolio/seoulform-desktop-960.webp",
      alt: "SEOULFORM desktop fashion storefront featuring the Refined Everyday Wear hero and collection navigation.",
      width: 1399,
      height: 844,
    },
    mobile: {
      src: "images/portfolio/seoulform-mobile.webp",
      alt: "SEOULFORM mobile storefront with stacked Refined Everyday Wear typography and an Explore the Collection action.",
      width: 571,
      height: 1157,
    },
  },
};
