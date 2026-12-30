// Run with: node --test
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

// The page uses plain scripts, so load them together the way a browser would.
const source = ["clothes.js", "style.js", "ai.js", "share.js"].map((f) => readFileSync(join(__dirname, "..", f), "utf8")).join("\n");
const app = new Function(`${source}; return { OUTFITS, TYPES, COLORS, SHAPES, MAYA, readStyle, checkItem, suggest, groupOf, Share };`)();
const { OUTFITS, TYPES, COLORS, SHAPES, MAYA, readStyle, checkItem, suggest, groupOf, Share } = app;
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

test("closest saves are only shown when one garment is really alike", () => {
  const style = readStyle(MAYA);
  assert.deepEqual(checkItem(item("puffdress", "pink", "floral"), style).closest, []);
  const close = checkItem(item("wide", "charcoal"), style).closest;
  assert.equal(close[0].id, 0, "the save with this exact item comes first");
  assert.ok(close.every((o) => o.pieces.some((p) => p.type === "wide")));
});

const hashOf = (link) => new URL(link).hash;

test("a shared link opens the same style", () => {
  assert.deepEqual(Share.read(hashOf(Share.linkForSaves(MAYA, ["dark"]))), { saved: MAYA, removed: ["dark"] });
  const label = { words: ["Café & bar", "Dark"], colors: ["black"], shapes: ["wide, long coat"], fabrics: [], skip: [] };
  assert.deepEqual(Share.read(hashOf(Share.linkForLabel(label))), { label });
});

test("a link to an AI label leaves out the private parts", () => {
  const link = Share.linkForLabel({ words: ["Dark"], colors: [], summary: "SECRET", searches: [{ item: "SECRET" }], from: "SECRET" });
  assert.ok(!link.includes("SECRET"));
});

test("a broken or edited link is ignored or trimmed", () => {
  for (const hash of ["", "#board", "#style", "#saves=", "#saves=1.2.3", "#saves=1.1.1.1.1", "#saves=a.b.99.-1.1e1", "#words=", "#colors=red", "#%E0%A4%A"]) assert.equal(Share.read(hash), null, hash);
  assert.deepEqual(Share.read("#saves=0.1.2.3.4.999&not=dark.constructor.nope").removed, ["dark"]);
  const { label } = Share.read("#" + "words=" + "x".repeat(500) + "&words=a&words=b&words=c");
  assert.equal(label.words.length, 3);
  assert.equal(label.words[0].length, 60);
});
