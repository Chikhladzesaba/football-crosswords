(function(){var r=document.documentElement,d=function(){var q=window.devicePixelRatio||1,c=2;[2,4].some(function(s){if(Math.abs(s*q-Math.round(s*q))<1e-6){c=s;return true}});r.style.setProperty("--cs",c+"px")};d();window.addEventListener("resize",d);})(); /* crossword squares: whole device pixels where the screen scale allows, so lines stay even */
// Visual test: "newspaper" art direction with two skins (ink = black & white, color = retro).
// Loaded from nav.js on every page. Local test only, not pushed. To remove: delete the two lines at the top of nav.js.
(function () {
  const KA = document.documentElement.lang === "ka";
  const root = document.documentElement;
  const ink = "black";
  root.setAttribute("data-skin", "bw"); root.setAttribute("data-ink", ink);

  // ---------- Drawings (all original, simple ink line art; colours come from CSS variables) ----------
  const SP = (d, vb) => '<svg class="kp-art" viewBox="' + (vb || "0 0 48 48") + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
  const STAR4 = (x, y, s, f) => '<path transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M0-9L2.2-2.2 9 0 2.2 2.2 0 9-2.2 2.2-9 0-2.2-2.2z" fill="' + (f || "var(--sk-a)") + '"/>';
  const BALL = (cx, cy, r) => {
    const k = r / 17;
    return '<g transform="translate(' + cx + " " + cy + ") scale(" + k + ')"><circle r="17" fill="var(--card)"/><path d="M0-7l6 4.4-2.3 7h-7.4l-2.3-7z" fill="currentColor"/><path d="M0-7V-17M6-2.6L15-6M3.7 4.4L9 12M-3.7 4.4L-9 12M-6-2.6L-15-6"/></g>';
  };
  const ART = {
    ball: SP(BALL(24, 24, 17)),
    trophy: SP('<path d="M14 7h20v11a10 10 0 0 1-20 0z" fill="var(--sk-a)"/><path d="M14 10H7.5v3.5A6.5 6.5 0 0 0 14 20M34 10h6.5v3.5A6.5 6.5 0 0 1 34 20M24 28v7M13 42h22"/><path d="M18 35h12l1.5 6h-15z" fill="var(--sk-a)"/>' + STAR4(24, 16, .6, "var(--card)")),
    globe: SP('<circle cx="24" cy="24" r="16" fill="var(--sk-a)"/><path d="M8 24h32M24 8c-8 7-8 25 0 32M24 8c8 7 8 25 0 32M10 15.5q14 5 28 0M10 32.5q14-5 28 0"/>'),
    shirt: SP('<path d="M17 6.5L5.5 12.5l4.5 9 5-2.3V41h18V19.2l5 2.3 4.5-9L31 6.5q-1.8 5-7 5t-7-5z" fill="var(--sk-a)"/><path d="M21 21v20M27 21v20"/>'),
    medal: SP('<path d="M15 4l9 15 9-15M19 4l5 8.5L29 4"/><circle cx="24" cy="30" r="11.5" fill="var(--sk-a)"/><path d="M24 23.5l2 4.2 4.6.6-3.3 3.2.8 4.6-4.1-2.2-4.1 2.2.8-4.6-3.3-3.2 4.6-.6z" fill="var(--card)"/>'),
    smiley: SP('<circle cx="24" cy="24" r="18" fill="var(--sk-a)"/><path d="M17 19v4.5M31 19v4.5M14.5 28.5q9.5 10 19 0"/>'),
    sparkle: SP(STAR4(24, 24, 2.1)),
    pencil: SP('<g transform="rotate(40 24 24)"><path d="M19 6h10v26H19z" fill="var(--card)"/><path d="M19 32l5 10 5-10z" fill="var(--card)"/><path d="M21.8 37.5L24 42l2.2-4.5z" fill="currentColor"/><path d="M19 12h10" /><path d="M19 6V3.5h10V6" fill="var(--sk-a)"/></g>'),
    starman: SP('<path d="M24 4l5.4 11.5 12.3 1.6-9 8.6 2.3 12.4L24 32l-11 6.1 2.3-12.4-9-8.6 12.3-1.6z" fill="var(--sk-a)"/><path d="M14 20h8v4h-8zM26 20h8v4h-8zM22 21h4M18 29q6 4 12 0"/><path d="M18 38l-3 6h5M30 38l3 6h-5"/>', "0 0 48 48"),
  };
  const HERO = SP(
    // crossword grid
    '<g transform="translate(14 44)"><rect width="112" height="112" fill="var(--card)"/>' +
    [1, 2, 3, 4].map((i) => '<path d="M' + i * 22.4 + ' 0V112M0 ' + i * 22.4 + 'H112"/>').join("") +
    '<path d="M22.4 22.4h22.4v22.4H22.4zM67.2 0h22.4v22.4H67.2zM44.8 67.2h22.4v22.4H44.8zM89.6 44.8H112v22.4H89.6zM0 89.6h22.4V112H0z" fill="currentColor"/>' +
    '<rect width="112" height="112"/></g>' +
    // ball resting on the grid
    '<g transform="translate(150 118)"><circle r="42" fill="var(--card)"/><path d="M0-17.5l14.5 10.8-5.6 17.2H-8.9L-14.5-6.7z" fill="currentColor"/><path d="M0-17.5V-42M14.5-6.7L37-15M8.9 10.5L22 29M-8.9 10.5L-22 29M-14.5-6.7L-37-15"/>' +
    '</g>' +
    // pencil
    '<g transform="translate(252 26) rotate(24)"><rect x="0" y="0" width="15" height="92" fill="var(--sk-a)"/><path d="M5 0V92M10 6V92" stroke-width="1.2"/><path d="M0 92l7.5 20 7.5-20z" fill="var(--sk-a)"/><path d="M4.5 104h6"/><path d="M0 0v-14h15V0" fill="var(--sk-b)"/><path d="M0-5h15"/></g>' +
    // sparkles
    STAR4(206, 150, 1.2) + STAR4(30, 24, 1.2, "var(--sk-b)") + STAR4(236, 172, 0.8, "var(--sk-b)"),
    "0 0 278 210"
  );
  const SPOT = { International: "globe", "Champions League": "trophy", "Club football": "shirt", Legends: "medal" };
  // Big drawings for the highlighted card of each section (one per topic), built from the small icons above
  const inner = (n) => ART[n].replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const BIG = (n, x, y, s) => '<g transform="translate(' + x + " " + y + ") scale(" + s + ')" stroke-width="' + (3.2 / s).toFixed(2) + '">' + inner(n) + "</g>";
  const SQ = (x, y, fill) => '<rect x="' + x + '" y="' + y + '" width="22" height="22" fill="' + (fill ? "currentColor" : "var(--card)") + '" stroke-width="2.6"/>';
  const ROW = (x, y) => SQ(x, y, 0) + SQ(x + 22, y, 1) + SQ(x + 44, y, 0) + SQ(x + 66, y - 22, 0) + SQ(x + 66, y, 0);
  const FEAT = {
    International: BIG("globe", 82, 14, 3.3) + '<ellipse cx="150" cy="104" rx="128" ry="34" transform="rotate(-18 150 104)" stroke-width="2" stroke-dasharray="3 9"/>' + BALL(244, 150, 22) + STAR4(40, 36, 1.2) + STAR4(262, 52, 1.2, "var(--sk-b)") + ROW(14, 176),
    "Champions League": BIG("trophy", 78, 8, 3.7) + BALL(244, 164, 22) + STAR4(40, 40, 1.2) + STAR4(258, 48, 1.2, "var(--sk-b)") + STAR4(50, 120, 0.8, "var(--sk-b)") + ROW(14, 176),
    "Club football": BIG("shirt", 80, 10, 3.5) + BALL(244, 160, 22) + STAR4(40, 44, 1.2) + STAR4(262, 60, 1.2, "var(--sk-b)") + ROW(14, 176),
    Legends: BIG("medal", 80, 10, 3.6) + STAR4(40, 40, 1.2) + STAR4(258, 44, 1.2, "var(--sk-b)") + STAR4(250, 150, 0.8) + STAR4(46, 130, 0.8, "var(--sk-b)") + BALL(236, 176, 18) + ROW(14, 176),
  };
  // Zidane card: the "roulette" spin (ball with two curved arrows around it), a number 10 and a small crossword row
  FEAT.zidane = BALL(150, 98, 48) +
    '<path d="M99 56A68 68 0 0 0 99 140" stroke-width="3.2"/><path d="M84 133L99 141L92 155" stroke-width="3.2"/>' +
    '<path d="M201 140A68 68 0 0 0 201 56" stroke-width="3.2"/><path d="M216 63L201 55L208 41" stroke-width="3.2"/>' +
    '<ellipse cx="150" cy="166" rx="50" ry="7" stroke-width="2" stroke-dasharray="3 7"/>' +
    '<circle cx="250" cy="40" r="22" stroke-width="3"/>' + '<text x="250" y="48" text-anchor="middle" font-size="22" stroke="none" fill="currentColor" style="font-family:var(--display);font-weight:400">10</text>' +
    STAR4(40, 40, 1.2) + STAR4(264, 138, 1.2, "var(--sk-b)") + STAR4(40, 130, 0.8, "var(--sk-b)") + ROW(14, 186);
  // Manchester United card: the Red Devils' pitchfork, a ball, sparkles and a small crossword row
  FEAT.united = '<path d="M114 78V46M186 78V46M150 90V34" stroke-width="3.4"/>' +
    '<path d="M106 48l8-16 8 16zM178 48l8-16 8 16zM142 36l8-16 8 16z" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M114 78q0 16 36 16q36 0 36-16" stroke-width="3.4"/>' +
    '<path d="M150 94V182" stroke-width="3.6"/><path d="M138 182h24" stroke-width="3.6"/>' +
    BALL(240, 150, 22) + STAR4(40, 40, 1.2) + STAR4(262, 48, 1.2, "var(--sk-b)") + STAR4(52, 120, 0.8, "var(--sk-b)") + ROW(14, 186);
  // Champions League 2010s card: a ball inside a ring of stars (the competition's "starball" idea) and a "2010s" tag
  FEAT.ucl2010s = BALL(150, 82, 36) + '<ellipse cx="150" cy="82" rx="84" ry="56" stroke-width="2" stroke-dasharray="3 9"/>' + STAR4(150, 26, 1.2, "var(--sk-a)") + STAR4(209, 42, 0.8, "var(--sk-b)") + STAR4(234, 82, 1.2, "var(--sk-a)") + STAR4(209, 122, 0.8, "var(--sk-b)") + STAR4(150, 138, 1.2, "var(--sk-a)") + STAR4(91, 122, 0.8, "var(--sk-b)") + STAR4(66, 82, 1.2, "var(--sk-a)") + STAR4(91, 42, 0.8, "var(--sk-b)") +
    '<rect x="116" y="164" width="86" height="28" rx="14" stroke-width="3"/><text x="159" y="184" text-anchor="middle" font-size="19" stroke="none" fill="currentColor" style="font-family:var(--display);font-weight:400">2010s</text>' + ROW(14, 190);
  // Big drawings for the "All" page: one per game
  const TXT = (x, y, t, size, extra) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" stroke="none" fill="currentColor" style="font-family:var(--display);font-weight:700"' + (extra || "") + ">" + t + "</text>";
  const GRID4 = () => {
    let o = '<g transform="translate(46 30) scale(1.55)">';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o += SQ(c * 22, r * 22, ["0,3", "1,1", "2,2", "3,0"].includes(r + "," + c));
    return o + '</g>';
  };
  const STAIRS = () => {
    let o = "";
    [112, 94, 78, 64, 52].forEach((h, i) => { const x = 40 + i * 42; o += '<rect x="' + x + '" y="' + (190 - h) + '" width="38" height="' + h + '" fill="' + (i ? "var(--card)" : "var(--sk-a)") + '"/>' + TXT(x + 19, 190 - h + 30, i + 1, 26); });
    return o + '<path d="M26 190h232" stroke-width="2.6"/>';
  };
  const TILES = () => {
    const L = KA ? ["ს", "ი", "მ", "ე"] : ["S", "E", "M", "I", "S"], rot = [-9, 6, -4, 8, -7], dy = [6, -8, 4, -6, 8];
    const w = 46, gap = 8, x0 = 150 - (L.length * (w + gap) - gap) / 2;
    return L.map((ch, i) => { const x = x0 + i * (w + gap) + w / 2, y = 112 + dy[i]; return '<g transform="translate(' + x + " " + y + ") rotate(" + rot[i] + ')"><rect x="-23" y="-27" width="46" height="54" fill="' + (i === 2 ? "var(--sk-a)" : "var(--card)") + '"/>' + TXT(0, 12, ch, 34) + "</g>"; }).join("") +
      '<path d="M58 54q92-42 184 0l-15-14M242 174q-92 42-184 0l15 14" stroke-width="2.4"/>';
  };
  const SEARCH = () => {
    const rows = KA ? ["ბგდვზ", "თკლნო", "მესიპ", "ჟრსტუ", "ფქღყშ"] : ["KDPUO", "ZRQAT", "MESSI", "BXHLV", "WYCJF"], hit = KA ? 4 : 5, c = 30, x0 = 38, y0 = 28;
    let o = '<rect x="' + x0 + '" y="' + y0 + '" width="' + 5 * c + '" height="' + 5 * c + '" fill="var(--card)"/>';
    for (let i = 1; i < 5; i++) o += '<path d="M' + (x0 + i * c) + " " + y0 + "v" + 5 * c + "M" + x0 + " " + (y0 + i * c) + "h" + 5 * c + '" stroke-width="1"/>';
    rows.forEach((r, ri) => [...r].forEach((ch, ci) => { o += TXT(x0 + ci * c + c / 2, y0 + ri * c + 21, ch, 19); }));
    o += '<rect x="' + (x0 + 1) + '" y="' + (y0 + 2 * c + 3) + '" width="' + (hit * c - 2) + '" height="' + (c - 6) + '" rx="12" fill="none" stroke-width="2.6"/>';
    return o + '<circle cx="222" cy="150" r="30" fill="var(--card)" stroke-width="3"/><circle cx="222" cy="150" r="23"/><rect x="250" y="146" width="36" height="9" rx="4.5" fill="var(--card)" transform="rotate(45 250 150)"/>' + STAR4(262, 42, 1.2, "var(--sk-b)") + STAR4(30, 190, 0.8, "var(--sk-b)");
  };
  Object.assign(FEAT, {
    "hub:crosswords": GRID4() + BIG("pencil", 176, 46, 2.9) + BALL(256, 176, 20) + STAR4(272, 40, 1.2, "var(--sk-b)") + STAR4(28, 20, 1.2),
    "hub:top5": STAIRS() + BIG("trophy", 36, 6, 1.45) + BALL(276, 172, 17) + STAR4(268, 40, 1.2) + STAR4(150, 40, 0.8, "var(--sk-b)"),
    "hub:scramble": TILES() + STAR4(36, 48, 0.8, "var(--sk-b)") + STAR4(264, 188, 1.2),
    "hub:wordsearch": SEARCH(),
  });
  let HERO_NEW = "";
  // NEW-ART-START (6 Dec): section drawings redrawn in the style of the new game cards: chunky shapes, cream + one accent colour, thick ink outline, no sparkles
  {
    const C = "#F3F8EB", A = "var(--sk-a)", O = ' stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"';
    const STARP = (cx, cy, R, fill, extra) => { let d = ""; for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? R * 0.45 : R; d += (i ? "L" : "M") + (cx + r * Math.cos(a)).toFixed(1) + " " + (cy + r * Math.sin(a)).toFixed(1); } return '<path d="' + d + 'Z" fill="' + fill + '"' + (extra || "") + "/>"; };
    const T = (x, y, t, s, fill, extra) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + s + '" fill="' + fill + '"' + (extra || ' stroke="none"') + ' style="font-family:var(--display);font-weight:700">' + t + "</text>";
    const NB = (cx, cy, r) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + C + '"' + O + '/><path transform="translate(' + cx + " " + cy + ") scale(" + (r / 17) + ')" d="M0-7l6 4.4-2.3 7h-7.4l-2.3-7z" fill="currentColor" stroke="none"/>';
    const TUBE = (d) => '<path class="w22" d="' + d + '" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path class="w12" d="' + d + '" stroke="' + A + '" stroke-linecap="round" stroke-linejoin="round"/>';
    const NEWKEYS = ["International", "Champions League", "Club football", "Legends", "zidane", "united", "ucl2010s"];
    Object.assign(FEAT, {
      International: '<circle cx="150" cy="96" r="66" fill="' + C + '"/>' +
        '<path d="M108 58c14-10 34-8 40 4 5 10-6 16-2 28 4 12-10 20-22 14-12-6-6-18-16-22-10-4-10-18 0-24z" fill="' + A + '"/>' +
        '<path d="M172 108c10-6 26-2 30 10 3 10-6 24-18 26-10 2-16-8-14-18 1-8-6-12 2-18z" fill="' + A + '"/><path d="M176 52c8-4 18 0 18 8s-10 10-16 6-8-10-2-14z" fill="' + A + '"/>' +
        '<circle cx="150" cy="96" r="66" fill="none"' + O + '/><path d="M150 162v16"' + O + '/><rect x="110" y="178" width="80" height="16" rx="8" fill="' + C + '"' + O + "/>",
      "Champions League": '<path d="M104 46H84v12c0 16 12 26 26 26M196 46h20v12c0 16-12 26-26 26"' + O + ' class="w7"/>' +
        '<path d="M104 30h92v40c0 30-20 50-46 50s-46-20-46-50z" fill="' + A + '"' + O + "/>" + STARP(150, 68, 16, C) +
        '<rect x="140" y="120" width="20" height="24" fill="' + A + '"' + O + '/><rect x="112" y="144" width="76" height="20" rx="4" fill="' + C + '"' + O + '/><rect x="98" y="164" width="104" height="26" rx="4" fill="' + C + '"' + O + "/>",
      "Club football": '<path d="M118 26L82 44 64 84l32 12 8-16v104h92V80l8 16 32-12-18-40-36-18c-6 14-18 22-32 22s-26-8-32-22z" fill="' + A + '"' + O + "/>" +
        '<path d="M124 26c6 12 15 18 26 18s20-6 26-18z" fill="' + C + '"' + O + "/>" + T(150, 152, "10", 60, C, O + ' paint-order="stroke"'),
      Legends: '<path d="M110 14h26l26 80h-26z" fill="' + A + '"' + O + '/><path d="M190 14h-26l-26 80h26z" fill="' + C + '"' + O + "/>" +
        '<circle cx="150" cy="134" r="50" fill="' + A + '"' + O + '/><circle cx="150" cy="134" r="34" fill="' + C + '"' + O + "/>" + STARP(150, 136, 20, A, O + ' class="w4"'),
      zidane: '<path d="M84 64A76 76 0 0 0 92 150M216 136A76 76 0 0 0 208 50" stroke="' + A + '" class="w12" stroke-linecap="round"/>' +
        '<path d="M74 140l22 22 6-30zM226 60l-22-22-6 30z" fill="' + A + '"/>' + NB(150, 100, 50) +
        '<circle cx="246" cy="168" r="24" fill="' + A + '"' + O + "/>" + T(246, 177, "10", 24, "currentColor"),
      united: TUBE("M104 50V80q0 24 46 24t46-24V50M150 104V36M150 104V188") +
        '<path d="M92 56l12-34 12 34zM184 56l12-34 12 34zM138 42l12-34 12 34z" fill="' + A + '"' + O + "/>",
      ucl2010s: '<circle cx="150" cy="88" r="62" fill="' + C + '"' + O + "/>" + STARP(150, 88, 16, A, O + ' class="w4"') +
        [0, 72, 144, 216, 288].map((a) => STARP(150 + 38 * Math.cos((a - 90) * Math.PI / 180), 88 + 38 * Math.sin((a - 90) * Math.PI / 180), 11, A, O + ' class="w3"')).join("") +
        '<rect x="102" y="164" width="96" height="34" rx="17" fill="' + A + '"' + O + "/>" + T(150, 188, "2010s", 21, "currentColor"),
      "hub:crosswords": '<image href="/img/cards/crosswords.svg?v=9" x="50" y="10" width="200" height="190"/>',
      "hub:top5": '<image href="/img/cards/top5.svg?v=7" x="50" y="10" width="200" height="190"/>',
      "hub:scramble": '<image href="/img/cards/scramble.svg?v=7" x="40" y="10" width="220" height="190"/>',
      "hub:wordsearch": '<image href="/img/cards/wordsearch.svg?v=7" x="50" y="10" width="200" height="190"/>',
    });
    // daily card drawing in the same style: grid of separate squares, ball, pencil
    {
      let g = "";
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const dark = ["0,3", "1,1", "2,2", "3,0"].includes(r + "," + c); g += '<rect x="' + (18 + c * 29) + '" y="' + (44 + r * 29) + '" width="25" height="25" rx="3" fill="' + (dark ? "currentColor" : C) + '" stroke="none"/>'; }
      HERO_NEW = '<svg class="kp-art" viewBox="0 0 278 210" width="278" height="210" fill="none" aria-hidden="true"><g class="kp-new">' + g + NB(170, 150, 34) +
        '<g transform="translate(250 14) rotate(30)"><rect x="0" y="-20" width="24" height="22" rx="5" fill="' + C + '"' + O + '/><rect x="0" y="0" width="24" height="104" fill="' + A + '"' + O + '/><path d="M0 104l12 30 12-30z" fill="' + C + '"' + O + '/><path d="M8 124l4 10 4-10z" fill="currentColor"/></g></g></svg>';
    }
    NEWKEYS.forEach((k) => { FEAT[k] = '<g class="kp-new">' + FEAT[k] + "</g>"; });
  }
  // NEW-ART-END
  window.KPArt = {
    feature: (topic) => { const d = document.createElement("span"); d.className = "kp-feat-art"; d.innerHTML = SP(FEAT[topic] || "", "0 0 300 210"); return d; },
    spot: (n) => { const s = document.createElement("span"); s.className = "kp-spot"; s.innerHTML = ART[n] || ""; return s; },
    spotFor: (topic) => window.KPArt.spot(SPOT[topic]),
    hero: () => { const d = document.createElement("div"); d.className = "kp-hero"; d.innerHTML = HERO_NEW || HERO; return d; },
    art: ART,
  };

  // ---------- Rough-pencil filters (make straight SVG strokes wobble a little) ----------
  const defs = document.createElement("div");
  defs.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  defs.setAttribute("aria-hidden", "true");
  defs.innerHTML = '<svg width="0" height="0"><filter id="kp-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2"/></filter>' +
    '<filter id="kp-rough-s" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.3"/></filter></svg>';
  document.body.insertBefore(defs, document.body.firstChild);

  // ---------- Masthead (newspaper nameplate), hidden by CSS on crossword puzzle pages and on phones ----------
  const home = new URL(".", document.currentScript.src).href + (KA ? "" : "en/");
  const now = new Date();
  const KA_MONTHS = ["იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი", "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი"];
  const date = KA ? now.getFullYear() + " წლის " + now.getDate() + " " + KA_MONTHS[now.getMonth()]
    : now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const STARBALL = '<svg class="kp-art kp-starball" viewBox="0 0 39 39" aria-hidden="true"><circle cx="19.5" cy="19.5" r="18.5" fill="#fff"/><path d="M30.1503 3.23955C35.8592 7.03473 39.3667 13.7024 38.9684 20.5044C38.3647 30.804 29.3719 39.4781 18.6474 38.9796C7.29207 38.4499 -1.3751 27.8216 0.181767 16.8636C1.48218 7.7076 9.57858 0.328203 19.0843 0.00953235C22.9867 -0.121489 26.9402 1.10545 30.1515 3.23955H30.1503ZM15.7629 10.2947C15.6994 10.2148 15.6358 9.75398 15.6188 9.62407C15.4554 8.38825 15.3839 7.09247 15.2648 5.84776C15.2024 5.19932 15.1672 4.49202 15.0741 3.85246C15.056 3.7281 15.0628 3.556 14.9391 3.49271C13.498 5.65234 12.2668 7.943 11.0413 10.2259C10.8608 10.5612 10.8415 10.8521 10.4058 10.9609C10.0052 11.0609 9.53092 11.1019 9.11447 11.1863C8.19986 11.3729 7.29094 11.5872 6.38201 11.7837C5.47308 11.9802 4.51422 12.1301 3.60642 12.4055L3.63025 12.5498C5.1179 13.4115 6.59647 14.282 8.09774 15.1214C8.30766 15.2391 8.62199 15.3624 8.80468 15.4945C8.98738 15.6266 8.93404 15.7565 8.86823 15.9464C8.38369 17.3532 7.6949 18.8589 7.12299 20.2501C6.86427 20.8775 6.53293 21.5315 6.30938 22.1666C6.2674 22.2854 6.20952 22.4109 6.2413 22.5386C6.26513 22.5597 6.45917 22.4486 6.49435 22.4275C6.76101 22.2699 7.06399 22.0378 7.32611 21.8579C8.93518 20.7487 10.5215 19.5928 12.1102 18.4536C12.3485 18.2826 12.6696 17.9795 12.9079 17.8496C12.9953 17.8018 13.094 17.7496 13.195 17.7951L18.8528 21.1984C18.8869 21.2106 18.9277 21.2173 18.9504 21.1839C19.0106 21.094 18.8562 20.5899 18.8188 20.4589C18.4318 19.0743 17.9734 17.6985 17.557 16.3206C17.4662 16.0208 17.1711 15.3191 17.1677 15.0515C17.1643 14.7472 17.6523 14.5352 17.8815 14.3719C19.7493 13.0362 21.6262 11.696 23.5042 10.3724C23.5768 10.3214 23.9739 10.1326 23.6528 10.0893C23.0503 10.0094 22.1368 10.1448 21.5047 10.1715C20.109 10.2303 18.7133 10.2836 17.3175 10.3569C16.9567 10.3758 16.3235 10.5035 15.991 10.4313C15.9649 10.4257 15.7754 10.3114 15.7629 10.2958V10.2947ZM35.2896 20.561C35.5415 20.2823 34.8777 20.42 34.7495 20.4444C32.8522 20.7975 30.9742 21.2772 29.0814 21.6547C28.6877 21.698 28.6264 21.617 28.5027 21.2772C27.8729 19.5428 27.3975 17.6708 26.8108 15.9109C26.7745 15.8032 26.7359 15.65 26.6848 15.5556C26.6031 15.4057 26.5453 15.5789 26.4976 15.6677C26.2457 16.133 26.0221 16.7059 25.8043 17.1967C25.3004 18.3314 24.8102 19.4762 24.328 20.6199C24.0965 21.1684 23.8888 21.8701 23.6256 22.3798C23.4962 22.6285 23.3895 22.6629 23.124 22.7407C22.3921 22.9538 21.6534 23.1326 20.9215 23.3513C19.3215 23.8299 17.7158 24.3229 16.1374 24.8681C16.0239 24.907 15.3953 25.1201 15.3612 25.1723C15.334 25.2134 15.3453 25.2334 15.376 25.2667C15.3975 25.29 15.6676 25.3811 15.7278 25.4011C17.8656 26.1017 20.0534 26.7024 22.2196 27.3209C22.4942 27.4308 22.4216 27.5551 22.3535 27.7861C22.1822 28.3613 21.9348 28.9964 21.7271 29.5671C21.0508 31.4292 20.2985 33.2668 19.6018 35.1222L19.5893 35.3887C19.6222 35.4231 19.9524 35.1466 19.9978 35.11C21.92 33.5266 23.781 31.7056 25.5966 30.0024C25.9688 29.6537 26.4148 29.1629 26.7915 28.8576C26.9742 28.7099 27.0684 28.7177 27.2942 28.7665C28.1192 28.9464 29.1427 29.3217 29.9733 29.5771C30.7166 29.8058 31.4519 30.0801 32.1986 30.2999C32.3052 30.331 32.8556 30.4976 32.9112 30.4576C33.0054 30.3888 32.8317 30.0745 32.7932 29.9846C32.1725 28.5689 31.402 27.1343 30.7132 25.743C30.6156 25.5454 30.3954 25.3244 30.5577 25.0946C31.7866 23.9287 32.9963 22.7462 34.215 21.5703C34.5497 21.2472 34.9866 20.903 35.2941 20.5644L35.2896 20.561Z" fill="#1F1E1B"/></svg>'; // new ball illustration (6 Dec); 8 Dec black ball with white stars
  const NEWPEN = '<svg class="kp-art kp-newpen" viewBox="0 0 40 40" aria-hidden="true" style="color:#0059FF"><path d="M3.2 36.4C4.6 32.4 6.4 28.2 9.2 23.7C12.1 20.2 15 17.6 17.9 14.6C21.3 11.1 24.6 8.3 27.7 5.1C28.5 4.3 29.5 4.3 30.3 5.1L35.1 10C35.9 10.8 35.9 11.8 35.1 12.6C32.9 14.9 30.6 17.1 28.1 19.8C24.6 23.9 20.4 27.4 17.1 31C13 33.6 8.6 35.4 4.2 37C3.5 37.2 3 36.9 3.2 36.4ZM28.9 7.7C25.3 11.2 20.6 15.6 15.3 20.9C14.7 21.5 15.5 22.3 16.1 21.7C21.4 16.6 26.1 12.2 29.8 8.6C30.4 8 29.5 7.1 28.9 7.7Z" fill="currentColor" fill-rule="evenodd"/></svg>'; // new pencil illustration, same flat style (6 Dec)
  const mast = document.createElement("header");
  mast.className = "kp-mast";
  mast.innerHTML = '<div class="kp-mast-strip"></div>' + // the colour and language switches sit in this strip (placed by CSS)
    '<div class="kp-mast-grid"><div class="kp-cell kp-cell-l"><span class="kp-date kp-tag">' + (KA ? "საფეხბურთო თამაშები" : "Football games") + '</span><span class="kp-ballwrap">' + STARBALL + "</span></div>" +
    '<a class="kp-name" href="' + home + '"><span class="kp-logo-wrap kp-logo-card"><img class="kp-logo" src="/puzzles-logo-card' + ({ crosswords: "-crosswords", top5: "-top5", scramble: "-scramble", wordsearch: "-wordsearch", kvadrati: "-kvadrati", dribbling: "-dribbling" }[document.documentElement.dataset.page === "info" ? "" : document.documentElement.dataset.game] || "") + '.svg?v=2" alt="Puzzles.ge" width="149" height="113"></span></a>' +
    '<div class="kp-cell kp-cell-r"><span class="kp-date">' + date + '</span><span class="kp-row"><span class="kp-pen">' + NEWPEN + '</span><span class="kp-est">Est. 2026</span></span></div></div>';
  // BALL-START
  // The ball in the masthead: click it and it drops, bounces slowly around the window; click (catch) it and it flies back to its place.
  const SITE = new URL(".", document.currentScript.src).href; // site root, for the link to the ball game
  const BALL_TEXT = KA_LANG() ? { q: "შეამოწმებ, რამდენ ხანს შეინარჩუნებ ბურთს ჰაერში?", yes: "კი, ვითამაშებ", no: "სხვა დროს", url: SITE + "burtis-kontroli/" }
                              : { q: "Want to test how long you can keep the ball in the air?", yes: "Yes, let's play", no: "Maybe later", url: SITE + "ball-test/" };
  function KA_LANG() { return document.documentElement.lang === "ka"; }
  // Every time the ball falls, ask whether the person wants to play the ball game (Yes or No is not remembered, Saba 7 Dec).
  function kpBallAsk() {
    if (document.querySelector(".kp-ballask")) return;
    const box = document.createElement("div"); box.className = "kp-ballask"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", BALL_TEXT.q);
    box.innerHTML = "<p></p><div><a class=\"yes\" href=\"" + BALL_TEXT.url + "\">" + BALL_TEXT.yes + "</a><button type=\"button\" class=\"no\">" + BALL_TEXT.no + "</button></div>";
    box.querySelector("p").textContent = BALL_TEXT.q;
    const close = () => { box.remove(); document.removeEventListener("keydown", esc); };
    const esc = (e) => { if (e.key === "Escape") close(); };
    const track = (answer) => { if (window.kpTrack) kpTrack("ball_prompt", { answer: answer, site_lang: KA_LANG() ? "ka" : "en", transport_type: "beacon" }); }; // "beacon" so the event still gets sent when the page changes
    box.querySelector(".yes").addEventListener("click", () => track("yes"));
    box.querySelector(".no").addEventListener("click", () => { track("no"); close(); });
    document.addEventListener("keydown", esc);
    document.body.appendChild(box);
  }
  function kpBall(mast, KA) {
    const cell = mast.querySelector(".kp-cell-l"), svg = cell && cell.querySelector("svg");
    if (!svg || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    // Only the ball is clickable, not the whole box
    svg.setAttribute("role", "button"); svg.setAttribute("tabindex", "0"); svg.style.cursor = "pointer";
    svg.setAttribute("aria-label", KA ? "ბურთის ჩამოგდება" : "Drop the ball");
    let ball = null, raf = 0, asked = false;
    const G = 900, BOUNCE = 0.8; // gravity (px/s2) and how much speed is kept after each bounce: low numbers = slow, soft bounces
    function drop() {
      if (ball) return;
      asked = false; // ask again on every drop
      const r = svg.getBoundingClientRect(), size = r.width;
      ball = svg.cloneNode(true);
      ball.removeAttribute("class"); ball.setAttribute("class", "kp-art kp-ball-fly");
      ball.style.cssText = "position:fixed;left:0;top:0;width:" + size + "px;height:" + size + "px;z-index:99999;cursor:grab;color:" + getComputedStyle(svg).color + ";touch-action:none;will-change:transform";
      document.body.appendChild(ball); svg.style.visibility = "hidden";
      let x = r.left, y = r.top, vx = (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 70), vy = -380, rot = 0, last = performance.now();
      const draw = () => { ball.style.transform = "translate(" + x + "px," + y + "px) rotate(" + rot + "deg)"; };
      draw();
      const tick = (t) => {
        const dt = Math.min(0.034, (t - last) / 1000); last = t;
        const floor = window.innerHeight - size - 4, right = window.innerWidth - size;
        vy += G * dt; y += vy * dt; x += vx * dt; rot += vx * dt * 1.4;
        if (y >= floor) { if (!asked) { asked = true; kpBallAsk(); } y = floor; vy = -vy * BOUNCE; vx *= 0.92; if (Math.abs(vy) < 90) vy = 0; }
        if (x <= 0) { x = 0; vx = Math.abs(vx) * 0.8; } else if (x >= right) { x = right; vx = -Math.abs(vx) * 0.8; }
        draw();
        if (y >= floor && vy === 0 && Math.abs(vx) < 8) return; // resting on the bottom of the window until it is caught
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      const caught = (e) => {
        e.preventDefault(); e.stopPropagation(); cancelAnimationFrame(raf);
        const home = svg.getBoundingClientRect(), b = ball; ball = null;
        b.style.cursor = "default";
        b.style.transition = "transform .55s cubic-bezier(.2,.8,.25,1)";
        b.style.transform = "translate(" + home.left + "px," + home.top + "px) rotate(" + (Math.round(rot / 360) * 360) + "deg)";
        setTimeout(() => { b.remove(); svg.style.visibility = ""; }, 580);
      };
      ball.addEventListener("pointerdown", caught);
    }
    svg.addEventListener("click", drop);
    svg.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); drop(); } });
  }
  // BALL-END

  // MENU-START
  // Phone header: the ball (bounces on click) and a burger button. The burger opens a full-screen menu with the game tabs, colour dots and language switch.
  function kpMenu(KA) {
    const top = document.querySelector(".topbar"); if (!top) return;
    const root = document.documentElement;
    let btn = top.querySelector(".kp-burger"), ov = document.querySelector(".kp-menu"), pb = top.querySelector(".kp-pball");
    if (!btn) {
      const grp = document.createElement("span"); grp.className = "kp-phone-actions";
      pb = document.createElement("span"); pb.className = "kp-pball"; pb.innerHTML = '<span class="kp-cell kp-cell-l"><span class="kp-ballwrap">' + STARBALL + "</span></span>";
      btn = document.createElement("button"); btn.type = "button"; btn.className = "kp-burger"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", KA ? "მენიუ" : "Menu");
      const SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
      btn.innerHTML = SV.replace("<svg ", '<svg class="kp-bg-open" ') + '<path d="M3.4 6.6l17.1-.3M3.6 12.2l16.8.2M3.4 17.8l17-.3"/></svg>' + SV.replace("<svg ", '<svg class="kp-bg-close" ') + '<path d="M5.3 5.5l13.4 13.1M18.6 5.3L5.4 18.7"/></svg>';
      grp.append(pb, btn); top.appendChild(grp);
      ov = document.createElement("div"); ov.className = "kp-menu"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", KA ? "მენიუ" : "Menu");
      const nav = document.createElement("nav"); nav.className = "kp-menu-nav";
      document.querySelectorAll(".games-nav a").forEach((a) => nav.appendChild(a.cloneNode(true)));
      nav.innerHTML = nav.innerHTML.replace(/kpi-/g, "kpm-"); // own mask ids: the desktop menu copy is hidden on phones, which made the Scout icon show as a plain square
      const tools = document.createElement("div"); tools.className = "kp-menu-tools";
      ov.append(nav, tools); document.body.appendChild(ov);
    }
    const tools = ov.querySelector(".kp-menu-tools");
    const mq = window.matchMedia("(max-width: 640px)");
    const place = () => {
      const skin = document.querySelector(".kp-skin"), lang = document.querySelector(".lang-switch"), tr = top.querySelector(".top-right");
      if (mq.matches) { if (skin && skin.parentNode !== tools) tools.appendChild(skin); if (lang && lang.parentNode !== tools) tools.appendChild(lang); }
      else if (tr) { if (skin && skin.parentNode !== tr) tr.insertBefore(skin, tr.firstChild); if (lang && lang.parentNode !== tr) tr.appendChild(lang); }
    };
    const set = (open) => { root.classList.toggle("kp-menu-open", open); btn.setAttribute("aria-expanded", String(open)); btn.setAttribute("aria-label", open ? (KA ? "დახურვა" : "Close") : (KA ? "მენიუ" : "Menu")); };
    btn.addEventListener("click", () => set(!root.classList.contains("kp-menu-open")));
    ov.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
    mq.addEventListener("change", () => { place(); set(false); });
    place();
    kpBall(top, KA);
  }
  // MENU-END
  document.body.insertBefore(mast, document.body.firstChild);
  kpBall(mast, KA);
  kpDot(mast);
  // DOT-START
  // The blue dot in the desktop logo: click it and it drops and bounces inside the logo box (like the ball does in the window); click it again and it slides back.
  function kpDot(mast) {
    const dot = mast.querySelector(".kp-dot"), box = mast.querySelector(".kp-name");
    if (!dot || !box || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const G = 900, BOUNCE = 0.65; // gravity (px/s2) and how much speed is kept after each bounce
    let raf = 0, out = false;
    function drop() {
      const d = dot.getBoundingClientRect(), b = box.getBoundingClientRect(), cs = getComputedStyle(box);
      const bl = parseFloat(cs.borderLeftWidth) || 0, br = parseFloat(cs.borderRightWidth) || 0;
      // how far the dot may move each way so it stays inside the box (inside its side lines)
      const minX = b.left + bl - d.left, maxX = b.right - br - d.right, floor = b.bottom - d.bottom;
      let x = 0, y = 0, vx = (Math.random() < .5 ? -1 : 1) * (120 + Math.random() * 120), vy = -260, last = performance.now();
      out = true; dot.classList.add("is-out");
      const tick = (t) => {
        const dt = Math.min(0.034, (t - last) / 1000); last = t;
        vy += G * dt; y += vy * dt; x += vx * dt;
        if (y >= floor) { y = floor; vy = -vy * BOUNCE; vx *= 0.9; if (Math.abs(vy) < 60) vy = 0; }
        if (x <= minX) { x = minX; vx = Math.abs(vx) * 0.8; } else if (x >= maxX) { x = maxX; vx = -Math.abs(vx) * 0.8; }
        if (y >= floor && vy === 0) vx *= 0.94; // rolls to a stop on the bottom line
        dot.style.transform = "translate(" + x + "px," + y + "px)";
        if (y >= floor && vy === 0 && Math.abs(vx) < 5) return; // resting until it is clicked again
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    function back() {
      cancelAnimationFrame(raf); out = false;
      dot.classList.remove("is-out");
      dot.style.transform = ""; // slides back (the slide is a CSS transition)
    }
    // a click on the dot drops it or brings it back; it never opens the home page
    dot.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); out ? back() : drop(); });
  }
  // DOT-END
  // The pencil in the masthead turns on drawing (draw.js)
  const dj = document.createElement("script"); dj.src = "/draw.js?v=4"; document.head.appendChild(dj);

  kpMenu(KA);
  // "How to play" opens in a popup (howto.js)
  const hj = document.createElement("script"); hj.src = "/howto.js?v=4"; document.head.appendChild(hj);
})();
