// ONE place that defines how every share image (1200x630) looks: the newspaper style of the site.
// Both build_game_share.js (All pages + Top 5 / Scramble / Word Search) and build_share.js (Crosswords home + every puzzle)
// draw their images with this file, so the old coloured look cannot come back by re-running a script.
//
// Style (8 Dec 2026, matches the 7 Dec site design): white background, black ink, beige #F3F8EB soft fills, lime #D5F577 and green #058D69 highlights,
// clean 2px lines, Poppins SemiBold (English) and Noto Sans Georgian SemiBold capitals (Georgian) like the site titles,
// the Puzzles.ge logo card (puzzles-logo-card.svg) top left, a big two-line title on the left, one illustration on the right. Nothing else.
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");

const ROOT = path.join(__dirname, "..");
const FONT = (n) => "file://" + path.join(ROOT, "fonts", "paper", n);

const WHITE = "#FFFFFF", INK = "#1c1a17", BEIGE = "#F3F8EB", LIME = "#D5F577", GREEN = "#058D69";
const PAPER = WHITE, GREY = BEIGE; // old names, kept so other scripts that import them still work
const isKa = (s) => /[Ⴀ-ჿᲐ-Ჿ]/.test(s);

// the wobble filter from paper.js (kept only because site drawings may point to it)
const ROUGH = '<svg width="0" height="0" style="position:absolute"><filter id="kp-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2"/></filter>' +
  '<filter id="kp-rough-s" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.3"/></filter></svg>';

// the site logo card, the same file the header uses
const LOGO = "data:image/svg+xml;base64," + fs.readFileSync(path.join(ROOT, "puzzles-logo-card.svg")).toString("base64");

// each game's image sits on its game colour (8 Dec): background, title colour (same as the home page game cards), and the header logo card the site uses on that game
const THEMES = {
  crosswords: { bg: GREEN, fg: BEIGE, logo: "puzzles-logo-card-crosswords.svg", card: "crosswords" },
  top5: { bg: "#0059FF", fg: LIME, logo: "puzzles-logo-card-top5.svg", card: "top5" },
  scramble: { bg: "#BBBEFF", fg: "#0059FF", logo: "puzzles-logo-card-scramble.svg", card: "scramble" },
  wordsearch: { bg: "#FF6929", fg: LIME, logo: "puzzles-logo-card-wordsearch.svg", card: "wordsearch" },
  kvadrati: { bg: LIME, fg: "#FF6929", logo: "puzzles-logo-card-kvadrati.svg" },
  dribbling: { bg: "#8EE3D0", fg: "#0059FF", logo: "puzzles-logo-card-dribbling.svg" }, // დრიბლინგი / Dribble (17 Dec): mint + blue like its logo card; the picture is dribblingArt below // კვადრატი / Rondo (15 Dec): lime + orange like its logo card; the picture is kvadratiArt below
};
const svgUri = (f) => "data:image/svg+xml;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");

