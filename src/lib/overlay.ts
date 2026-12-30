/**
 * Lays wording saved in the content manager over the wording written in the
 * code (src/data).
 *
 * The built-in wording decides the shape: saved wording can only change text
 * where the code already has text. Anything missing, empty or of the wrong
 * kind is ignored, and the built-in wording shows instead, so a half-filled
 * or damaged entry can never leave a blank heading or break a page.
 *
 * A list is saved in one of two ways:
 *   - a list whose entries can be added and removed (questions) is saved whole,
 *     as a list, and shows exactly the saved entries;
 *   - a list fixed by the code (services, steps, cards) is saved by position,
 *     as { at0: {...}, at2: {...} }, and always has the entries the code has.
 */
/** Text in src/data that is not wording (file names, ids, numbering, tool lists). Saved wording never replaces it. */
export const NOT_WORDING = ["image", "id", "number", "tools"];
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const filled = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/** An empty copy of a list entry, used as the pattern for entries the code does not have (an added question). */
function blank(pattern: unknown): unknown {
  if (typeof pattern === "string") return "";
  if (Array.isArray(pattern)) return [];
  if (isRecord(pattern)) return Object.fromEntries(Object.entries(pattern).map(([key, value]) => [key, blank(value)]));
  return pattern;
}

export function overlay<T>(builtIn: T, saved: unknown): T {
  if (saved === undefined || saved === null) return builtIn;
  if (typeof builtIn === "string") return (filled(saved) ? saved : builtIn) as T;
  if (Array.isArray(builtIn)) {
    // A list fixed by the code, saved by position.
    if (isRecord(saved)) return builtIn.map((entry, index) => (isRecord(entry) ? overlay(entry, saved[`at${index}`]) : entry)) as T;
    if (!Array.isArray(saved)) return builtIn;
    // Lines or paragraphs: the saved ones replace the built-in ones.
    if (builtIn.every((item) => typeof item === "string")) {
      const lines = saved.filter(filled);
      return (lines.length ? lines : builtIn) as T;
    }
    // A list of entries (services, questions). Each saved entry is laid over the
    // built-in entry in the same place, which keeps whatever is not wording.
    const entries = saved.filter(isRecord).map((entry, index) => overlay(index < builtIn.length ? builtIn[index] : blank(builtIn[0]), entry));
    return (entries.length ? entries : builtIn) as T;
  }
  if (isRecord(builtIn)) {
    if (!isRecord(saved)) return builtIn;
    const out: Record<string, unknown> = { ...builtIn };
    for (const key of Object.keys(builtIn)) if (Object.hasOwn(saved, key) && !NOT_WORDING.includes(key)) out[key] = overlay(builtIn[key], saved[key]);
    return out as T;
  }
  return builtIn; // Numbers and switches are never wording.
}

/** The part of saved wording at a dotted path such as "home.purpose". */
export function at(saved: unknown, path: string): unknown {
  let value = saved;
  for (const key of path.split(".")) value = isRecord(value) ? value[key] : undefined;
  return value;
}
