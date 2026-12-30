{
  const VERDICTS = { yes: "So you", maybe: "A little different for you", no: "Something new for you" };
  const MIN = 5, KEY = "is-this-me";
  const fresh = () => ({ saved: [], removed: [], maya: false, ai: null, ask: "", item: { type: "wide", color: "charcoal", pattern: "" }, price: 60, wears: 4 });
  let state = fresh();
  try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* start fresh */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };

  const $ = (s, el = document) => el.querySelector(s);
  const page = $("#page"), bar = $("#bar");
  const ground = (o) => GROUNDS[o.id % GROUNDS.length];
  const nameOf = (p) => `${p.color} ${p.pattern ? p.pattern + " " : ""}${TYPES[p.type][0]}`;
  const mini = (list) => `<ul class="minis">${list.map((o) => `<li style="background:${ground(o)}">${outfitSvg(o)}</li>`).join("")}</ul>`;
  const dot = (c) => `<span class="dot" style="background:${COLORS[c][0]}"></span>`;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const shops = (item) => { const q = encodeURIComponent(item); return `<div class="links"><a class="link" target="_blank" rel="noreferrer" href="https://www.ebay.com/sch/i.html?_nkw=${q}&LH_ItemCondition=3000">eBay</a><a class="link" target="_blank" rel="noreferrer" href="https://www.depop.com/search/?q=${q}">Depop</a><a class="link" target="_blank" rel="noreferrer" href="https://www.vinted.com/catalog?search_text=${q}">Vinted</a></div>`; };

  // ---- The label ----
  function labelOf() {
    if (state.ai) return { ...state.ai, words: state.ai.words.map((w) => w.word) };
    return labelFrom(readStyle(state.saved, state.removed));
  }
  const labelFrom = (s) => ({ words: s.words, colors: s.colors, shapes: s.types.map((t) => TYPES[t][0]), fabrics: s.fabrics, skip: [] });
  function tag(l) {
    const list = (v) => esc(v.join(", ")) || "Nothing clear yet";
    return `<div class="tag"><h1>${(l.words.length ? l.words : ["Still forming"]).map((w) => `<span>${esc(w)}</span>`).join(" ")}</h1>
        <dl><div><dt>Colors</dt><dd class="swatches">${l.colors.map((c) => `<span>${Object.hasOwn(COLORS, c.toLowerCase()) ? dot(c.toLowerCase()) : ""}${esc(c)}</span>`).join("") || "Nothing clear yet"}</dd></div>
        <div><dt>Shapes</dt><dd>${list(l.shapes)}</dd></div><div><dt>Fabrics</dt><dd>${list(l.fabrics)}</dd></div>
        ${l.skip.length ? `<div><dt>Not your usual</dt><dd>${list(l.skip)}</dd></div>` : ""}</dl></div>`;
  }
  const shareButtons = `<div class="share"><button class="btn" data-do="picture">Save as image</button><button class="link" data-do="link">Copy link</button><button class="link" data-do="copy">Copy as text</button></div><p class="status" id="sharestatus" role="status"></p>`;

  // ---- AI stylist ----
  let running = null;
  const picker = (id, label, many) => `<div class="needs-pics"><label for="${id}">${label}</label><input id="${id}" type="file" accept="${AI.types || "image/png,image/jpeg,image/webp"}" ${many ? "multiple" : ""}></div>`;
  const status = (id) => `<p class="status" id="${id}" role="status"></p>`;
  async function run(btn, statusId, job, done) {
    if (running) { running.abort(); return; }
    const ctl = running = new AbortController(), label = btn.textContent, say = (t) => { const el = $("#" + statusId); if (el) el.textContent = t; };
    btn.textContent = "Stop"; say("Looking at the clothes. This can take up to a minute.");
    try { const r = await job(ctl.signal); running = null; say(""); done(r); }
    catch (e) { say(AI.explain(e)); }
    finally { running = null; if (btn.isConnected) btn.textContent = label; }
  }
  const saveAi = (style, from) => { state.ai = { ...style, from }; keep(); go("#style"); };
  // What the stylist knows about this person: its own description, or the rule-based one.
  function knownStyle() {
    if (state.ai) { const { from, ...style } = state.ai; return style; }
    const s = readStyle(state.saved, state.removed);
    return { words: s.words, colors: s.colors, shapes: s.types.map((t) => TYPES[t][0]), fabrics: s.fabrics, notThem: s.removed, savedOutfits: s.saves.map(describe) };
  }
  const askPart = () => `<section class="part check needs-ai"><div class="wrap"><h2>Thinking of buying something?</h2><p>Wear whatever you like. This shows how it compares with what you usually save. Add the shop’s picture, describe it, or both.</p>
      <div class="grid"><div class="form">
        ${picker("itempic", "Product picture or screenshot")}
        <div><label for="itemnote">What is it?</label><textarea id="itemnote" rows="4" maxlength="600" placeholder="Boxy linen blazer in tan, $80, I’d wear it twice a month">${esc(state.ask)}</textarea></div>
        <button class="btn" data-ai="check">Ask the stylist</button>${status("checkstatus")}</div>
        <div class="answer" id="aianswer" aria-live="polite"><h2>Your answer shows up here</h2><p>You’ll get a yes, maybe or no, and why.</p></div></div></div></section>`;
  function showAiAnswer(r) {
    const box = $("#aianswer"); if (!box) return;
    box.className = `answer ${r.verdict}`;
    box.innerHTML = `<p>${esc(r.item)}</p><h2>${VERDICTS[r.verdict]}</h2>
      <ul>${r.reasons.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      ${r.ask ? `<div><h3>Before you buy</h3><p>${esc(r.ask)}</p></div>` : ""}
      ${r.search ? `<div><h3>Try secondhand: ${esc(r.search)}</h3>${shops(r.search)}</div>` : ""}`;
  }
  function showAiStyle() {
    const s = state.ai;
    page.innerHTML = `<section class="hero"><div class="wrap">
      ${tag(labelOf())}
      <div class="side"><h2>${state.maya ? "Maya’s style" : "Your style"}</h2><p>${esc(s.summary)}</p><p>Read by AI from ${esc(s.from)}. It can be wrong, so correct it below.</p>
        ${shareButtons}<button class="link" data-do="clear">Start again</button></div></div></section>
    <section class="part"><div class="wrap"><h2>Does that sound right?</h2>
      <ul class="why text">${s.words.map((w) => `<li><div><b>${esc(w.word)}</b></div><p>${esc(w.why)}</p></li>`).join("")}</ul>
      <div class="needs-ai fix"><label for="fixnote">Tell the stylist what’s off</label><textarea id="fixnote" rows="2" maxlength="400" placeholder="The dark outfits were for a work event. I usually wear color."></textarea>
        <button class="btn" data-ai="fix">Update my style</button>${status("fixstatus")}</div></div></section>
    <section class="part" style="padding-top:0"><div class="wrap"><h2>Look for these secondhand</h2><p>Links open the search on each site.</p>
      <ul class="shop">${s.searches.map((x) => `<li><h3>${esc(x.item)}</h3><p>${esc(x.why)}</p>${shops(x.item)}</li>`).join("")}</ul></div></section>${askPart()}`;
  }

  // ---- Outfits ----
  function showBoard() {
    page.innerHTML = `<div class="wrap"><div class="intro"><h1>Save the outfits you’d actually wear</h1>
      <p>Pick at least ${MIN}. You’ll get your style in three words, and a way to compare anything before you buy it.</p>
      <div><button class="link" data-do="maya">Or see an example with Maya’s saves</button></div></div>
      <div class="own needs-ai needs-pics"><div><h2>Use your own saves</h2><p>Add up to ${AI.maxImages || 4} screenshots of a Pinterest board or TikTok collection. The AI stylist reads the clothes, not the people.</p></div>
        <div>${picker("saves", "Screenshots", true)}<button class="btn" data-ai="pictures">Read my style</button>${status("savestatus")}</div></div>
      <div class="board">${OUTFITS.map((o) => `<button class="look" data-look="${o.id}" aria-pressed="${state.saved.includes(o.id)}" aria-label="${o.pieces.map(nameOf).join(", ")}" style="background:${ground(o)}">${outfitSvg(o)}</button>`).join("")}</div></div>`;
    showBar();
  }
  function showBar() {
    const n = state.saved.length;
    bar.hidden = n === 0 || location.hash === "#style";
    document.body.classList.toggle("saving", !bar.hidden);
    bar.innerHTML = `<span role="status">${n} saved${n < MIN ? `. Pick ${MIN - n} more.` : ""}</span>
      <div><button class="link" data-do="clear">Clear</button><button class="btn" data-do="style" ${n < MIN ? "disabled" : ""}>See my style</button></div>`;
  }

  // ---- My style ----
  function showStyle() {
    bar.hidden = true; document.body.classList.remove("saving");
    if (state.ai) { showAiStyle(); return; }
    if (state.saved.length < MIN) {
      page.innerHTML = `<div class="wrap empty"><h1>Save ${MIN} outfits first</h1><p>Your style comes from what you save, so there’s nothing to show yet.</p><a class="link" href="#board">Pick outfits</a></div>`;
      return;
    }
    const s = readStyle(state.saved, state.removed), who = state.maya ? "Maya’s" : "Your";
    page.innerHTML = `
    <section class="hero"><div class="wrap">
      ${tag(labelOf())}
      <div class="side"><h2>${who} style, from ${s.n} saved outfits</h2>
        ${state.maya ? "<p>Maya is an invented example. Her saves include a few looks that don’t match the rest, as real ones do.</p>" : ""}
        ${mini(s.saves)}
        <button class="btn needs-ai" data-ai="saves">Ask the AI stylist</button>${status("deepstatus")}
        ${shareButtons}
        ${state.maya ? `<button class="link" data-do="clear">Try it with my own picks</button>` : `<a class="link" href="#board">Change my saves</a>`}</div>
    </div></section>

    <section class="part"><div class="wrap"><h2>Does that sound right?</h2><p>These are the outfits behind each word. If one is wrong, take it out and everything below updates.</p>
      <ul class="why">${s.words.map((w) => `<li><div><b>${w}</b>${s.evidence[w].length} of ${s.n} saves</div>${mini(s.evidence[w])}<button class="link" data-remove="${w}" aria-label="Remove ${w}">Not me</button></li>`).join("")}</ul>
      ${state.removed.length ? `<div class="gone"><span>Taken out:</span>${state.removed.map((w) => `<button class="link" data-back="${w}">Put ${w} back</button>`).join("")}</div>` : ""}
    </div></section>

    <section class="part" style="padding-top:0"><div class="wrap"><h2>Look for these secondhand</h2><p>Specific searches that match this style. Links open the search on each site.</p>
      <ul class="shop">${suggest(s).map((p, i) => {
        const fits = TYPES[p.type][2].filter((t) => s.words.includes(t)), w = fits[i % fits.length];
        return `<li><div class="pic" style="background:${GROUNDS[(i * 2 + 2) % 6]}">${pieceSvg(p)}</div><h3>${nameOf(p)}</h3>
          <p>${w ? `Matches the ${w} shapes in ${s.evidence[w].length} of ${s.n} saves.` : `Fits the ${p.color} in this style.`}</p>
          ${shops(nameOf(p))}
          <button class="link" data-try="${p.type} ${p.color}">Quick check</button></li>`;
      }).join("") || "<li>Save a few more outfits to get suggestions.</li>"}</ul></div></section>

    ${askPart()}
    <section class="part check" id="check"><div class="wrap"><h2>Quick check</h2><p>Pick an item, a color and a pattern for an instant answer.</p>
      <div class="grid"><div class="form">
        <div><label for="type">Item</label><select id="type">${["top", "bottom", "dress", "outer"].map((g) => `<optgroup label="${{ top: "Tops", bottom: "Bottoms", dress: "Dresses", outer: "Jackets and coats" }[g]}">${Object.keys(TYPES).filter((t) => TYPES[t][1] === g).map((t) => `<option value="${t}">${TYPES[t][0]}</option>`).join("")}</optgroup>`).join("")}</select></div>
        <fieldset><legend>Color: <span id="colorname"></span></legend><div class="pick">${Object.keys(COLORS).map((c) => `<button type="button" data-color="${c}" aria-label="${c}" style="background:${COLORS[c][0]}"></button>`).join("")}</div></fieldset>
        <div><label for="pattern">Pattern</label><select id="pattern"><option value="">plain</option><option>stripe</option><option>check</option><option>dots</option><option>floral</option></select></div>
        <div class="two"><div><label for="price">Price ($)</label><input id="price" type="number" min="0" step="1" inputmode="decimal"></div>
        <div><label for="wears">Wears a month</label><input id="wears" type="number" min="0" step="1" inputmode="numeric"></div></div>
      </div><div class="answer" id="answer" aria-live="polite"></div></div></div></section>`;
    $("#type").value = state.item.type; $("#pattern").value = state.item.pattern;
    $("#price").value = state.price; $("#wears").value = state.wears;
    showAnswer(s);
  }

  function showAnswer(s = readStyle(state.saved, state.removed)) {
    const r = checkItem(state.item, s), box = $("#answer");
    const wears = Number(state.wears) * 12, price = Number(state.price);
    $("#colorname").textContent = state.item.color;
    document.querySelectorAll("[data-color]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.color === state.item.color));
    box.className = `answer ${r.verdict}`;
    box.innerHTML = `<div class="pic">${pieceSvg(state.item)}</div>
      <h2>${VERDICTS[r.verdict]}</h2>
      <ul>${r.reasons.map(([, t]) => `<li>${t}</li>`).join("")}
      ${price > 0 ? `<li>${wears > 0 ? `About $${(price / wears).toFixed(2)} a wear over a year, if you wear it ${state.wears} ${Number(state.wears) === 1 ? "time" : "times"} a month.` : "If you wouldn’t wear it every month, consider borrowing or renting it."}</li>` : ""}</ul>
      ${r.closest.length ? `<div><h3>Closest to these saves</h3>${mini(r.closest)}</div>` : "<h3>No close match in your saves yet</h3>"}`;
  }

  // ---- Someone else's label, opened from a link. It never touches your own saves. ----
  function showShared({ saved, removed, label }) {
    bar.hidden = true; document.body.classList.remove("saving");
    const s = saved && readStyle(saved, removed);
    page.innerHTML = `<section class="hero"><div class="wrap">${tag(s ? labelFrom(s) : label)}
      <div class="side"><h2>Someone shared their style with you</h2>
        ${s ? `<p>It comes from these ${s.n} saved outfits.</p>${mini(s.saves)}` : "<p>It was read by AI from outfits they saved.</p>"}
        <a class="btn" href="#board">Find my style</a></div></div></section>`;
  }

  // ---- Actions ----
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function route() {
    running?.abort();
    const shared = Share.read(location.hash, MIN);
    const view = shared ? "shared" : location.hash === "#style" ? "style" : "board";
    document.querySelectorAll("[data-nav]").forEach((a) => (a.dataset.nav === view ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    if (shared) showShared(shared); else if (view === "style") showStyle(); else showBoard();
    window.scrollTo(0, 0);
  }
  async function copy(btn) {
    const s = knownStyle(), words = s.words.map((w) => w.word || w);
    const summary = `My style: ${words.join(", ")}\nColors: ${s.colors.join(", ")}\nShapes: ${s.shapes.join(", ")}\nFabrics: ${s.fabrics.join(", ")}`;
    try { await navigator.clipboard.writeText(summary); flash(btn, "Copied"); } catch { flash(btn, "Couldn’t copy"); }
  }
  const labels = new WeakMap();
  function flash(btn, words) {
    if (!labels.has(btn)) labels.set(btn, btn.textContent);
    btn.textContent = words;
    setTimeout(() => { btn.textContent = labels.get(btn); }, 1800);
  }
  async function copyLink(btn) {
    // The AI version runs inside claude.ai, where the page's own address can't be shared.
    const base = /^https?:$/.test(location.protocol) && !window.claude ? location.origin + location.pathname : HOME;
    const link = state.ai ? Share.linkForLabel(labelOf(), base) : Share.linkForSaves(state.saved, state.removed, base);
    try { await navigator.clipboard.writeText(link); flash(btn, "Link copied"); }
    catch { $("#sharestatus").innerHTML = `<label for="sharelink">Copy this link</label><input id="sharelink" readonly value="${esc(link)}">`; $("#sharelink").select(); }
  }
  async function savePicture(btn) {
    const say = (t) => { const el = $("#sharestatus"); if (el) el.textContent = t; };
    btn.disabled = true; say("");
    try { await Share.save(await Share.picture(labelOf()), "my-style.png"); }
    catch { say("The image wasn’t saved. You can take a screenshot of the label instead."); }
    finally { btn.disabled = false; }
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset;
    if (d.ai) {
      const files = (id) => [...($(id)?.files || [])];
      if (d.ai === "pictures") {
        const pics = files("#saves");
        if (!running && (!pics.length || pics.length > AI.maxImages)) { $("#savestatus").textContent = pics.length ? `Choose up to ${AI.maxImages} screenshots.` : "Choose a screenshot first."; return; }
        run(b, "savestatus", (sig) => AI.styleFromPictures(pics, sig), (r) => { state = fresh(); saveAi(r, pics.length === 1 ? "your screenshot" : `your ${pics.length} screenshots`); });
      } else if (d.ai === "saves") {
        const s = readStyle(state.saved, state.removed);
        run(b, "deepstatus", (sig) => AI.styleFromSaves(s.saves, state.removed, sig), (r) => saveAi(r, `${s.n} saved outfits`));
      } else if (d.ai === "fix") {
        const note = $("#fixnote").value.trim();
        if (!running && !note) { $("#fixstatus").textContent = "Write what’s off first."; return; }
        run(b, "fixstatus", (sig) => AI.correctStyle(knownStyle(), note, sig), (r) => saveAi(r, state.ai.from));
      } else {
        const note = $("#itemnote").value.trim(), pics = files("#itempic").slice(0, 1);
        if (!running && !note && !pics.length) { $("#checkstatus").textContent = "Add a picture or describe the item first."; return; }
        run(b, "checkstatus", (sig) => AI.check(knownStyle(), note, pics, sig), showAiAnswer);
      }
    } else if (d.look) {
      const id = Number(d.look), on = !state.saved.includes(id);
      state.maya = false; state.ai = null;
      state.saved = on ? [...state.saved, id] : state.saved.filter((x) => x !== id);
      state.removed = [];
      b.setAttribute("aria-pressed", on); keep(); showBar();
    } else if (d.do === "maya") { state = { ...fresh(), saved: [...MAYA], maya: true }; keep(); go("#style"); }
    else if (d.do === "clear") { state = fresh(); keep(); go("#board"); }
    else if (d.do === "style") go("#style");
    else if (d.do === "copy") copy(b);
    else if (d.do === "link") copyLink(b);
    else if (d.do === "picture") savePicture(b);
    else if (d.remove || d.back) {
      state.removed = d.remove ? [...state.removed, d.remove] : state.removed.filter((w) => w !== d.back);
      keep(); const y = scrollY; showStyle(); scrollTo(0, y); $(".why button, .gone button")?.focus({ preventScroll: true });
    } else if (d.color) { state.item.color = d.color; keep(); showAnswer(); }
    else if (d.try) {
      const [type, color] = d.try.split(" ");
      state.item = { type, color, pattern: "" }; keep();
      $("#type").value = type; $("#pattern").value = ""; showAnswer(); $("#check").scrollIntoView();
    }
  });
  page.addEventListener("input", (e) => {
    const { id, value } = e.target;
    if (id === "type" || id === "pattern") state.item[id] = value;
    else if (id === "itemnote") { state.ask = value; keep(); return; }
    else if (id === "price" || id === "wears") state[id] = value;
    else return;
    keep(); showAnswer();
  });
  addEventListener("hashchange", route);
  route();
  AI.start(() => {
    document.body.classList.add("ai");
    if (AI.maxImages) document.body.classList.add("pics");
    document.querySelectorAll("input[type=file]").forEach((i) => { i.accept = AI.types; });
  });
}
