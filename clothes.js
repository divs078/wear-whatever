// The clothes: colors, garment types, the 24 outfits, and how each is drawn.
const COLORS = {
  black: ["#242126", "dark"], charcoal: ["#504f56", "dark"], navy: ["#24345a", "dark"],
  white: ["#f7f4ee", "neutral"], cream: ["#eadfc6", "neutral"], grey: ["#adacab", "neutral"], denim: ["#5f80a8", "neutral"],
  camel: ["#c4955c", "earthy"], brown: ["#70472e", "earthy"], olive: ["#73713f", "earthy"], rust: ["#b9572d", "earthy"],
  red: ["#cb2a33", "bright"], cobalt: ["#2a57cc", "bright"], yellow: ["#efbf32", "bright"], emerald: ["#168c5e", "bright"],
  pink: ["#f1b4c2", "pastel"], lilac: ["#c5b4e0", "pastel"], sky: ["#a9cce6", "pastel"],
};

// name, part of the outfit, shape and finish words, usual fabric
const TYPES = {
  tee: ["loose T-shirt", "top", ["relaxed"], "cotton"],
  tank: ["ribbed tank", "top", ["fitted"], "ribbed cotton"],
  shirt: ["button-up shirt", "top", ["relaxed", "tailored"], "cotton poplin"],
  sweater: ["chunky sweater", "top", ["relaxed", "cozy"], "wool knit"],
  blouse: ["puff-sleeve blouse", "top", ["romantic"], "cotton voile"],
  hoodie: ["hoodie", "top", ["relaxed", "sporty"], "cotton fleece"],
  wide: ["wide-leg trousers", "bottom", ["relaxed", "tailored"], "wool"],
  slim: ["slim trousers", "bottom", ["fitted", "tailored"], "wool"],
  jeans: ["straight jeans", "bottom", ["utility"], "denim"],
  cargo: ["cargo pants", "bottom", ["relaxed", "utility"], "cotton twill"],
  track: ["track pants", "bottom", ["relaxed", "sporty"], "jersey"],
  mini: ["mini skirt", "bottom", ["fitted"], "wool"],
  midi: ["full midi skirt", "bottom", ["romantic"], "cotton"],
  slip: ["slip skirt", "bottom", ["fitted", "romantic"], "satin"],
  slipdress: ["slip dress", "dress", ["fitted", "romantic"], "satin"],
  puffdress: ["puff-sleeve dress", "dress", ["relaxed", "romantic"], "cotton"],
  blazer: ["oversized blazer", "outer", ["relaxed", "tailored"], "wool"],
  coat: ["long coat", "outer", ["tailored"], "wool"],
  leather: ["leather jacket", "outer", ["fitted", "edgy"], "leather"],
  denimjacket: ["denim jacket", "outer", ["utility"], "denim"],
  cardigan: ["cardigan", "outer", ["cozy"], "wool knit"],
  bomber: ["bomber jacket", "outer", ["relaxed", "sporty"], "nylon"],
  sneakers: ["sneakers", "shoes", ["sporty"], ""],
  loafers: ["loafers", "shoes", ["tailored"], ""],
  boots: ["ankle boots", "shoes", ["edgy"], ""],
  flats: ["ballet flats", "shoes", ["romantic"], ""],
};

// "type color pattern", drawn in this order
const OUTFITS = [
  ["wide charcoal", "tee white", "blazer black", "loafers black"],
  ["puffdress pink floral", "flats white"],
  ["track navy", "hoodie grey", "bomber olive", "sneakers white"],
  ["midi olive", "sweater rust", "boots brown"],
  ["wide black", "shirt white", "loafers black"],
  ["mini black check", "tank white", "leather black", "boots black"],
  ["wide cobalt", "shirt yellow", "sneakers white"],
  ["jeans denim", "sweater cream", "coat camel", "boots brown"],
  ["slip sky", "blouse lilac", "flats cream"],
  ["cargo olive", "tee rust", "denimjacket denim", "sneakers white"],
  ["wide navy", "sweater grey", "coat charcoal", "loafers black"],
  ["track red", "tee white", "sneakers white"],
  ["slipdress black", "leather black", "boots black"],
  ["midi brown floral", "blouse cream", "flats brown"],
  ["mini pink", "sweater emerald", "loafers red"],
  ["wide cream", "tank black", "blazer charcoal", "loafers brown"],
  ["jeans denim", "tee white stripe", "loafers brown"],
  ["puffdress red dots", "cardigan cream", "flats black"],
  ["cargo black", "hoodie cobalt", "sneakers yellow"],
  ["slim black", "shirt charcoal stripe", "coat navy", "boots black"],
  ["cargo camel", "shirt brown check", "boots brown"],
  ["jeans white", "shirt sky stripe", "flats red"],
  ["jeans denim", "tee black", "leather black", "boots black"],
  ["slip emerald", "tank black", "coat black", "flats black"],
].map((pieces, id) => ({
  id,
  pieces: pieces.map((p) => { const [type, color, pattern = ""] = p.split(" "); return { type, color, pattern }; }),
}));