// ---------- The page around every image ----------
// title: array of lines (two lines; a single word stays on one line). art: html string for the right side.
function page({ title, art, artWidth, theme }) {
  const T = THEMES[theme] || { bg: WHITE, fg: INK };
  const logo = T.logo ? svgUri(T.logo) : LOGO;
  if (T.card) art = `<img src="${svgUri("img/cards/" + T.card + ".svg")}" style="display:block;height:380px;width:auto">`;
  // the main page images (title "Puzzles.ge") show the big logo card instead of a written title, and no small logo
  const isHome = title.length === 1 && title[0] === "Puzzles.ge";
  const ka = title.some(isKa);
  const size = ka ? 80 : 92;
  const family = ka ? '"Georgian Title","Poppins Title",sans-serif' : '"Poppins Title","Georgian Title",sans-serif';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Ranchers";src:url(${FONT("ranchers.woff2")})}
@font-face{font-family:"Georgian Title";unicode-range:U+10A0-10FF,U+1C90-1CBF,U+2D00-2D2F;src:url(${FONT("noto-sans-georgian-600-caps.woff2")})}
@font-face{font-family:"Georgian Caps";unicode-range:U+10A0-10FF,U+1C90-1CBF,U+2D00-2D2F;src:url(${FONT("noto-sans-georgian-600-caps.woff2")})}
@font-face{font-family:"FiraGO Title";src:url(${FONT("firago-bold.woff2")})}
@font-face{font-family:"Poppins";font-weight:500;src:url(${FONT("poppins-500.woff2")})}
@font-face{font-family:"Poppins Title";src:url(${FONT("poppins-600.woff2")})}
*{margin:0;box-sizing:border-box}
:root{--ink:${INK};--card:${PAPER};--sk-a:${GREY};--sk-b:${GREY};--display:"Ranchers","Georgian Caps","FiraGO Title",sans-serif}
body{width:1200px;height:630px;background:${T.bg};color:${T.fg};position:relative;overflow:hidden}
.brand{position:absolute;left:58px;top:36px;width:132px;height:auto;display:block}
h1 .logo{display:block;width:440px;height:auto}
h1{position:absolute;left:64px;top:50%;transform:translateY(-50%);font:400 ${size}px/${ka ? 1.2 : 1.08} ${family};letter-spacing:${ka ? ".02em" : "-.02em"};white-space:nowrap}
.art{position:absolute;right:64px;top:50%;transform:translateY(-50%);${artWidth ? "width:" + artWidth + "px;" : ""}}
.art svg{display:block;overflow:visible;fill:none;stroke:${INK};stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}
</style></head><body>${ROUGH}
${isHome ? "" : `<img class="brand" src="${logo}" alt="Puzzles.ge">`}
<h1>${isHome ? `<img class="logo" src="${LOGO}" alt="Puzzles.ge">` : title.join("<br>")}</h1>
<div class="art">${art}</div>
</body></html>`;
}

// ---------- Illustrations (clean 2px ink lines and flat colour fills, like the site) ----------
const GEO_FONT = "'Georgian Caps','Poppins Title',sans-serif";
const letterFont = (s) => (isKa(s) ? GEO_FONT : "'Poppins Title',sans-serif");

// five numbered circles with hatched bars
function top5Art() {
  const w = [350, 340, 290, 220, 150];
  // like the Top 5 game: found rows lime with a green number, empty rows beige
  let o = "";
  w.forEach((x, i) => {
    const y = 8 + i * 62, found = i < 2;
    o += `<circle cx="24" cy="${y + 24}" r="23" fill="${found ? GREEN : BEIGE}" stroke="none"/><text x="24" y="${y + 34}" text-anchor="middle" font-size="26" stroke="none" fill="${found ? LIME : INK}" style="font-family:'Poppins Title'">${i + 1}</text>`;
    o += `<rect x="64" y="${y + 4}" width="${x}" height="40" rx="8" fill="${found ? LIME : BEIGE}" stroke="none"/>`;
  });
  return `<svg width="440" height="322" viewBox="0 0 440 322">${o}</svg>`;
}

// four tilted letter tiles with a hard shadow, four dashed empty slots under them
function scrambleArt(letters) {
  const rot = [-4, 3, -2, 4, -3];
  const f = letterFont(letters);
  const n = [...letters].length, step = n > 4 ? 88 : 108, tw = n > 4 ? 76 : 92;
  let o = "";
  [...letters].forEach((ch, i) => {
    const x = 10 + i * step;
    o += `<g transform="rotate(${rot[i]} ${x + tw / 2} 52)"><rect x="${x}" y="4" width="${tw}" height="98" rx="12" fill="${BEIGE}" stroke="none"/>` +
      `<text x="${x + tw / 2}" y="${ch.match(/[Ⴀ-ჿ]/) ? 76 : 74}" text-anchor="middle" font-size="52" stroke="none" fill="${INK}" style="font-family:${f}">${ch}</text></g>`;
    o += `<rect x="${x}" y="142" width="${tw}" height="98" rx="12" stroke-dasharray="7 6" stroke-width="2"/>`;
  });
  return `<svg width="${10 + n * step + 4}" height="248" viewBox="0 0 ${10 + n * step + 4} 248">${o}</svg>`;
}

// 6x6 letter grid with a few grey highlighted cells
function wordsearchArt(rows, hits) {
  const c = 62, n = 6, p = 10, size = n * c + 2 * p;
  const f = letterFont(rows.join(""));
  const hit = new Set(hits.map((h) => h.join(",")));
  // like the Scout game: beige board, letters without boxes, found letters green with lime text
  let o = `<rect x="2" y="2" width="${size - 4}" height="${size - 4}" rx="14" fill="${BEIGE}" stroke="none"/>`;
  rows.forEach((r, ri) => [...r].forEach((ch, ci) => {
    const x = p + ci * c, y = p + ri * c, on = hit.has(ri + "," + ci);
    if (on) o += `<rect x="${x + 3}" y="${y + 3}" width="${c - 6}" height="${c - 6}" rx="10" fill="${GREEN}" stroke="none"/>`;
    o += `<text x="${x + c / 2}" y="${y + 42}" text-anchor="middle" font-size="28" stroke="none" fill="${on ? LIME : INK}" style="font-family:${f}">${ch}</text>`;
  }));
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${o}</svg>`;
}

