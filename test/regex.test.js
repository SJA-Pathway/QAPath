import { test } from "node:test";
import assert from "node:assert/strict";
import { testRegex, explainRegex } from "../qapath/index.js";

test("finds all matches with named groups", () => {
  const r = testRegex("(?<y>\\d{4})-(?<m>\\d{2})", "g", "from 2026-01 to 2026-03");
  assert.equal(r.ok, true);
  assert.equal(r.matches.length, 2);
  assert.deepEqual(r.matches[1].named, { y: "2026", m: "03" });
});

test("without g only the first match is returned", () => {
  assert.equal(testRegex("a", "", "aaa").matches.length, 1);
});

test("zero-length matches do not loop forever", () => {
  const r = testRegex("x*", "g", "abc");
  assert.equal(r.ok, true);
  assert.ok(r.matches.length <= 4);
});

test("segments rebuild the original text", () => {
  const r = testRegex("o", "g", "foo boo");
  assert.equal(r.segments.map((s) => s.text).join(""), "foo boo");
  assert.equal(r.segments.filter((s) => s.hit).length, 4);
});

test("bad patterns and flags give plain-language errors", () => {
  assert.match(testRegex("(abc", "g", "").error, /never closed/);
  assert.match(testRegex("a", "gg", "").error, /not a valid set of flags/);
  assert.match(testRegex("", "g", "x").error, /Type a pattern/);
});

test("explains common regex tokens in source order", () => {
  const tokens = explainRegex("^\\d{4}-[A-Z]+(?:foo)?$");
  assert.deepEqual(tokens.map((item) => item.token), ["^", "\\d", "{4}", "-", "[A-Z]", "+", "(?:", "f", "o", "o", ")", "?", "$"]);
  assert.match(tokens[1].explanation, /digit/);
  assert.match(tokens[2].explanation, /exactly 4 times/);
  assert.match(tokens[4].explanation, /character class/);
  assert.match(tokens[5].explanation, /one or more/);
  assert.match(tokens[6].explanation, /non-capturing/);
  assert.match(tokens[12].explanation, /end of the input/);
});

test("explains named groups, alternation, anchors and boundaries", () => {
  const tokens = explainRegex("^(?<year>\\d{4}|\\w+)\\b$");
  const descriptions = tokens.map((item) => item.explanation).join(" ");
  assert.match(descriptions, /start of the input/);
  assert.match(descriptions, /named capture group called "year"/);
  assert.match(descriptions, /OR/);
  assert.match(descriptions, /word boundary/);
  assert.match(descriptions, /end of the input/);
});

test("explains escaped literals and common character escapes", () => {
  const tokens = explainRegex("\\.@\\t\\n");
  assert.match(tokens[0].explanation, /literal character/);
  assert.match(tokens[1].explanation, /literal character/);
  assert.match(tokens[2].explanation, /tab/);
  assert.match(tokens[3].explanation, /newline/);
});

test("unknown constructs fall back to their raw characters", () => {
  const tokens = explainRegex("~");
  assert.deepEqual(tokens, [{ token: "~", explanation: 'the literal character "~"' }]);
});

test("handles an unclosed character class without throwing", () => {
  assert.deepEqual(explainRegex("[abc").map((item) => item.token), ["[", "a", "b", "c"]);
});
