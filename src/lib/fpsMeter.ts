/**
 * A frame-rate meter for finding where the site drops frames on a real
 * computer. It is NOT part of the normal site: it loads only when the address
 * ends in ?fps (for example https://www.novexarc.com/?fps), and visitors never
 * download it otherwise.
 *
 * How to use it: open a page with ?fps, scroll slowly from top to bottom (and
 * drag the Earth, hover cards), then press "Copy report" and paste the text.
 * The report lists every section with its average frame rate, how many frames
 * were slow, and the single worst frame, plus the screen and graphics card.
 */
type Row = { frames: number; time: number; slow: number; verySlow: number; worst: number };

export function startFpsMeter() {
  const rows = new Map<string, Row>();
  const recent: number[] = [];
  const deltas: number[] = [];
  let last = performance.now();
  let hiddenSince = 0;

  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:2147483647;padding:10px 12px;border:1px solid #6b46c1;border-radius:10px;" +
    "background:rgba(8,5,16,.92);color:#fff;font:12px/1.5 ui-monospace,Consolas,monospace;min-width:230px;pointer-events:auto";
  const readout = document.createElement("div");
  const button = document.createElement("button");
  button.textContent = "Copy report";
  button.style.cssText = "margin-top:8px;padding:6px 10px;border:1px solid #a879ec;border-radius:6px;background:#3b1f6b;color:#fff;font:inherit;cursor:pointer";
  const output = document.createElement("textarea");
  output.readOnly = true;
  output.style.cssText = "display:none;margin-top:8px;width:min(80vw,640px);height:260px;background:#000;color:#cfc;font:11px/1.4 ui-monospace,Consolas,monospace";
  box.append(readout, button, output);
  document.body.appendChild(box);

  /** The section in the middle of the screen, e.g. "/ #purpose". */
  function where() {
    const element = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
    const section = element?.closest("section[id]") ?? element?.closest("header, footer, [id]");
    const name = section?.id || section?.tagName.toLowerCase() || "?";
    return `${location.pathname} #${name}`;
  }

  function graphicsCard() {
    try {
      const gl = document.createElement("canvas").getContext("webgl");
      const info = gl?.getExtension("WEBGL_debug_renderer_info");
      return (info && gl?.getParameter(info.UNMASKED_RENDERER_WEBGL)) || "unknown";
    } catch { return "unknown"; }
  }

  function report() {
    const sorted = [...deltas].sort((a, b) => a - b);
    const typical = sorted[Math.floor(sorted.length / 2)] || 16.7;
    const lines = [
      `NOVEXARC frame report  ${new Date().toISOString()}`,
      `build: ${import.meta.env.DEV ? "DEV SERVER (slower than the real site)" : "production"}   address: ${location.host}`,
      `screen: ${window.innerWidth}x${window.innerHeight} @${window.devicePixelRatio}x   display refresh: ~${Math.round(1000 / typical)} Hz`,
      `graphics: ${graphicsCard()}`,
      `motion: ${document.querySelector("[data-motion]")?.getAttribute("data-motion") ?? "?"}`,
      "",
      "section".padEnd(34) + "avg fps  slow%  frozen  worst ms  seconds",
    ];
    for (const [name, row] of rows) {
      if (row.time < 300) continue;
      lines.push(name.padEnd(34) +
        String(Math.round((row.frames / row.time) * 1000)).padStart(7) +
        `${Math.round((row.slow / row.frames) * 100)}%`.padStart(7) +
        String(row.verySlow).padStart(8) +
        String(Math.round(row.worst)).padStart(10) +
        (row.time / 1000).toFixed(1).padStart(9));
    }
    lines.push("", "slow% = frames that took over twice the normal time; frozen = frames over 100 ms.");
    return lines.join("\n");
  }

  button.addEventListener("click", async () => {
    const text = report();
    output.value = text;
    output.style.display = "block";
    try { await navigator.clipboard.writeText(text); button.textContent = "Copied. Paste it to Claude"; }
    catch { output.select(); button.textContent = "Select all and copy"; }
  });

  document.addEventListener("visibilitychange", () => { if (document.hidden) hiddenSince = performance.now(); else last = performance.now(); });

  let typicalFrame = 16.7;
  function frame(now: number) {
    const delta = now - last;
    last = now;
    // Ignore the gap from switching tabs.
    if (!document.hidden && delta < 2000 && !(hiddenSince && now - hiddenSince < delta)) {
      deltas.push(delta); if (deltas.length > 600) deltas.shift();
      recent.push(delta); if (recent.length > 60) recent.shift();
      if (deltas.length % 120 === 0) { const s = [...deltas].sort((a, b) => a - b); typicalFrame = s[Math.floor(s.length / 2)]; }
      const name = where();
      const row = rows.get(name) ?? { frames: 0, time: 0, slow: 0, verySlow: 0, worst: 0 };
      row.frames++; row.time += delta;
      if (delta > typicalFrame * 2.1) row.slow++;
      if (delta > 100) row.verySlow++;
      if (delta > row.worst) row.worst = delta;
      rows.set(name, row);
      if (row.frames % 10 === 0) {
        const total = recent.reduce((sum, value) => sum + value, 0);
        readout.textContent = `${Math.round((recent.length / total) * 1000)} fps   worst ${Math.round(Math.max(...recent))} ms\n${name}`;
        readout.style.whiteSpace = "pre";
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