// the real grid of one crossword, drawn like the crossword page of the site: squares that share their lines,
// a small bold number where a word starts, the first word shaded grey
function gridArt(grid) {
  const maxW = 440, maxH = 470;
  const cell = Math.floor(Math.min(maxW / grid.cols, maxH / grid.rows));
  const pad = 3, num = Math.max(9, Math.round(cell * 0.36));
  const hl = new Set(grid.first || []), nums = grid.nums || {};
  const sq = grid.cells.map(([r, c]) => `<rect x="${c * cell + pad}" y="${r * cell + pad}" width="${cell}" height="${cell}" fill="${hl.has(r + "," + c) ? LIME : WHITE}" stroke-width="2" stroke-linejoin="miter"/>`);
  const nn = Object.keys(nums).map((k) => { const [r, c] = k.split(",").map(Number); return `<text x="${c * cell + pad + 2.5}" y="${r * cell + pad + num + 1}" font-size="${num}" stroke="none" fill="${INK}" style="font-family:'Poppins',sans-serif;font-weight:500">${nums[k]}</text>`; });
  return `<svg width="${grid.cols * cell + 2 * pad}" height="${grid.rows * cell + 2 * pad}" viewBox="0 0 ${grid.cols * cell + 2 * pad} ${grid.rows * cell + 2 * pad}">${sq.join("")}${nn.join("")}</svg>`;
}

// ---------- Drawings that live in paper.js (read from the real site so they can never drift) ----------
function serve() {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml" };
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split("?")[0]);
    let f = path.join(ROOT, u);
    if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(srv)));
}

// returns { hero, all: {en:[4 svgs], ka:[4 svgs]} } drawn by the site's own paper.js
async function siteArt(browser) {
  const srv = await serve();
  const base = "http://127.0.0.1:" + srv.address().port;
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  const out = { all: {} };
  for (const [lang, url] of [["en", "/en/"], ["ka", "/"]]) {
    await page.goto(base + url, { waitUntil: "networkidle" });
    await page.waitForFunction(() => window.KPArt);
    out.all[lang] = await page.evaluate(() => ["hub:crosswords", "hub:top5", "hub:scramble", "hub:wordsearch"].map((t) => window.KPArt.feature(t).innerHTML));
    if (lang === "en") out.hero = await page.evaluate(() => window.KPArt.hero().innerHTML);
  }
  await page.close(); srv.close();
  return out;
}

// კვადრატი / Rondo: a 3x3 sliding board, white letter tiles on an off-white board, the last cell empty (15 Dec)
function kvadratiArt(word) {
  const ch = [...word], f = letterFont(word), t = 104, gap = 12, pad = 22, W = pad * 2 + t * 3 + gap * 2;
  let o = `<rect x="0" y="0" width="${W}" height="${W}" rx="26" fill="#F3F8EB" stroke="none"/>`;
  ch.slice(0, 8).forEach((c, i) => {
    const x = pad + (i % 3) * (t + gap), y = pad + Math.floor(i / 3) * (t + gap);
    o += `<rect x="${x}" y="${y + 4}" width="${t}" height="${t}" rx="16" fill="${INK}" opacity=".14" stroke="none"/>`;
    o += `<rect x="${x}" y="${y}" width="${t}" height="${t}" rx="16" fill="${i < 3 ? "#BBBEFF" : WHITE}" stroke="none"/>`;
    o += `<text x="${x + t / 2}" y="${y + t / 2 + (isKa(c) ? 20 : 19)}" text-anchor="middle" font-size="56" stroke="none" fill="${INK}" style="font-family:${f}">${c}</text>`;
  });
  return `<svg width="${W}" height="${W}" viewBox="0 0 ${W} ${W}">${o}</svg>`;
}
// დრიბლინგი / Dribble: the home card drawing, 2x2 off-white tiles with the blue ball and its line looping through all four (17 Dec)
function dribblingArt() {
  const t = 160, gap = 20, W = t * 2 + gap, c = (k) => t / 2 + k * (t + gap);
  let o = "";
  for (let i = 0; i < 4; i++) {
    const x = (i % 2) * (t + gap), y = Math.floor(i / 2) * (t + gap);
    o += `<rect x="${x}" y="${y + 6}" width="${t}" height="${t}" rx="28" fill="${INK}" opacity=".14" stroke="none"/><rect x="${x}" y="${y}" width="${t}" height="${t}" rx="28" fill="#F3F8EB" stroke="none"/>`;
  }
  o += `<path d="M${c(0)} ${c(0)}H${c(1)}V${c(1)}H${c(0)}" fill="none" stroke="#0059FF" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${c(0)}" cy="${c(0)}" r="40" fill="#0059FF" stroke="none"/>`;
  return `<svg width="${W}" height="${W + 6}" viewBox="0 0 ${W} ${W + 6}">${o}</svg>`;
}
// the four game drawings in a 2x2 grid (All pages)
// the four game cards of the home page (img/cards/*.svg on their game colour), 2 x 2
function allArt() {
  const CARDS = [["crosswords", "#058D69"], ["top5", "#0059FF"], ["scramble", "#BBBEFF"], ["wordsearch", "#FF6929"]];
  const uri = (n) => "data:image/svg+xml;base64," + fs.readFileSync(path.join(ROOT, "img", "cards", n + ".svg")).toString("base64");
  const cell = ([n, c]) => `<div style="width:250px;height:175px;border-radius:14px;background:${c} url(${uri(n)}) center / auto 78% no-repeat"></div>`;
  return `<div style="display:grid;grid-template-columns:repeat(2,250px);gap:18px;width:518px">${CARDS.map(cell).join("")}</div>`;
}
// one game card of the home page, big (every crossword puzzle uses the green Crosswords card)
function cardArt(name = "crosswords", color = "#058D69") {
  const uri = "data:image/svg+xml;base64," + fs.readFileSync(path.join(ROOT, "img", "cards", name + ".svg")).toString("base64");
  return `<div style="width:440px;height:308px;border-radius:24px;background:${color} url(${uri}) center / auto 78% no-repeat"></div>`;
}
// the crossword + ball + pencil drawing (Crosswords home)
function heroArt(svg) { return svg.replace("<svg", '<svg width="420" height="340"'); }

