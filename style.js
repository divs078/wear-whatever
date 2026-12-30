// The style logic. Plain rules, so every answer can be explained.
const GROUPS = {
  shape: ["relaxed", "fitted"],
  finish: ["tailored", "sporty", "romantic", "utility", "cozy", "edgy"],
  color: ["dark", "neutral", "earthy", "bright", "pastel"],
  detail: ["patterned", "pared-back", "layered"],
};
const groupOf = (word) => Object.keys(GROUPS).find((g) => GROUPS[g].includes(word));

function wordsFor(outfit) {
  const main = outfit.pieces.filter((p) => TYPES[p.type][1] !== "shoes");
  const need = Math.min(2, main.length);
  const words = new Set();
  const count = (list, test) => list.filter(test).length;
  for (const w of GROUPS.shape) if (count(main, (p) => TYPES[p.type][2].includes(w)) >= need) words.add(w);
  for (const w of GROUPS.finish) if (count(outfit.pieces, (p) => TYPES[p.type][2].includes(w)) >= 2) words.add(w);
  for (const w of GROUPS.color) if (count(main, (p) => COLORS[p.color][1] === w) >= need) words.add(w);
  if (main.some((p) => p.pattern)) words.add("patterned");
  else if (main.length <= 2) words.add("pared-back");
  if (main.length >= 3) words.add("layered");
  return words;
}

const tally = (list) => {
  const m = new Map();
  list.forEach((x) => m.set(x, (m.get(x) || 0) + 1));
  return [...m].sort((a, b) => b[1] - a[1]);
};

function readStyle(savedIds, removed = []) {
  const saves = OUTFITS.filter((o) => savedIds.includes(o.id));
  const n = Math.max(saves.length, 1);
  const share = {}, evidence = {}, ranked = [];
  for (const w of Object.values(GROUPS).flat()) {
    evidence[w] = saves.filter((o) => wordsFor(o).has(w));
    share[w] = removed.includes(w) ? 0 : evidence[w].length / n;
    const usual = OUTFITS.filter((o) => wordsFor(o).has(w)).length / OUTFITS.length;
    // Favor words that are common in the saves and more common than on the whole board.
    if (!removed.includes(w) && evidence[w].length >= 2) ranked.push([w, (share[w] * 2 - usual) * (groupOf(w) === "detail" ? 0.6 : 1)]);
  }
  ranked.sort((a, b) => b[1] - a[1]);
  const words = [];
  for (const [w] of ranked) if (words.length < 3 && !words.some((x) => groupOf(x) === groupOf(w))) words.push(w);

  const pieces = saves.flatMap((o) => o.pieces.filter((p) => TYPES[p.type][1] !== "shoes"))
    .filter((p) => !removed.includes(COLORS[p.color][1]) && !TYPES[p.type][2].some((w) => removed.includes(w)));
  return {
    saves, n: saves.length, share, evidence, words, removed,
    colors: tally(pieces.map((p) => p.color)).slice(0, 5).map((x) => x[0]),
    types: tally(pieces.map((p) => p.type)).slice(0, 3).map((x) => x[0]),
    fabrics: tally(pieces.map((p) => TYPES[p.type][3])).slice(0, 3).map((x) => x[0]),
  };
}

