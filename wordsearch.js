// Word Search: a grid of letters with 10 hidden football words. Drag across the letters to mark a word (or tap the first letter, then the last).
// Words are in wordsearch-words.js. Test version, English only. All words the player sees are in TEXT below.
(function () {
  const root = document.getElementById("wordsearch");
  const ALL_WORDS = window.WORDSEARCH_WORDS || [];
  if (!root || !ALL_WORDS.length) return;

  // The grid is 11 x 11 on a computer and 10 x 10 on a phone (big squares, the whole grid fits on one screen). Words longer than the grid are left out.
  const SIZE = window.matchMedia("(max-width: 640px)").matches ? 10 : 11;
  const POOL = ALL_WORDS.filter((x) => x.w.length <= SIZE);
  root.style.setProperty("--n", SIZE);
  // Words per round: 4 easy, 3 medium, 3 hard (the same mix on every level).
  const MIX = { easy: 4, medium: 3, hard: 3 };
  // Game level (dropdown above the grid, or ?level= from the home page cards):
  // easy = word list on screen + hint button, medium = no word list but hint button, hard = no word list and no hint.
  const LEVELS = ["easy", "medium", "hard"];
  let level = (new URLSearchParams(location.search).get("level") || "").toLowerCase();
  if (!LEVELS.includes(level)) level = "easy";
  // Directions are [row step, column step]. Easy words only run left to right or top to bottom,
  // medium words may also run diagonally (still forward), hard words can run in all 8 directions, also backwards.
  const DIRS = {
    easy: [[0, 1], [1, 0]],
    medium: [[0, 1], [1, 0], [1, 1], [-1, 1]],
    hard: [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]],
  };
  const ALL8 = DIRS.hard;
  const CATS = ["players", "coaches", "stadiums", "teams"];
  const COLORS = 6;                                 // number of colours for found words (see wordsearch.css)

  const TEXT = Object.assign({
    backHref: "/en/", back: "← All games",
    h1: "Word <em>Search</em>",
    intro: "Find the hidden football words: players, coaches, stadiums and teams.",
    cats: { players: "Players", coaches: "Coaches", stadiums: "Stadiums", teams: "Teams" },
    levelLabel: "Level", levels: { easy: "Easy", medium: "Medium", hard: "Hard" },
    askTitle: "Change the level?", askText: "The words you found won't be saved and you'll start over.", askYes: "Yes, change", askNo: "No, stay",
    found: (f, t) => `${f} of ${t} found`,
    hint: "Show a hint", give: "Give up", newGame: "New game",
    rulesTitle: "How to play",
    rules: [
      "Ten football words are hidden in the grid. Players, coaches, stadiums and teams.",
      "There are three levels: Easy shows the word list and the hint, Medium only the hint, Hard neither.",
      "Tap the first letter of a word, then tap the last letter. On a computer you can also drag the mouse across the letters.",
      "Words run straight: across, down or diagonally. The harder words can also be backwards.",
      "Stuck? “Show a hint” marks the first letter of one word. It counts as help in your final result.",
      "Names are written without spaces and accents: Bernabéu is BERNABEU.",
      "Your best time is saved in this browser, separately for each level. A win with fewer hints counts as better.",
    ],
    hintMsg: "One first letter is marked.",
    wrong: "Not a word on the list.",
    foundMsg: (w) => `Found ${w}!`,
    wonTitle: "Well done! 🏆",
    wonText: (t, h, n) => `You found all ${n} in ${t}` + (h ? `, with ${h} hint${h === 1 ? "" : "s"}.` : "!"),
    lostTitle: "Not this time",
    lostText: (f, t) => (f ? `You found ${f} of ${t}. The rest are marked in the grid.` : "You didn't find any this time. The words are marked in the grid."),
    perfect: "⭐ With no help!",
    best: (b) => `Your record: ${b}`, newBest: "New record! 🏆",
    recTitle: "Your best times", recClose: "Close", recHints: (h) => (h ? `${h} hint${h === 1 ? "" : "s"}` : "no hints"),
    share: "Share", againWon: "New game", againLost: "Try again", seeGrid: "See the grid",
    copied: "Copied! Paste it anywhere to share.",
    shareTitle: "⚽ Word Search",
    shareLine: (f, t, time, help) => `${f === t ? "🏆" : "✅"} ${f}/${t} words · ${time} · ${help}`,
    shareHelp: (h) => (h ? `${h} hint${h === 1 ? "" : "s"}` : "no help"),
    ariaGrid: "Letter grid", ariaTime: "Time",
  }, window.WORDSEARCH_TEXT || {});

  root.innerHTML = `
    <main class="narrow">
      <div class="page-head"><div class="ph-text"><h1>${TEXT.h1}</h1><p class="intro">${TEXT.intro}</p></div><div class="meta"><div class="ws-time ws-cnt-top"><span id="wsCountTop"></span></div><div class="ws-time ws-top"><span id="wsRecH"></span></div></div></div>
      <div class="ws-game" id="wsGame">
        <div class="ws-filter filters" id="wsFilter"><span class="ws-count"><span class="ws-cnt-bar" id="wsCount"></span><span class="ws-sep ws-cnt-bar" aria-hidden="true">|</span><span id="wsTime" aria-label="${TEXT.ariaTime}">0:00</span></span></div>
        <div class="ws-grid" id="wsGrid" role="grid" aria-label="${TEXT.ariaGrid}"></div>
        <p class="ws-msg" id="wsMsg" aria-live="polite"></p>
        <div class="ws-words" id="wsWords"></div>
        <div class="actions">
          <button id="wsHint" class="ws-hint-ic" type="button" aria-label="${TEXT.hint}" title="${TEXT.hint}"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.24 14.91A8.15 8.15 0 1 1 17.76 14.91C17 15.8 16.4 16.3 16.4 17Q16.4 17.6 15.8 17.6H8.2Q7.6 17.6 7.6 17C7.6 16.3 7 15.8 6.24 14.91ZM8.6 18.4H15.4Q16 18.4 15.95 19L15.7 20.9C15.5 22.3 14.5 23 13.2 23H10.8C9.5 23 8.5 22.3 8.3 20.9L8.05 19Q8 18.4 8.6 18.4Z"/></svg></button>
          <button id="wsGive" type="button">${TEXT.give}</button>
        </div>
      </div>
      <details class="ws-rules">
        <summary>${TEXT.rulesTitle}</summary>
        <ul>${TEXT.rules.map((r) => `<li>${r}</li>`).join("")}</ul>
      </details>
    </main>
    <div class="ws-modal" id="wsAsk" hidden>
      <div class="ws-modal-card" role="dialog" aria-modal="true" aria-labelledby="wsAskTitle">
        <h2 id="wsAskTitle">${TEXT.askTitle}</h2>
        <p>${TEXT.askText}</p>
        <button class="primary" id="wsAskNo" type="button">${TEXT.askNo}</button>
        <button id="wsAskYes" type="button">${TEXT.askYes}</button>
      </div>
    </div>
    <div class="ws-modal" id="wsRec" hidden>
      <div class="ws-modal-card" role="dialog" aria-modal="true" aria-labelledby="wsRecTitle">
        <h2 id="wsRecTitle">${TEXT.recTitle}</h2>
        <table class="ws-recs" id="wsRecList"></table>
        <button class="primary" id="wsRecX" type="button">${TEXT.recClose}</button>
      </div>
    </div>
    <div class="ws-modal" id="wsModal" hidden>
      <div class="ws-modal-card" role="dialog" aria-modal="true" aria-labelledby="wsModalTitle">
        <h2 id="wsModalTitle"></h2>
        <p id="wsModalText"></p>
        <p class="ws-best" id="wsBest" hidden></p>
        <p class="win-perfect" id="wsPerfect" hidden>${TEXT.perfect}</p>
        <button class="primary" id="wsShare" type="button">${TEXT.share}</button>
        <button id="wsAgain" type="button"></button>
        <p class="share-note" id="wsShareNote" hidden></p>
        <button class="ws-link" id="wsSee" type="button">${TEXT.seeGrid}</button>
      </div>
    </div>`;
  const $ = (id) => document.getElementById(id);

  // ---- Helpers ----
  const rand = (n) => Math.floor(Math.random() * n);
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  // The "memory": the words of the last few rounds are saved in this browser, so they do not come back right away.
  const MEMORY_KEY = "kp-wordsearch-recent-" + (document.documentElement.lang === "ka" ? "ka" : "en");
  const MEMORY_ROUNDS = 7;
  function readRecent() {
    try { const a = JSON.parse(localStorage.getItem(MEMORY_KEY)); return Array.isArray(a) ? a.filter(Array.isArray) : []; }
    catch (e) { return []; }
  }
  function saveRound(words) {
    try { localStorage.setItem(MEMORY_KEY, JSON.stringify([words.map((x) => x.w)].concat(readRecent()).slice(0, MEMORY_ROUNDS))); }
    catch (e) { /* storage is blocked: the game still works, just without the memory */ }
  }

  // Pick the words for one round: 4 easy, 3 medium, 3 hard, at random, skipping recently played words.
  // If a level has too few fresh words, the oldest remembered round is allowed again, then the next one.
  function pickWords() {
    const recent = readRecent(); // newest round first
    let out = [];
    for (const lvl of Object.keys(MIX)) {
      const level = POOL.filter((x) => x.lvl === lvl);
      let fresh = level;
      for (let n = recent.length; n >= 0; n--) {
        const used = new Set([].concat(...recent.slice(0, n)));
        fresh = level.filter((x) => !used.has(x.w));
        if (fresh.length >= MIX[lvl]) break;
      }
      out = out.concat(shuffle(fresh).slice(0, MIX[lvl]));
    }
    return out;
  }

  // Personal best, saved in this browser. Only wins count. Better means fewer hints first, then less time.
  // One record per level. Easy keeps the old key, so records saved before levels existed stay.
  const bestKey = () => "kp-wordsearch-best-" + (document.documentElement.lang === "ka" ? "ka" : "en") + (level === "easy" ? "" : "-" + level);
  function updateBest(result) {
    const BEST_KEY = bestKey();
    let old;
    try { old = JSON.parse(localStorage.getItem(BEST_KEY)) || undefined; } catch (e) {}
    if (old && !(result.hints < old.hints || (result.hints === old.hints && result.time < old.time))) return { best: old, isNew: false };
    try { localStorage.setItem(BEST_KEY, JSON.stringify(result)); } catch (e) { return { best: undefined, isNew: false }; }
    drawRecord();
    return { best: result, isNew: true, first: !old }; // the first win on a level is a new record too
  }

  // ---- Record button next to the title (🏆 best time on this level) and the popup with all three levels ----
  const readBest = (lv) => { const k = "kp-wordsearch-best-" + (document.documentElement.lang === "ka" ? "ka" : "en") + (lv === "easy" ? "" : "-" + lv); try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } };
  function drawRecord() {
    const b = readBest(level);
    $("wsRecH").innerHTML = `<button type="button" class="ws-rec" id="wsRecB" aria-label="${TEXT.recTitle}"><span class="rin"><svg viewBox="2.6 2.5 18.8 18.5" aria-hidden="true"><g fill="#FF6929"><path d="M6.5 2.5h11v6.8a5.5 5.5 0 0 1-11 0z"/><rect x="10.8" y="14" width="2.4" height="3.6"/><rect x="7" y="17.4" width="10" height="3.6" rx="1.2"/></g><path d="M6.6 4.6H3.8v1.6a3.8 3.8 0 0 0 3.6 3.8M17.4 4.6h2.8v1.6a3.8 3.8 0 0 1-3.6 3.8" fill="none" stroke="#FF6929" stroke-width="2" stroke-linecap="round"/></svg><span>${b ? clock(b.time) : "–"}</span></span></button>`;
  }
  function showRecords() {
    $("wsRecList").innerHTML = LEVELS.map((v) => { const b = readBest(v); return `<tr><th>${TEXT.levels[v]}</th><td>${b ? `<b>${clock(b.time)}</b>${v === "hard" ? "" : `<small>${TEXT.recHints(b.hints)}</small>`}` : "–"}</td></tr>`; }).join("");
    $("wsRec").hidden = false; $("wsRecX").focus();
  }

  // How many times does a word appear in the grid (any direction, also backwards)? It must be exactly once.
  function countIn(g, word) {
    let n = 0;
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) for (const [dr, dc] of ALL8) {
      const r1 = r + dr * (word.length - 1), c1 = c + dc * (word.length - 1);
      if (r1 < 0 || r1 >= SIZE || c1 < 0 || c1 >= SIZE) continue;
      let ok = true;
      for (let i = 0; i < word.length; i++) if (g[r + dr * i][c + dc * i] !== word[i]) { ok = false; break; }
      if (ok) n++;
    }
    return n;
  }

  // Build a grid: place the longest words first, fill the rest with letters taken from the pool (so the filler looks like the words).
  function build(words) {
    const fillLetters = POOL.map((x) => x.w).join("");
    for (let attempt = 0; attempt < 200; attempt++) {
      const g = Array.from({ length: SIZE }, () => Array(SIZE).fill(""));
      const placed = [];
      let ok = true;
      for (const it of words.slice().sort((a, b) => b.w.length - a.w.length)) {
        const dirs = DIRS[it.lvl], L = it.w.length;
        let done = false;
        for (let t = 0; t < 400 && !done; t++) {
          const [dr, dc] = dirs[rand(dirs.length)];
          const r0 = rand(SIZE), c0 = rand(SIZE);
          const r1 = r0 + dr * (L - 1), c1 = c0 + dc * (L - 1);
          if (r1 < 0 || r1 >= SIZE || c1 < 0 || c1 >= SIZE) continue;
          let fits = true;
          for (let i = 0; i < L; i++) { const ch = g[r0 + dr * i][c0 + dc * i]; if (ch && ch !== it.w[i]) { fits = false; break; } }
          if (!fits) continue;
          const cells = [];
          for (let i = 0; i < L; i++) { g[r0 + dr * i][c0 + dc * i] = it.w[i]; cells.push([r0 + dr * i, c0 + dc * i]); }
          placed.push({ w: it.w, cat: it.cat, lvl: it.lvl, cells });
          done = true;
        }
        if (!done) { ok = false; break; }
      }
      if (!ok) continue;
      for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (!g[r][c]) g[r][c] = fillLetters[rand(fillLetters.length)];
      if (placed.every((p) => countIn(g, p.w) === 1)) return { g, placed };
    }
    return null;
  }

  // ---- Level dropdown (same look as the Scramble and Top 5 dropdowns). Choosing a level starts a new game. ----
  let dd;
  function drawFilter() {
    if (!dd) {
      dd = document.createElement("div"); dd.className = "filter-group dd"; dd.id = "wsLevel";
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "dd-trigger";
      btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", TEXT.levelLabel);
      const menu = document.createElement("div"); menu.className = "chips"; menu.setAttribute("role", "group"); menu.setAttribute("aria-label", TEXT.levelLabel);
      const setOpen = (open) => { dd.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
      btn.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!dd.classList.contains("open")); });
      document.addEventListener("click", () => setOpen(false));
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
      dd.append(btn, menu); $("wsFilter").prepend(dd);
      dd._draw = () => {
        btn.innerHTML = '<span class="dd-value"></span><span class="dd-caret" aria-hidden="true"></span>';
        btn.firstChild.textContent = TEXT.levels[level];
        menu.innerHTML = "";
        LEVELS.forEach((v) => {
          const c = document.createElement("button"); c.type = "button"; c.className = "chip"; c.textContent = TEXT.levels[v]; c.dataset.level = v;
          c.setAttribute("aria-pressed", String(v === level));
          c.addEventListener("click", (e) => {
            e.stopPropagation(); setOpen(false); if (v === level) return;
            // In the middle of a game: ask first, because the game is lost
            if (began && !over) { askLevel = v; $("wsAsk").hidden = false; $("wsAskNo").focus(); return; }
            switchLevel(v);
          });
          menu.appendChild(c);
        });
      };
    }
    dd._draw();
    $("wsFilter").dataset.level = level; // the box takes the colour of the level's home page card
  }
  let askLevel = null;
  function switchLevel(v) {
    level = v;
    const u = new URL(location.href); if (v === "easy") u.searchParams.delete("level"); else u.searchParams.set("level", v);
    try { history.replaceState(null, "", u); } catch (err) {}
    newGame();
  }

  // ---- State ----
  let grid, placed, found, hints, over, startTs, tick, anchor, drag;
  // ---- ANALYTICS (Google Analytics events; see consent.js) ----
  // Every event carries: which game, which puzzle, which language. "began" makes game_start fire once per game, on the player's first real action.
  const track = (name, extra) => { if (window.kpTrack) kpTrack(name, Object.assign({ game: "wordsearch", puzzle_id: "random", level, site_lang: document.documentElement.lang === "ka" ? "ka" : "en" }, extra)); };
  let began = false;
  const begin = () => { if (!began) { began = true; track("game_start"); } };

  function newGame() {
    clearInterval(tick);
    began = false;
    let b = null;
    let words;
    while (!b) { words = pickWords(); b = build(words); }
    saveRound(words);
    grid = b.g; placed = b.placed; found = placed.map(() => false); hints = 0; over = false; anchor = null; drag = null;
    $("wsModal").hidden = true;
    $("wsHint").disabled = false; $("wsGive").disabled = false;
    $("wsWords").hidden = level !== "easy";   // Medium and Hard: no word list
    $("wsHint").hidden = level === "hard";     // Hard: no hint
    drawFilter(); drawRecord();
    $("wsMsg").textContent = ""; $("wsMsg").className = "ws-msg";
    drawGrid(); drawWords(); drawCount();
    startTs = Date.now(); $("wsTime").textContent = "0:00";
    tick = setInterval(() => { if (!over) $("wsTime").textContent = clock(Math.floor((Date.now() - startTs) / 1000)); }, 500);
  }

  function drawGrid() {
    const el = $("wsGrid"); el.innerHTML = "";
    el.style.setProperty("--n", SIZE);
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      const d = document.createElement("div");
      d.className = "ws-cell"; d.textContent = grid[r][c]; d.dataset.r = r; d.dataset.c = c; d.id = `wc-${r}-${c}`;
      el.appendChild(d);
    }
  }
  const cellEl = (r, c) => $(`wc-${r}-${c}`);

  function drawWords() {
    const box = $("wsWords"); box.innerHTML = "";
    for (const cat of CATS) {
      const items = placed.map((p, i) => ({ p, i })).filter((x) => x.p.cat === cat).sort((a, b) => a.p.w.localeCompare(b.p.w));
      if (!items.length) continue;
      const g = document.createElement("div"); g.className = "ws-group";
      g.innerHTML = `<h3>${TEXT.cats[cat]}</h3><ul>${items.map((x) => `<li class="ws-w" id="ww-${x.i}">${x.p.w}</li>`).join("")}</ul>`;
      box.appendChild(g);
    }
  }
  const drawCount = () => { $("wsCount").textContent = $("wsCountTop").textContent = TEXT.found(found.filter(Boolean).length, placed.length); };
  function say(t, kind) { const m = $("wsMsg"); m.textContent = t; m.className = "ws-msg" + (kind ? " " + kind : ""); }

  // ---- Selecting a word ----
  // The cells of the straight line from a to b. If the player drags a little off-line, snap to the nearest of the 8 directions.
  function lineCells(a, b) {
    let dr = b[0] - a[0], dc = b[1] - a[1];
    const ar = Math.abs(dr), ac = Math.abs(dc);
    if (ar && ac && ar !== ac) {
      if (ar > ac * 2) dc = 0; else if (ac > ar * 2) dr = 0;
      else { const m = Math.round((ar + ac) / 2); dr = Math.sign(dr) * m; dc = Math.sign(dc) * m; }
    }
    const len = Math.max(Math.abs(dr), Math.abs(dc)), sr = Math.sign(dr), sc = Math.sign(dc), out = [];
    for (let i = 0; i <= len; i++) {
      const r = a[0] + sr * i, c = a[1] + sc * i;
      if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) break; // never leave the grid
      out.push([r, c]);
    }
    return out;
  }
  function showSel(cells) {
    document.querySelectorAll(".ws-cell.sel").forEach((e) => e.classList.remove("sel"));
    (cells || []).forEach(([r, c]) => cellEl(r, c).classList.add("sel"));
  }
  function clearAnchor() { if (anchor) cellEl(anchor[0], anchor[1]).classList.remove("anchor"); anchor = null; }

  // A letter is "locked" (greyed out, cannot be picked) when every word that uses it has been found. A letter shared with a word still to find stays open.
  const covers = (p, r, c) => p.cells.some(([a, b]) => a === r && b === c);
  const isLocked = (r, c) => placed.some((p) => covers(p, r, c)) && placed.every((p, k) => found[k] || !covers(p, r, c));
  function lockFound() { placed.forEach((p, k) => { if (found[k]) p.cells.forEach(([r, c]) => cellEl(r, c).classList.toggle("locked", isLocked(r, c))); }); }

  function tryWord(cells) {
    if (over || cells.length < 2) return false;
    const s = cells.map(([r, c]) => grid[r][c]).join(""), rev = [...s].reverse().join("");
    const i = placed.findIndex((p, k) => !found[k] && (p.w === s || p.w === rev));
    if (i < 0) return false;
    found[i] = true;
    placed[i].cells.forEach(([r, c]) => { const e = cellEl(r, c); e.classList.remove("hint"); COLOR_CLASSES.forEach((k) => e.classList.remove(k)); e.classList.add("found", "f" + (i % COLORS)); });
    $("ww-" + i).classList.add("found", "f" + (i % COLORS));
    lockFound();
    drawCount(); say(TEXT.foundMsg(placed[i].w), "good");
    if (found.every(Boolean)) finish(true);
    return true;
  }
  const COLOR_CLASSES = Array.from({ length: COLORS }, (_, k) => "f" + k);

  function release(cells) {
    showSel(null);
    if (cells.length >= 2 && !tryWord(cells) && !over) {
      say(TEXT.wrong, "bad");
      cells.forEach(([r, c]) => cellEl(r, c).classList.add("nope"));
      setTimeout(() => cells.forEach(([r, c]) => cellEl(r, c).classList.remove("nope")), 1250);
    }
  }

  // Pointer events work for mouse, pen and touch. on phones the CSS uses touch-action: none, so dragging in any direction marks a word instead of scrolling the page.
  function cellAt(e) {
    const rect = $("wsGrid").getBoundingClientRect();
    const c = Math.min(SIZE - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * SIZE)));
    const r = Math.min(SIZE - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * SIZE)));
    return [r, c];
  }
  const grd = $("wsGrid");
  grd.addEventListener("pointerdown", (e) => {
    if (over) return;
    begin();
    e.preventDefault();
    const [lr, lc] = cellAt(e);
    if (isLocked(lr, lc)) return; // an already found letter cannot be picked
    try { grd.setPointerCapture(e.pointerId); } catch (_) {}
    drag = { start: cellAt(e), end: cellAt(e), moved: false };
    showSel([drag.start]);
  });
  grd.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const p = cellAt(e);
    if (p[0] === drag.end[0] && p[1] === drag.end[1]) return;
    drag.end = p; drag.moved = true;
    showSel(lineCells(drag.start, drag.end));
  });
  function endDrag(e, cancelled) {
    if (!drag) return;
    const d = drag; drag = null;
    if (cancelled) { showSel(null); return; }
    if (d.moved) { clearAnchor(); release(lineCells(d.start, d.end)); return; }
    // A tap (no drag): first tap marks the start, second tap marks the end
    showSel(null);
    if (anchor && !(anchor[0] === d.start[0] && anchor[1] === d.start[1])) { const a = anchor; clearAnchor(); release(lineCells(a, d.start)); }
    else if (anchor) clearAnchor();
    else { anchor = d.start; cellEl(anchor[0], anchor[1]).classList.add("anchor"); }
  }
  grd.addEventListener("pointerup", (e) => endDrag(e, false));
  grd.addEventListener("pointercancel", (e) => endDrag(e, true));

  // "How to play" sits at the bottom of the right-hand column on a computer, and below the game on a phone
  (() => {
    const rules = root.querySelector(".ws-rules"), game = $("wsGame"), home = rules && rules.parentNode, next = rules && rules.nextSibling;
    if (!rules || !game) return;
    const mq = matchMedia("(min-width: 900px)");
    const place = () => { if (mq.matches) game.appendChild(rules); else if (rules.parentNode !== home) home.insertBefore(rules, next); };
    place(); mq.addEventListener("change", place);
  })();

  // ---- Hint, give up, finish ----
  function hint() {
    if (over) return;
    begin();
    const left = placed.map((p, i) => i).filter((i) => !found[i]);
    if (!left.length) return;
    const p = placed[left[rand(left.length)]], [r, c] = p.cells[0], e = cellEl(r, c);
    hints++; e.classList.add("hint"); setTimeout(() => e.classList.remove("hint"), 3000);
    say(TEXT.hintMsg);
  }
  function finish(won) {
    over = true; clearAnchor(); showSel(null);
    $("wsHint").disabled = true; $("wsGive").disabled = true;
    if (!won) placed.forEach((p, i) => { if (!found[i]) p.cells.forEach(([r, c]) => cellEl(r, c).classList.add("missed")); });
    timeSec = Math.floor((Date.now() - startTs) / 1000); timeText = clock(timeSec);
    record = won ? updateBest({ time: timeSec, hints }) : { best: undefined, isNew: false };
    setTimeout(() => modal(won), won ? 700 : 500);
  }
  let timeText = "0:00", timeSec = 0, record = { best: undefined, isNew: false };

  function modal(won) {
    const n = found.filter(Boolean).length;
    if (began) track("game_complete", { result: record.isNew && !record.first ? "record" : won ? "win" : "lose", found: n, total: placed.length, hints_used: hints, duration_sec: timeSec });
    $("wsModalTitle").textContent = won ? TEXT.wonTitle : TEXT.lostTitle;
    $("wsModalText").textContent = won ? TEXT.wonText(timeText, hints, placed.length) : TEXT.lostText(n, placed.length);
    const { best, isNew } = record;
    $("wsBest").hidden = !best;
    if (best) $("wsBest").textContent = isNew ? TEXT.newBest : TEXT.best(clock(best.time) + (best.hints ? ` · ${TEXT.shareHelp(best.hints)}` : ""));
    // Won: Share is the main button. Gave up: "Try again" is the main button and Share comes second.
    const share = $("wsShare"), again = $("wsAgain");
    again.textContent = won ? TEXT.againWon : TEXT.againLost;
    share.className = won ? "primary" : ""; again.className = won ? "" : "primary";
    share.style.order = won ? 1 : 2; again.style.order = won ? 2 : 1;
    $("wsPerfect").hidden = !(won && hints === 0);
    $("wsShareNote").hidden = true;
    $("wsModal").hidden = false;
    $("wsAgain").focus();
  }

  async function share() {
    track("share", { method: "result" });
    const n = found.filter(Boolean).length;
    const url = location.origin + location.pathname + "?utm_source=share&utm_medium=social&utm_campaign=wordsearch";
    const text = `${TEXT.shareTitle}\n${TEXT.shareLine(n, placed.length, timeText, TEXT.shareHelp(hints))}`;
    const full = `${text}\n${url}`;
    const note = $("wsShareNote");
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ text: full }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    if (window.KPShare) { KPShare.open({ anchor: $("wsShare"), text, url, note }); return; } // computers: WhatsApp / Facebook / X / Copy
    try { await navigator.clipboard.writeText(full); note.textContent = TEXT.copied; } catch (e) { note.textContent = full; }
    note.hidden = false;
    clearTimeout(note._t); note._t = setTimeout(() => (note.hidden = true), 4000);
  }

  $("wsHint").addEventListener("click", hint);
  $("wsAskNo").addEventListener("click", () => { $("wsAsk").hidden = true; askLevel = null; });
  $("wsAskYes").addEventListener("click", () => { $("wsAsk").hidden = true; if (askLevel) switchLevel(askLevel); askLevel = null; });
  $("wsGive").addEventListener("click", () => { if (!over) finish(false); });
  $("wsShare").addEventListener("click", share);
  $("wsAgain").addEventListener("click", newGame);
  $("wsSee").addEventListener("click", () => { $("wsModal").hidden = true; });
  $("wsRecH").addEventListener("click", (e) => { if (e.target.closest("#wsRecB")) showRecords(); });
  $("wsRecX").addEventListener("click", () => { $("wsRec").hidden = true; });
  $("wsRec").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { $("wsModal").hidden = true; $("wsRec").hidden = true; $("wsAsk").hidden = true; askLevel = null; } });

  newGame();
})();