const MAYA = [0, 4, 7, 10, 15, 16, 19, 20, 21, 22];
const GROUNDS = ["#dfe5dc", "#f3d9d2", "#e4dfd2", "#d5e0e8", "#efe2bd", "#e6d8e2"];

// ---- Drawing. Every garment sits on the same 200 x 330 figure. ----
const SHAPES = {
  tee: { d: "M78 52Q100 68 122 52L150 64 168 106 146 114 142 100 143 162H57L58 100 54 114 32 106 50 64Z", l: "M78 52Q100 75 122 52M146 74 142 102M54 74 58 102" },
  tank: { d: "M77 50H85Q88 82 100 82T115 50H123Q121 80 136 92 129 122 134 158H66Q71 122 64 92 79 80 77 50Z", l: "M82 96V157M91 90V157M100 88V157M109 90V157M118 96V157" },
  shirt: { d: "M80 50 100 62 120 50 148 62Q164 104 170 158L151 163 141 108 143 172Q100 180 57 172L59 108 49 163 30 158Q36 104 52 62Z", l: "M100 62V175M80 50 86 74 100 62 114 74 120 50M152 152 168 148M48 152 32 148M113 98H130V116H113Z", dots: [[100, 84], [100, 106], [100, 128], [100, 150]] },
  sweater: { d: "M79 50Q100 60 121 50L148 62Q172 108 176 160L153 166 142 116 146 170Q100 178 54 170L58 116 47 166 24 160Q28 108 52 62Z", l: "M79 50Q100 72 121 50M55 158Q100 166 145 158M151 153 175 148M49 153 25 148M75 88V156M87 88V159M113 88V159M125 88V156" },
  blouse: { d: "M82 52Q100 72 118 52L138 58Q176 64 172 104 164 118 144 112L138 98Q130 124 134 160H66Q70 124 62 98L56 112Q36 118 28 104 24 64 62 58Z", l: "M82 52Q100 82 118 52M144 112Q142 84 136 70M56 112Q58 84 64 70M156 68 158 112M44 68 42 112M100 74V158", bow: true },
  hoodie: { d: "M74 54Q76 30 100 30T126 54L150 64Q170 108 174 158L152 164 142 116 145 170H55L58 116 48 164 26 158Q30 108 50 64Z", l: "M74 54Q86 76 100 78 114 76 126 54M86 54Q100 34 114 54 108 68 100 70 92 68 86 54M55 160H145M74 134H126L134 158H66ZM94 78V104M106 78V104" },
  wide: { d: "M67 150H133L154 292H105L100 196 95 292H46Z", l: "M67 160H133M80 160 72 291M120 160 128 291M100 160V196" },
  slim: { d: "M68 150H132L128 288H108L100 194 92 288H72Z", l: "M68 160H132M84 162 82 287M116 162 118 287M100 160V194" },
  jeans: { d: "M67 150H133L138 290H106L100 194 94 290H62Z", l: "M67 160H133M70 162Q74 180 88 164M130 162Q126 180 112 164M100 160V194M63 282H94M106 282H138", stitch: true },
  cargo: { d: "M66 150H134L146 290H106L100 196 94 290H54Z", l: "M66 160H134M100 160V196M61 208 86 210 84 242 58 240ZM139 208 114 210 116 242 142 240ZM60 217 85 219M140 217 115 219" },
  track: { d: "M67 150H133L142 284Q124 292 107 286L100 196 93 286Q76 292 58 284Z", l: "M67 160H133M100 160V196", side: "M70 161 62 285M130 161 138 285" },
  mini: { d: "M69 150H131L146 216Q100 224 54 216Z", l: "M69 159H131M84 160 76 218M100 160V220M116 160 124 218" },
  midi: { d: "M70 150H130Q150 206 164 266 100 284 36 266 50 206 70 150Z", l: "M70 158H130M82 160Q70 214 62 270M94 160Q90 220 87 274M106 160Q110 220 113 274M118 160Q130 214 138 270" },
  slip: { d: "M70 150H130Q142 178 138 270 100 280 62 270 58 178 70 150Z", l: "M71 157H129M80 180Q98 214 88 268M122 176Q128 214 112 266" },
  slipdress: { d: "M76 48H79L84 78Q100 92 116 78L121 48H124L130 84Q126 124 130 148 144 184 138 264 100 274 62 264 56 184 70 148 74 124 70 84Z", l: "M84 78Q100 104 116 78M78 150Q100 194 88 262M124 158Q124 208 110 262" },
  puffdress: { d: "M80 52Q100 74 120 52L138 58Q174 62 170 100 162 114 144 108L136 98 130 140Q156 196 164 262 100 280 36 262 44 196 70 140L64 98 56 108Q38 114 30 100 26 62 62 58Z", l: "M80 52Q100 84 120 52M70 140Q100 148 130 140M82 146Q68 206 62 268M100 148V274M118 146Q132 206 138 268M36 238Q100 256 163 238M155 66V106M45 66V106" },
  blazer: { d: "M80 46 50 60Q32 110 28 172L50 177 58 124 52 200 94 203 95 128ZM120 46 150 60Q168 110 172 172L150 177 142 124 148 200 106 203 105 128Z", l: "M80 46 68 84 78 88 72 96 95 128M120 46 132 84 122 88 128 96 105 128M58 162H82M118 162H142", dots: [[90, 144], [90, 162]] },
  coat: { d: "M80 46 50 60Q32 110 28 176L50 181 58 124 44 264 92 270 95 132ZM120 46 150 60Q168 110 172 176L150 181 142 124 156 264 108 270 105 132Z", l: "M80 46 66 86 77 90 71 99 95 132M120 46 134 86 123 90 129 99 105 132M52 184 80 188M148 184 120 188", dots: [[88, 148], [88, 176], [88, 204]] },
  leather: { d: "M80 46 52 60Q36 106 32 162L52 167 60 118 60 164H92L88 92ZM120 46 148 60Q164 106 168 162L148 167 140 118 140 164H108L112 92Z", l: "M80 46 66 78 80 80 88 92M120 46 134 78 120 80 112 92M66 154H92M108 154H134M66 126 82 134M134 126 118 134M35 150 54 155M165 150 146 155" },
  denimjacket: { d: "M80 46 50 60Q34 106 30 160L51 165 59 118 58 166H92L92 60ZM120 46 150 60Q166 106 170 160L149 165 141 118 142 166H108L108 60Z", l: "M80 46 74 70 92 64M120 46 126 70 108 64M59 92H91M109 92H141M66 92V108H84V92M116 92V108H134V92M58 156H92M108 156H142", stitch: true },
  cardigan: { d: "M80 48 50 60Q30 108 26 162L49 167 58 118 54 178 92 180 92 112ZM120 48 150 60Q170 108 174 162L151 167 142 118 146 178 108 180 108 112Z", l: "M80 48 84 112V179M120 48 116 112V179M55 168 84 170M116 170 145 168M28 150 50 154M172 150 150 154", dots: [[112, 124], [112, 142], [112, 160]] },
  bomber: { d: "M82 46 50 58Q24 104 26 156L48 164 58 118 54 164 60 172H94V56ZM118 46 150 58Q176 104 174 156L152 164 142 118 146 164 140 172H106V56Z", l: "M82 46 94 62M118 46 106 62M56 160H94M106 160H144M27 146 50 153M173 146 150 153M66 124 80 140M134 124 120 140" },
  sneakers: { d: "M66 288H90Q96 306 94 314H56Q54 302 66 288ZM110 288H134Q146 302 144 314H106Q104 306 110 288Z", l: "M56 309H94M106 309H144M68 296H84M116 296H132" },
  loafers: { d: "M68 292H90Q96 306 93 314H58Q56 302 68 292ZM110 292H132Q144 302 142 314H107Q104 306 110 292Z", l: "M64 302H90M110 302H136" },
  boots: { d: "M68 270H91Q94 300 94 314H56Q56 302 68 296ZM109 270H132V296Q144 302 144 314H106Q106 300 109 270Z", l: "M84 272V292M116 272V292M57 309H94M106 309H143" },
  flats: { d: "M62 304Q76 316 91 302 96 308 93 315H60Q58 308 62 304ZM109 302Q124 316 138 304 142 308 140 315H107Q104 308 109 302Z", l: "M74 309 80 313M80 309 74 313M120 309 126 313M126 309 120 313" },
};
const CROPS = { top: "14 22 172 172", bottom: "26 138 148 160", dress: "14 38 172 240", outer: "14 34 172 242", shoes: "44 258 112 66" };
const BODY = "M90 26H110V46L148 60Q162 104 168 176L158 178 138 104 134 150 134 190 126 306H108L100 200 92 306H74L66 190 66 150 62 104 42 178 32 176Q38 104 52 60L90 46Z";

