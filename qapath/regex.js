// Regex tester: runs a pattern safely against sample text and returns
// matches, capture groups and highlight segments. Never throws.

const VALID_FLAGS = /^[dgimsuyv]*$/;
const MAX_MATCHES = 500;

/**
 * Explain a regular expression as a sequence of source tokens.
 * Unknown syntax is deliberately preserved as a literal token.
 * @param {string} pattern
 * @returns {{ token: string, explanation: string }[]}
 */
export function explainRegex(pattern) {
  const source = String(pattern ?? "");
  const tokens = [];
  const add = (token, explanation) => tokens.push({ token, explanation });
  let i = 0;

  while (i < source.length) {
    const rest = source.slice(i);
    let m;
    if ((m = /^\\[dDwWsS]/.exec(rest))) {
      const meanings = { d: "a digit (0–9)", D: "a non-digit", w: "a word character (letter, digit or underscore)", W: "a non-word character", s: "a whitespace character", S: "a non-whitespace character" };
      add(m[0], meanings[m[0][1]]); i += m[0].length; continue;
    }
    if ((m = /^\\[bB]/.exec(rest))) {
      add(m[0], m[0] === "\\b" ? "a word boundary (between word and non-word characters)" : "a position that is not a word boundary"); i++; continue;
    }
    if ((m = /^\\[nrtfv]/.exec(rest))) {
      const names = { n: "a newline", r: "a carriage return", t: "a tab", f: "a form feed", v: "a vertical tab" };
      add(m[0], names[m[0][1]]); i += 2; continue;
    }
    if ((m = /^\\u\{[\da-fA-F]+\}|^\\u[\da-fA-F]{4}|^\\x[\da-fA-F]{2}/.exec(rest))) {
      add(m[0], "the character represented by this Unicode/hexadecimal code"); i += m[0].length; continue;
    }
    if ((m = /^\\./.exec(rest))) {
      add(m[0], `the literal character "${m[0][1]}" (escaped)`); i += 2; continue;
    }
    if (source[i] === "[") {
      let j = i + 1, escaped = false;
      for (; j < source.length; j++) {
        if (escaped) { escaped = false; continue; }
        if (source[j] === "\\") { escaped = true; continue; }
        if (source[j] === "]") break;
      }
      if (j < source.length) {
        const raw = source.slice(i, j + 1);
        const negated = raw[1] === "^";
        add(raw, `${negated ? "any character except" : "one character from"} this character class`);
        i = j + 1; continue;
      }
      add("[", "the start of a character class (not closed)"); i++; continue;
    }
    if (source.startsWith("(?<", i) && !source.startsWith("(?<=", i) && !source.startsWith("(?<!", i)) {
      const end = source.indexOf(">", i + 3);
      if (end !== -1) {
        const raw = source.slice(i, end + 1);
        add(raw, `the start of a named capture group called "${source.slice(i + 3, end)}"`);
        i = end + 1; continue;
      }
    }
    const groups = [
      ["(?<=", "the start of a positive lookbehind (checks what came before)"],
      ["(?<!", "the start of a negative lookbehind (checks what did not come before)"],
      ["(?=", "the start of a positive lookahead (checks what follows)"],
      ["(?!", "the start of a negative lookahead (checks what does not follow)"],
      ["(?:", "the start of a non-capturing group"],
      ["(", "the start of a capturing group"],
      [")", "the end of a group"],
    ];
    const group = groups.find(([raw]) => source.startsWith(raw, i));
    if (group) { add(group[0], group[1]); i += group[0].length; continue; }
    if (source[i] === "^" || source[i] === "$") {
      add(source[i], source[i] === "^" ? "the start of the input (or line with m flag)" : "the end of the input (or line with m flag)"); i++; continue;
    }
    if (source[i] === ".") { add(".", "any character except line breaks (unless s flag)"); i++; continue; }
    if (source[i] === "|") { add("|", "OR: match the expression on either side"); i++; continue; }
    if (source[i] === "*") { add("*", "repeat the previous token zero or more times (greedy)"); i++; continue; }
    if (source[i] === "+") { add("+", "repeat the previous token one or more times (greedy)"); i++; continue; }
    if (source[i] === "?") { add("?", "make the previous token optional (zero or one)"); i++; continue; }
    if (source[i] === "{") {
      m = /^\{(\d+)(?:,(\d*))?\}(\?)?/.exec(rest);
      if (m) {
        const range = m[2] === undefined ? `exactly ${m[1]} times` : m[2] === "" ? `at least ${m[1]} times` : `${m[1]} to ${m[2]} times`;
        add(m[0], `repeat the previous token ${range}${m[3] ? " (lazy)" : ""}`);
        i += m[0].length; continue;
      }
    }
    if (source[i] === "?" && source[i + 1] === "?") { add("??", "make the previous token optional, preferring fewer matches"); i += 2; continue; }
    add(source[i], `the literal character "${source[i]}"`);
    i++;
  }
  return tokens;
}

