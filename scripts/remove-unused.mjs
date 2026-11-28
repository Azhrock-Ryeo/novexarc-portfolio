// Deletes files the site no longer uses (old originals that were replaced by
// smaller copies, and components that nothing imports). Run once from the
// project folder:   node scripts/remove-unused.mjs
// It only touches the paths listed here, and skips any that are already gone.
import { rm, stat } from "node:fs/promises";

const unused = [
  "public/videos/home/purple-earth-interactive.mp4",
  "public/images/home/astronaut-poster.webp",
  "public/images/home/purpose-galaxy.jpg",
  "public/images/home/novexarc-ribbon.png",
  "public/images/home/astronaut-silhouette.png",
  "public/images/portfolio/agora-reports.png",
  "public/images/portfolio/premium-coffee.png",
  "public/images/portfolio/stockkernel-pos.png",
  "public/images/portfolio/seoulform-desktop.png",
  "public/images/portfolio/seoulform-mobile.png",
  "public/images/portfolio/milky-way-column.png",
  "public/images/portfolio/milky-way-column.webp",
  "public/images/home/earth-network.bin",
  "src/components/ContactCTA.tsx",
  "src/components/BrandRibbon.tsx",
  "src/components/BrandRibbon.module.css",
  "src/components/ProjectCard.tsx",
  "src/components/ui/SectionPlaceholder.tsx",
];

let freed = 0;
for (const path of unused) {
  try {
    freed += (await stat(path)).size;
    await rm(path);
    console.log("removed", path);
  } catch {
    console.log("already gone", path);
  }
}
console.log(`Done. Freed ${(freed / 1024 / 1024).toFixed(1)} MB.`);