function checkItem(item, style) {
  const [name, , tags] = TYPES[item.type];
  const [, family] = COLORS[item.color];
  const reasons = [];
  const has = (o, test) => o.pieces.some(test);
  const of = (k) => `${k} of your ${style.n} saves`;

  // Shape: how many saves share each of the item's words, or already include this very item.
  const similar = style.saves.filter((o) => has(o, (p) => p.type === item.type));
  const lean = tags.map((t) => [t, style.removed.includes(t) ? 0 : style.saves.filter((o) => has(o, (p) => TYPES[p.type][1] !== "shoes" && TYPES[p.type][2].includes(t))).length])
    .sort((a, b) => b[1] - a[1]);
  const [most, least] = [lean[0], lean[lean.length - 1]];
  const gone = tags.find((t) => style.removed.includes(t));
  let shapeScore = lean.reduce((sum, [, k]) => sum + Math.min(1, k / style.n / 0.5), 0) / lean.length;
  shapeScore = gone ? Math.min(shapeScore, 0.3) : Math.max(shapeScore, Math.min(1, similar.length / 3));
  if (gone) reasons.push(["no", `It’s ${gone}, which you took out of your style.`]);
  else if (similar.length >= 3) reasons.push(["yes", `The shape is right. ${of(similar.length)} include ${/(trousers|jeans|pants)$/.test(name) ? "" : "a "}${name}, so check you don’t already own one like it.`]);
  else if (shapeScore >= 0.75) reasons.push(["yes", `The shape fits. ${of(most[1])} include something ${most[0]}.`]);
  else if (most[1] / style.n >= 0.4 && most !== least) reasons.push(["maybe", `The shape half fits. You save ${most[0]} pieces, but ${least[1] ? "few" : "no"} ${least[0]} ones.`]);
  else if (shapeScore >= 0.4) reasons.push(["maybe", `The shape is a small part of your style. ${of(most[1])} include something ${most[0]}.`]);
  else reasons.push(["no", `The shape is new for you. You ${most[1] ? "rarely" : "never"} save ${most[0]} pieces.`]);

  const familyGone = style.removed.includes(family);
  const exact = familyGone ? 0 : style.saves.filter((o) => has(o, (p) => p.color === item.color && TYPES[p.type][1] !== "shoes")).length;
  const colorScore = Math.min(1, Math.max(style.share[family] / 0.4, exact / 3));
  if (familyGone) reasons.push(["no", `It’s ${family}, which you took out of your style.`]);
  else if (exact >= 2) reasons.push(["yes", `You already love this color. ${of(exact)} include ${item.color}.`]);
  else if (colorScore >= 0.99) reasons.push(["yes", `The color fits. You save a lot of ${family} looks.`]);
  else if (colorScore > 0.3) reasons.push(["maybe", `The color is a stretch. You’ve only saved a little ${exact ? item.color : family}.`]);
  else reasons.push(["no", `The color is new for you. ${style.evidence[family].length ? `Few` : `None`} of your saves are ${family}.`]);

  const patternShare = style.share.patterned;
  const patternScore = item.pattern ? Math.min(1, patternShare / 0.35) : patternShare > 0.6 ? 0.5 : 1;
  if (item.pattern) reasons.push(patternScore >= 0.8 ? ["yes", "You save patterns often."] : ["no", "You mostly save plain clothes, and this has a pattern."]);

  const score = shapeScore * 0.5 + colorScore * 0.35 + patternScore * 0.15;
  // Compare one garment at a time, so loosely related pieces can't add up to a match.
  const likeness = (p) => {
    if (TYPES[p.type][1] === "shoes") return 0;
    if (p.type === item.type) return 4 + (p.color === item.color);
    const part = TYPES[p.type][1] === TYPES[item.type][1], tone = COLORS[p.color][1] === family;
    const cut = tags.every((t) => TYPES[p.type][2].includes(t));
    return part + tone + cut >= 2 ? part + tone + cut + (p.color === item.color) * 0.5 : 0;
  };
  const closest = style.saves.map((o) => [o, Math.max(...o.pieces.map(likeness))])
    .filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
  return { score, reasons, closest, verdict: score >= 0.75 ? "yes" : score >= 0.45 ? "maybe" : "no" };
}

function suggest(style) {
  const owned = new Set(style.saves.flatMap((o) => o.pieces.map((p) => p.type + p.color)));
  const used = [];
  return ["bottom", "top", "outer", "dress"].map((part) => {
    const options = Object.keys(TYPES).filter((t) => TYPES[t][1] === part && !TYPES[t][2].some((w) => style.removed.includes(w)))
      .flatMap((type) => style.colors.filter((c) => (c !== "denim" || /jeans|denim/.test(type)) && (type !== "denimjacket" || c === "denim"))
        .map((color, i) => {
          const item = { type, color, pattern: "" };
          const wordHits = TYPES[type][2].filter((w) => style.words.includes(w)).length;
          return { item, rank: checkItem(item, style).score + wordHits * 0.3 - i * 0.02 - (used.includes(color) ? 0.25 : 0) - (owned.has(type + color) ? 0.15 : 0) };
        }));
    const pick = options.sort((a, b) => b.rank - a.rank)[0];
    if (pick) used.push(pick.item.color);
    return pick;
  }).filter((x) => x && x.rank > 0.6).slice(0, 3).map((x) => x.item);
}