/**
 * @param {string} pattern
 * @param {string} flags
 * @param {string} text
 * @returns {{ ok: boolean, error?: string, matches: {index:number, match:string, groups:string[], named:Record<string,string>}[], segments: {text:string, hit:boolean}[], truncated: boolean }}
 */
export function testRegex(pattern, flags, text) {
  const empty = { ok: false, matches: [], segments: [{ text: String(text ?? ""), hit: false }], truncated: false };
  flags = String(flags || "");
  if (!pattern) return { ...empty, error: "Type a pattern to start." };
  if (!VALID_FLAGS.test(flags) || new Set(flags).size !== flags.length) return { ...empty, error: `"${flags}" is not a valid set of flags. Use any of d g i m s u y, each once.` };
  let re;
  try { re = new RegExp(pattern, flags.includes("g") ? flags : flags + "g"); }
  catch (e) { return { ...empty, error: friendly(e.message) }; }

  const src = String(text ?? "");
  const matches = [];
  let m, truncated = false;
  while ((m = re.exec(src))) {
    matches.push({ index: m.index, match: m[0], groups: m.slice(1).map((g) => g ?? ""), named: { ...(m.groups || {}) } });
    if (m[0] === "") re.lastIndex++;
    if (!flags.includes("g")) break;
    if (matches.length >= MAX_MATCHES) { truncated = true; break; }
  }
  const segments = [];
  let at = 0;
  for (const x of matches) {
    if (x.match === "") continue;
    if (x.index > at) segments.push({ text: src.slice(at, x.index), hit: false });
    segments.push({ text: x.match, hit: true });
    at = x.index + x.match.length;
  }
  if (at < src.length) segments.push({ text: src.slice(at), hit: false });
  return { ok: true, matches, segments, truncated };
}

function friendly(msg) {
  const m = msg.replace(/^Invalid regular expression: /, "");
  if (/Unterminated group/i.test(m)) return "A group is opened with ( but never closed with ).";
  if (/Unmatched '\)'/i.test(m)) return "There is a ) without a matching (.";
  if (/Unterminated character class/i.test(m)) return "A character class is opened with [ but never closed with ].";
  if (/Nothing to repeat/i.test(m)) return "A quantifier like *, + or ? has nothing before it to repeat.";
  if (/Invalid escape|\\ at end/i.test(m)) return "The pattern ends with a lone backslash or uses an escape this engine does not know.";
  return "This pattern is not valid: " + m;
}

/** Common patterns testers reach for, with fictional sample text. */
export const PRESETS = [
  { name: "Email", pattern: "[\\w.+-]+@[\\w-]+\\.[\\w.]+", flags: "gi" },
  { name: "ISO date", pattern: "(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})", flags: "g" },
  { name: "HTTP status", pattern: "\\b(?:[45]\\d{2})\\b", flags: "g" },
  { name: "UUID", pattern: "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}", flags: "gi" },
];
