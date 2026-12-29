// Run with: node --test
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

// The page uses plain scripts, so load them together the way a browser would.
const source = ["clothes.js", "style.js"].map((f) => readFileSync(join(__dirname, "..", f), "utf8")).join("\n");
const app = new Function(`${source}; return { OUTFITS, TYPES, COLORS, SHAPES, MAYA, readStyle, checkItem, suggest, groupOf };`)();
const { OUTFITS, TYPES, COLORS, SHAPES, MAYA, readStyle, checkItem, suggest, groupOf } = app;
const item = (type, color, pattern = "") => ({ type, color, pattern });

test("every garment on the board has a type, a color and a drawing", () => {
  for (const { pieces } of OUTFITS) for (const p of pieces) {
    assert.ok(TYPES[p.type] && COLORS[p.color] && SHAPES[p.type], JSON.stringify(p));
  }
});

test("the example profile reads as tailored, dark and relaxed", () => {
  assert.deepEqual(readStyle(MAYA).words, ["tailored", "dark", "relaxed"]);
});

test("removing a word takes it out of the profile, colors and suggestions", () => {
  const style = readStyle(MAYA, ["dark"]);
  assert.ok(!style.words.includes("dark"));
  assert.ok(style.colors.every((c) => COLORS[c][1] !== "dark"));
  assert.ok(suggest(style).every((p) => COLORS[p.color][1] !== "dark"));
});

test("a familiar item is close, and an unfamiliar one is new", () => {
  const style = readStyle(MAYA);
  assert.equal(checkItem(item("wide", "charcoal"), style).verdict, "yes");
  assert.equal(checkItem(item("puffdress", "pink", "floral"), style).verdict, "no");
});

test("a removed word counts against an item that has it", () => {
  const before = checkItem(item("wide", "charcoal"), readStyle(MAYA)).score;
  const after = checkItem(item("wide", "charcoal"), readStyle(MAYA, ["dark"])).score;
  assert.ok(after < before);
});

test("any set of saves gives a valid profile and at least one reason", () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1000; i++) {
    const ids = OUTFITS.map((o) => [random(), o.id]).sort((a, b) => a[0] - b[0]).slice(0, 5 + (i % 12)).map((x) => x[1]);
    const style = readStyle(ids, i % 3 ? [] : ["relaxed", "dark"]);
    assert.ok(style.words.length <= 3);
    assert.equal(new Set(style.words.map(groupOf)).size, style.words.length, "words come from different groups");
    const answer = checkItem(item("blouse", "red"), style);
    assert.ok(answer.score >= 0 && answer.score <= 1 && answer.reasons.length > 0);
    suggest(style);
  }
});
