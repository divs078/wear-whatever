// Sharing a style label: as a picture, or as a link that holds the label itself. Nothing is uploaded.
const HOME = "https://divs078.github.io/wear-whatever/";
const LABEL_PARTS = { words: 3, colors: 5, shapes: 3, fabrics: 3, skip: 2 };

const Share = {
  // Saved outfits travel as ids, so the label is worked out again on the other side.
  linkForSaves: (saved, removed, base = HOME) => `${base}#${new URLSearchParams([["saves", saved.join(".")], ...(removed.length ? [["not", removed.join(".")]] : [])])}`,
  // A label read by AI travels as its words. The summary, reasons and corrections stay private.
  linkForLabel: (label, base = HOME) => `${base}#${new URLSearchParams(Object.keys(LABEL_PARTS).flatMap((k) => (label[k] || []).map((v) => [k, v])))}`,

  // Anyone can edit a link, so keep only what fits. Returns null if there's no usable label in it.
  read(hash, min = 5) {
    const q = new URLSearchParams(String(hash).replace(/^#/, ""));
    if (q.has("saves")) {
      const saved = [...new Set(q.get("saves").split(".").filter((x) => /^\d+$/.test(x)).map(Number))].filter((id) => OUTFITS.some((o) => o.id === id));
      const removed = [...new Set((q.get("not") || "").split("."))].filter((w) => groupOf(w));
      return saved.length >= min ? { saved, removed } : null;
    }
    const label = Object.fromEntries(Object.entries(LABEL_PARTS).map(([k, n]) => [k, texts(q.getAll(k), n)]));
    return label.words.length ? { label } : null;
  },
};

// Draws the label as a 1080 x 1350 picture, the tallest size most feeds show whole.
Share.picture = async (label) => {
  const W = 1080, H = 1350, X = 90, IN = 84, wide = W - (X + IN) * 2;
  const INK = "#2b1230", BERRY = "#b0123f";
  const big = (px) => `800 extra-condensed ${px}px Archivo, "Arial Narrow", Arial, sans-serif`;
  const body = (weight) => `${weight} 32px Archivo, Arial, sans-serif`;
  await Promise.all([big(100), body(400), body(700)].map((f) => document.fonts.load(f))).catch(() => {});
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), c = canvas.getContext("2d");
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const words = label.words.length ? label.words.map(cap) : ["Still forming"];
  c.font = big(100);
  const size = Math.max(44, Math.min(196, ...words.map((w) => (wide / c.measureText(w).width) * 100)));

  // Break each row into lines that fit beside its name.
  const left = 170, room = wide - left;
  c.font = body(400);
  const rows = [["Colors", label.colors, true], ["Shapes", label.shapes], ["Fabrics", label.fabrics], ["Not usual", label.skip]]
    .filter(([, v]) => v?.length).map(([name, values, dots]) => {
      const lines = [[]]; let x = 0;
      values.forEach((v, i) => {
        const hex = dots && Object.hasOwn(COLORS, v.toLowerCase()) ? COLORS[v.toLowerCase()][0] : "";
        const t = dots || i === values.length - 1 ? v : `${v},`;
        const width = Math.min(room, c.measureText(t).width + (hex ? 42 : 0));
        if (x && x + width > room) { lines.push([]); x = 0; }
        lines.at(-1).push({ t, hex, x, width }); x += width + (dots ? 26 : 9);
      });
      return { name, lines };
    });

  const LINE = 46, PAD = 26, top = 76, gap = 44;
  const height = top * 2 + words.length * size * 0.94 + gap + rows.reduce((h, r) => h + r.lines.length * LINE + PAD, 0);
  const Y = Math.max(50, (H - 110 - height) / 2);
  c.fillStyle = "#f7cf46"; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(43,18,48,.16)"; c.fillRect(X + 8, Y + height, W - X * 2 - 16, 12);
  c.fillStyle = "#fffdf8"; c.fillRect(X, Y, W - X * 2, height);
  c.fillStyle = "rgba(43,18,48,.035)"; for (let y = Y; y < Y + height; y += 6) c.fillRect(X, y, W - X * 2, 2);
  c.strokeStyle = BERRY; c.lineWidth = 6; c.setLineDash([16, 10]);
  for (const x of [X + 32, W - X - 32]) { c.beginPath(); c.moveTo(x, Y + 26); c.lineTo(x, Y + height - 26); c.stroke(); }
  c.setLineDash([]);

  const x0 = X + IN; let y = Y + top;
  c.fillStyle = INK; c.textBaseline = "alphabetic"; c.font = big(size);
  for (const w of words) { c.fillText(w, x0, y + size * 0.78, wide); y += size * 0.94; }
  y += gap; c.fillRect(x0, y - 4, wide, 4);
  for (const { name, lines } of rows) {
    c.fillStyle = INK; c.font = body(700); c.fillText(name, x0, y + PAD / 2 + 34);
    c.font = body(400);
    lines.forEach((line, i) => line.forEach(({ t, hex, x, width }) => {
      const at = x0 + left + x, base = y + PAD / 2 + i * LINE + 34;
      if (hex) { c.fillStyle = hex; c.fillRect(at, base - 26, 30, 30); c.strokeStyle = "rgba(43,18,48,.35)"; c.lineWidth = 2; c.strokeRect(at, base - 26, 30, 30); }
      c.fillStyle = INK; c.fillText(t, at + (hex ? 42 : 0), base, width - (hex ? 42 : 0));
    }));
    y += lines.length * LINE + PAD;
    c.fillStyle = "#dcd3dc"; c.fillRect(x0, y - 2, wide, 2);
  }
  c.fillStyle = INK; c.font = big(48); c.fillText("Wear Whatever", X, H - 62);
  c.font = `600 26px Archivo, Arial, sans-serif`; c.textAlign = "right"; c.fillText(HOME.replace(/^https:\/\/|\/$/g, ""), W - X, H - 64);
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("no picture"))), "image/png"));
};

// On claude.ai a page has to ask before saving a file. Anywhere else a plain download works.
Share.save = async (blob, filename) => {
  if (window.claude?.use) {
    const downloads = await window.claude.use("downloads");
    if (!downloads) throw new Error("downloads unavailable");
    await downloads.save({ filename, data: blob });
    return;
  }
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: filename });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