// ---------- Drawing the png ----------
async function render(browser, spec, out) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const tmp = path.join(os.tmpdir(), "kp_share_" + process.pid + ".html");
  fs.writeFileSync(tmp, page_(spec));
  await page.goto("file://" + tmp);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  // gap in pixels between the title and the picture (negative = they overlap)
  const measure = () => page.evaluate(() => { const h = document.querySelector("h1").getBoundingClientRect(), a = document.querySelector(".art").getBoundingClientRect(); return Math.round(a.left - h.right); });
  let gap = await measure();
  // a puzzle title (spec.words) breaks after the first word; if that runs into the picture, try the other places to break it and keep the best
  if (spec.words && spec.words.length > 2 && gap < 24) {
    let best = { gap, html: null };
    for (let k = 2; k < spec.words.length; k++) {
      const html = [spec.words.slice(0, k).join(" "), spec.words.slice(k).join(" ")].join("<br>");
      await page.evaluate((h) => { document.querySelector("h1").innerHTML = h; }, html);
      const g = await measure();
      if (g > best.gap) best = { gap: g, html };
    }
    await page.evaluate((h) => { if (h) document.querySelector("h1").innerHTML = h; }, best.html);
    gap = best.gap;
  }
  // last resort for very long Georgian words: one word per line (three lines) instead of a smaller title
  if (spec.words && spec.words.length >= 3 && spec.words.length <= 4 && gap < 24) {
    const before = await page.evaluate(() => document.querySelector("h1").innerHTML);
    await page.evaluate((h) => { document.querySelector("h1").innerHTML = h; }, spec.words.join("<br>"));
    const g = await measure();
    if (g > gap) gap = g; else await page.evaluate((h) => { document.querySelector("h1").innerHTML = h; }, before);
  }
  // the title keeps its size; if it still runs into the picture, the picture gets smaller (not below 55%)
  if (gap < 24) {
    await page.evaluate(() => { const a = document.querySelector(".art"); a.style.transformOrigin = "right center"; });
    const w = await page.evaluate(() => document.querySelector(".art").getBoundingClientRect().width);
    const f = Math.max(0.55, (w + gap - 24) / w);
    await page.evaluate((f) => { document.querySelector(".art").style.transform = "translateY(-50%) scale(" + f + ")"; }, f);
    gap = await measure();
  }
  // still too long (a few long Georgian titles): make the title a little smaller, step by step, not below 70%
  for (let k = 0.95; gap < 24 && k >= 0.7; k -= 0.05) {
    await page.evaluate((k) => { const h = document.querySelector("h1"); h.dataset.size = h.dataset.size || parseFloat(getComputedStyle(h).fontSize); h.style.fontSize = h.dataset.size * k + "px"; }, k);
    gap = await measure();
  }
  await page.screenshot({ path: out });
  await page.close(); fs.unlinkSync(tmp);
  return gap; // pixels between title and picture (negative = overlap)
}
const page_ = page;

module.exports = { ROOT, PAPER, INK, GREY, WHITE, BEIGE, LIME, GREEN, isKa, page, render, siteArt, top5Art, scrambleArt, wordsearchArt, kvadratiArt, dribblingArt, gridArt, allArt, heroArt, cardArt };