let drawn = 0;
function garment({ type, color, pattern }) {
  const s = SHAPES[type], [hex, family] = COLORS[color], id = `g${drawn++}`;
  const isDark = family === "dark" || ["brown", "cobalt", "olive", "emerald", "red"].includes(color);
  const line = isDark ? "rgba(255,255,255,.38)" : "rgba(30,20,30,.42)";
  const mark = isDark ? "rgba(255,255,255,.75)" : ["white", "cream", "sky"].includes(color) ? "#24345a" : "#fff";
  const motif = {
    stripe: `<pattern id="${id}p" width="9" height="9" patternUnits="userSpaceOnUse"><path d="${type === "tee" ? "M0 4H9" : "M4 0V9"}" stroke="${mark}" stroke-width="2"/></pattern>`,
    check: `<pattern id="${id}p" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M4 0V16M0 4H16" stroke="${mark}" stroke-width="3" opacity=".45"/><path d="M12 0V16M0 12H16" stroke="${mark}" stroke-width="1" opacity=".7"/></pattern>`,
    dots: `<pattern id="${id}p" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.2" fill="${mark}"/><circle cx="11" cy="11" r="2.2" fill="${mark}"/></pattern>`,
    floral: `<pattern id="${id}p" width="26" height="26" patternUnits="userSpaceOnUse"><g fill="${mark}"><circle cx="7" cy="4" r="2.6"/><circle cx="7" cy="10" r="2.6"/><circle cx="4" cy="7" r="2.6"/><circle cx="10" cy="7" r="2.6"/><circle cx="20" cy="17" r="2"/><circle cx="20" cy="21" r="2"/><circle cx="18" cy="19" r="2"/><circle cx="22" cy="19" r="2"/></g><circle cx="7" cy="7" r="1.7" fill="#efbf32"/><circle cx="20" cy="19" r="1.3" fill="#efbf32"/></pattern>`,
  }[pattern] || "";
  return `<g><defs><clipPath id="${id}c"><path d="${s.d}"/></clipPath>${motif}</defs>
    <path d="${s.d}" fill="${hex}"/>${motif ? `<path d="${s.d}" fill="url(#${id}p)"/>` : ""}
    <g clip-path="url(#${id}c)"><path d="M126 0H200V330H118Q140 160 126 0Z" fill="#1e0f28" opacity=".13"/></g>
    ${s.side ? `<path d="${s.side}" stroke="#fff" stroke-width="4" fill="none"/>` : ""}
    <path d="${s.l}" fill="none" stroke="${s.stitch ? "#e8b765" : line}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${s.bow ? `<path d="M100 74 86 66V82ZM100 74 114 66V82ZM100 74 92 98M100 74 108 98" fill="${hex}" stroke="${line}" stroke-width="1.5"/>` : ""}
    ${(s.dots || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="${line}"/>`).join("")}
    <path d="${s.d}" fill="none" stroke="rgba(30,15,40,.3)" stroke-width="1"/></g>`;
}
// Under a jacket, a top shows only at the front, so its sleeves are cropped.
const layer = (o) => o.pieces.map((p) => {
  const under = TYPES[p.type][1] === "top" && o.pieces.some((x) => TYPES[x.type][1] === "outer");
  return under ? `<svg x="62" y="20" width="76" height="160" viewBox="62 20 76 160">${garment(p)}</svg>` : garment(p);
}).join("");
const outfitSvg = (o) => `<svg viewBox="8 16 184 306" aria-hidden="true"><path d="${BODY}" fill="#1e0f28" opacity=".13"/>${layer(o)}</svg>`;
const pieceSvg = (p) => `<svg viewBox="${CROPS[TYPES[p.type][1]]}" aria-hidden="true">${garment(p)}</svg>`;
