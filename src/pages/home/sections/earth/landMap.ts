/**
 * Which copy of the Earth's land map to use: "2048" or "4096" pixels wide.
 * The big one is only worth its cost on large or very sharp screens; on an
 * ordinary laptop or phone the globe is drawn too small to show the difference,
 * and the small one takes a quarter of the graphics memory and upload time.
 * (Kept in its own file so the page can start fetching the right map before
 * the 3D code has loaded.)
 */
export function landMapSize(maxTextureSize = 4096): 2048 | 4096 {
  const devicePixels = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
  return devicePixels < 2200 || maxTextureSize < 4096 ? 2048 : 4096;
}
