// Scramble: the letters of a player's name are mixed up; tap them in the right order.
// One file for both languages: <html lang="ka"> = Georgian. Names come from scramble-names.js.
(function () {
  const root = document.getElementById("scramble");
  const ALL = window.SCRAMBLE_NAMES || [];
  if (!root || !ALL.length) return;
  const KA = document.documentElement.lang === "ka";
  const ROUND = 10; // names per round
  const LENGTHS = [0, 5, 6, 7]; // minimum name length (0 = all). No 4+: it holds almost every name, so it was the same as "All"
  const HOME = KA ? "../ka/crosswords/" : "../crosswords/"; // gamoicani-pekhburtelebis-gvarebi/ → ka/ (Georgian home) ; scramble/ → home

  const T = KA ? {
    back: "← სხვა თამაშები", title: "დალაგობანა",
    intro: "დაალაგე ცნობილი ფეხბურთელების გვარები. აირჩიე ასოები სწორი თანმიმდევრობით.",
    lenAll: "ყველა", lenN: (n) => `${n}+ ასო`, lenLabel: "გვარის მინიმალური სიგრძე", lenAny: "ასოების რაოდენობა", lenOpt: (n) => `${n}+ ასო`,
    whoLabel: "ფეხბურთელები", who: { all: "შერეული", active: "მოქმედი ფეხბურთელები", retired: "ყოფილი ფეხბურთელები" }, whoShort: { all: "შერეული", active: "მოქმედი", retired: "ყოფილი" },
    progress: (i, n) => `${i} / ${n}`, score: (s) => `სწორი პასუხები: ${s}`,
    hint: "ასოს ჩვენება", clear: "წაშლა", skip: "გამოტოვება",
    endTitle: "გილოცავ! 🏆", endTitleMid: "კარგი შედეგია!", endTitleLow: "ამჯერად არ გამოგივიდა",
    endText: (s, n) => (s === n ? `${n}-ვე გვარი გამოიცანი!` : `${n} გვარიდან ${s} გამოიცანი.`),
    perfect: "⭐ დახმარების გამოყენების გარეშე!", help: (h) => `ასოს ჩვენება ${h}-ჯერ გამოიყენე.`,
    time: (t) => `დრო: ${t}`, best: (b) => `შენი რეკორდი: ${b}`, newBest: "ახალი რეკორდი! 🎉", missed: "გამოტოვებული გვარები",
    share: "გააზიარე", againWon: "ახალი თამაში", againLost: "კიდევ სცადე", crosswords: "საფეხბურთო კროსვორდი",
    shareText: (s, n, h, t) => `⚽ დალაგობანა\n✅ ${s}/${n} · ${t} წუთი · ${h ? h + " ასო ნაჩვენები" : "დახმარების გარეშე"}`,
    copied: "დაკოპირდა! ჩასვი სადაც გინდა.",
    rulesTitle: "თამაშის წესები",
    rules: ["დაწყებამდე შეგიძლია აირჩიო, მოქმედი ფეხბურთელები გინდა თუ ყოფილი, და გვარში ასოების რაოდენობაც. გვარები ყოველ ჯერზე შემთხვევით ირჩევა. ასოები არეულია: დაალაგე ისინი სწორი თანმიმდევრობით და გამოიცანი ფეხბურთელი.", "თუ პასუხი არასწორია, სწორ ადგილზე ჩასმული ასოები რჩება.", "დრო პირველი ასოს არჩევისას ირთვება. შენი საუკეთესო შედეგი ამ ბრაუზერში ინახება.", "შეცდი? „წაშლა“ ბოლო ასოს წაშლის. ჩასმულ ასოზე დაკლიკებითაც შეგიძლია მისი დაბრუნება.", "ვერ იხსენებ? „ასოს ჩვენება“ ერთ ასოს გაჩვენებს, „გამოტოვება“ კი შემდეგ გვარზე გადაგიყვანს.", "რაუნდის ბოლოს შენს შედეგს ნახავ. თუ მოგწონა თამაში, შეგიძლია შენი სტატისტიკა მეგობრებსაც გაუზიარო."],
  } : {
    back: "← All games", title: "Name <em>Scramble</em>",
    intro: "The letters of a famous player's name are mixed up. Tap them in the right order.",
    lenAll: "All", lenN: (n) => `${n}+`, lenLabel: "Minimum name length", lenAny: "Number of letters", lenOpt: (n) => `${n}+ letters`,
    whoLabel: "Players", who: { all: "Mixed", active: "Active players", retired: "Retired players" }, whoShort: { all: "Mixed", active: "Active", retired: "Retired" },
    progress: (i, n) => `${i} of ${n}`, score: (s) => `Correct: ${s}`,
    hint: "Show letter", clear: "Delete", skip: "Skip",
    endTitle: "You did it! 🏆", endTitleMid: "Nice result!", endTitleLow: "Not this time",
    endText: (s, n) => (s === n ? `You got all ${n} names!` : `You got ${s} of ${n} names.`),
    perfect: "⭐ With no help!", help: (h) => `You used ${h} letter hint${h === 1 ? "" : "s"}.`,
    time: (t) => `Time: ${t}`, best: (b) => `Your record: ${b}`, newBest: "New record! 🎉", missed: "Names you skipped",
    share: "Share", againWon: "New game", againLost: "Try again", crosswords: "Football crosswords",
    shareText: (s, n, h, t) => `⚽ Name Scramble\n✅ ${s}/${n} · ${t} · ${h ? h + " letter hint" + (h === 1 ? "" : "s") : "no help"}`,
    copied: "Copied! Paste it anywhere to share.",
    rulesTitle: "How to play",
    rules: ["Before you start, you can choose active or retired players and the number of letters. Names are picked at random every time. The letters are mixed up: put them in the right order to guess the player.", "If your answer is wrong, the letters that are in the right place stay.", "The clock starts with your first letter. Your best result is saved in this browser.", "Made a mistake? “Delete” removes the last letter. You can also tap a placed letter to take it back.", "Stuck? “Show letter” reveals one letter, and “Skip” moves on to the next name.", "At the end of the round you see your result and can share it with friends."],
  };

  root.innerHTML = `
    <main class="narrow">
      <div class="page-head"><div class="ph-text"><h1>${T.title}</h1><p class="intro">${T.intro}</p></div><span class="pill" data-pill id="scProgress"></span></div>
      <div class="sc-filter filters" id="scFilter"></div>
      <div class="sc-game" id="scGame">
        <div class="meta"><div class="sc-time" id="scTime">0:00</div><div class="count" id="scScore"></div></div>
        <div class="sc-row sc-slots" id="scSlots" aria-label="Answer"></div>
        <div class="sc-row sc-tiles" id="scTiles" aria-label="Letters"></div>
        <div class="actions">
          <button id="scHint" class="sc-hint-ic" type="button" aria-label="${T.hint}" title="${T.hint}"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.24 14.91A8.15 8.15 0 1 1 17.76 14.91C17 15.8 16.4 16.3 16.4 17Q16.4 17.6 15.8 17.6H8.2Q7.6 17.6 7.6 17C7.6 16.3 7 15.8 6.24 14.91ZM8.6 18.4H15.4Q16 18.4 15.95 19L15.7 20.9C15.5 22.3 14.5 23 13.2 23H10.8C9.5 23 8.5 22.3 8.3 20.9L8.05 19Q8 18.4 8.6 18.4Z"/></svg></button>
          <button id="scClear" type="button">${T.clear}</button>
          <button id="scSkip" type="button">${T.skip}</button>
        </div>
      </div>
      <div class="sc-end" id="scEnd" hidden>
        <h2 id="scEndTitle"></h2>
        <p id="scEndText"></p>
        <p class="win-perfect" id="scPerfect" hidden>${T.perfect}</p>
        <p id="scHelp" hidden></p>
        <p class="sc-result-time" id="scResultTime"></p>
        <p class="sc-best" id="scBest" hidden></p>
        <div class="sc-missed" id="scMissed" hidden><h3>${T.missed}</h3><ul></ul></div>
        <button class="primary" id="scShare" type="button">${T.share}</button>
        <button id="scAgain" type="button"></button>
        <p class="share-note" id="scNote" hidden></p>
        <a class="sc-link" href="${HOME}">${T.crosswords}</a>
      </div>
      <details class="sc-rules">
        <summary>${T.rulesTitle}</summary>
        <ul>${T.rules.map((r) => `<li>${r}</li>`).join("")}</ul>
      </details>
    </main>`;
  const $ = (id) => document.getElementById(id);

  // ---- Helpers ----
  function shuffle(a) { // Fisher–Yates: every order is equally likely
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function mix(word) { // mixed letters, never in the original order
    const letters = [...word];
    for (let t = 0; t < 30; t++) { const m = shuffle(letters); if (m.join("") !== word) return m; }
    return letters.reverse();
  }

  // ---- State ----
  let names, index, score, hints, word, slots, tiles, busy;
  // ---- ANALYTICS (Google Analytics events; see consent.js) ----
  // Every event carries: which game, which puzzle, which language. "began" makes game_start fire once per game, on the player's first real action.
  const track = (name, extra) => { if (window.kpTrack) kpTrack(name, Object.assign({ game: "scramble", puzzle_id: "random", players: who, site_lang: document.documentElement.lang === "ka" ? "ka" : "en" }, extra)); };
  let began = false;
  const begin = () => { if (!began) { began = true; startClock(); track("game_start"); } };

  // ---- Clock: starts on the player's first real action, stops when the round ends ----
  let startTs = 0, tick = null, missed = [];
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const seconds = () => (startTs ? Math.floor((Date.now() - startTs) / 1000) : 0);
  function startClock() { startTs = Date.now(); tick = setInterval(() => ($("scTime").textContent = clock(seconds())), 500); }
  function resetClock() { clearInterval(tick); startTs = 0; $("scTime").textContent = clock(0); }

  // ---- Personal best, saved in this browser, one for each name-length choice ----
  // Better = more names guessed; if equal, fewer letter hints; if still equal, less time.
  const BEST_KEY = "kp-scramble-best-" + (KA ? "ka" : "en");
  const better = (a, b) => (a.score !== b.score ? a.score > b.score : a.hints !== b.hints ? a.hints < b.hints : a.time < b.time);
  function updateBest(result) { // returns { best, isNew }
    let all = {};
    try { all = JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch (e) {}
    const key = who === "all" ? minLen : who + "-" + minLen; // "all" keeps the old key, so records saved before this change stay
    const old = all[key];
    if (!result.score || (old && !better(result, old))) return { best: old, isNew: false };
    all[key] = result;
    try { localStorage.setItem(BEST_KEY, JSON.stringify(all)); } catch (e) { return { best: undefined, isNew: false }; }
    return old ? { best: result, isNew: true } : { best: undefined, isNew: false }; // first result: nothing to compare with yet
  }

  // ---- Filter: minimum name length (chips above the game). Choosing one starts a new round. ----
  let minLen = 0;
  // Filter 2: who is in the round: all players, only active ones (a: 1) or only retired ones (a: 0). ?who=active|retired opens it directly (home page cards).
  const WHO = ["all", "active", "retired"];
  let who = (new URLSearchParams(location.search).get("who") || "").toLowerCase();
  if (!WHO.includes(who)) who = "all";
  const whoOk = (n) => who === "all" || (who === "active" ? n.a === 1 : n.a === 0);
  const word_of = (n) => (KA ? n.ka : n.en);
  // Two small dropdowns (same look as the Top 5 topic dropdown): players and number of letters. Choosing an option starts a new round.
  function dropdown(id, label, options, current, pick) {
    const wrap = document.createElement("div"); wrap.className = "filter-group dd"; wrap.id = id;
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "dd-trigger";
    btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", label);
    const menu = document.createElement("div"); menu.className = "chips"; menu.setAttribute("role", "group"); menu.setAttribute("aria-label", label);
    const setOpen = (open) => { wrap.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); const open = !wrap.classList.contains("open"); closeAll(); setOpen(open); });
    const draw = (cur) => {
      btn.innerHTML = '<span class="dd-value"></span><span class="dd-caret" aria-hidden="true"></span>';
      const o = options.find((x) => x[0] === cur); btn.firstChild.textContent = o[2] || o[1]; // short text on the button, full text in the menu
      menu.innerHTML = "";
      options.forEach(([v, text]) => {
        const c = document.createElement("button"); c.type = "button"; c.className = "chip"; c.textContent = text;
        c.setAttribute("aria-pressed", String(v === cur));
        c.addEventListener("click", (e) => { e.stopPropagation(); setOpen(false); if (v !== cur) pick(v); });
        menu.appendChild(c);
      });
    };
    draw(current); wrap.append(btn, menu); wrap._draw = draw;
    return wrap;
  }
  const closeAll = () => document.querySelectorAll("#scFilter .dd.open").forEach((d) => { d.classList.remove("open"); d.querySelector(".dd-trigger").setAttribute("aria-expanded", "false"); });
  document.addEventListener("click", closeAll);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
  let ddWho, ddLen;
  function drawFilter() {
    if (!ddWho) {
      ddWho = dropdown("scWho", T.whoLabel, WHO.map((w) => [w, T.who[w], T.whoShort[w]]), who, (v) => {
        who = v;
        const u = new URL(location.href); if (v === "all") u.searchParams.delete("who"); else u.searchParams.set("who", v);
        try { history.replaceState(null, "", u); } catch (e) {}
        newRound();
      });
      ddLen = dropdown("scLen", T.lenLabel, LENGTHS.map((n) => [n, n ? T.lenOpt(n) : T.lenAny]), minLen, (v) => { minLen = v; newRound(); });
      $("scFilter").append(ddWho, ddLen);
    }
    ddWho._draw(who); ddLen._draw(minLen);
  }

  // The "memory": the names of the last few rounds are saved in this browser, so they do not come back right away.
  const MEMORY_KEY = "kp-scramble-recent-" + (KA ? "ka" : "en");
  const MEMORY_ROUNDS = 5;
  function readRecent() {
    try { const a = JSON.parse(localStorage.getItem(MEMORY_KEY)); return Array.isArray(a) ? a.filter(Array.isArray) : []; }
    catch (e) { return []; }
  }
  function saveRound(words) {
    try { localStorage.setItem(MEMORY_KEY, JSON.stringify([words].concat(readRecent()).slice(0, MEMORY_ROUNDS))); }
    catch (e) { /* storage is blocked: the game still works, just without the memory */ }
  }
  // Names not played recently. If too few are left, the oldest remembered round is allowed again, then the next one.
  function freshNames(pool) {
    const recent = readRecent(); // newest round first
    for (let n = recent.length; n > 0; n--) {
      const used = new Set([].concat(...recent.slice(0, n)));
      const fresh = pool.filter((x) => !used.has(word_of(x)));
      if (fresh.length >= ROUND) return fresh;
    }
    return pool;
  }

  function newRound() {
    const pool = ALL.filter((n) => whoOk(n) && [...word_of(n)].length >= minLen);
    names = shuffle(freshNames(pool)).slice(0, ROUND).map(word_of);
    saveRound(names);
    index = 0; score = 0; hints = 0; began = false; missed = [];
    resetClock();
    $("scEnd").hidden = true; $("scGame").hidden = false;
    drawFilter();
    nextWord();
  }

  function nextWord() {
    if (index >= names.length) return finish();
    word = names[index]; busy = false;
    // slots[i] = tile placed there (or null); tiles = [{ letter, el, slot, locked }]
    slots = [...word].map(() => null);
    tiles = mix(word).map((letter) => ({ letter, slot: -1, locked: false }));
    draw();
  }

  function draw() {
    $("scProgress").textContent = T.progress(index + 1, names.length);
    $("scScore").textContent = T.score(score);
    const s = $("scSlots"), t = $("scTiles");
    s.innerHTML = ""; t.innerHTML = "";
    s.className = "sc-row sc-slots";
    slots.forEach((tile, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "sc-slot" + (tile ? " filled" : "") + (tile && tile.locked ? " locked" : "");
      b.textContent = tile ? tile.letter : "";
      b.addEventListener("click", () => takeBack(i));
      s.appendChild(b);
    });
    tiles.forEach((tile) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "sc-tile"; b.textContent = tile.letter;
      if (tile.slot >= 0) { b.disabled = true; b.classList.add("used"); }
      b.addEventListener("click", () => place(tile));
      t.appendChild(b);
    });
    const size = Math.min(Math.max(slots.length, 6), 8); // long names wrap onto two rows instead of shrinking
    root.style.setProperty("--sc-n", size);
    root.style.setProperty("--sc-nd", Math.min(Math.max(slots.length, 6), 12)); // computer: every letter on one row
  }

  function place(tile) {
    if (busy || tile.slot >= 0) return;
    const i = slots.indexOf(null);
    if (i < 0) return;
    begin();
    slots[i] = tile; tile.slot = i;
    draw(); check();
  }
  function takeBack(i) {
    const tile = slots[i];
    if (busy || !tile || tile.locked) return;
    slots[i] = null; tile.slot = -1;
    draw();
  }
  function deleteLast() { // the Delete button: take back only the last letter you placed
    if (busy) return;
    for (let i = slots.length - 1; i >= 0; i--) if (slots[i] && !slots[i].locked) { takeBack(i); break; }
  }
  function check() {
    if (slots.includes(null)) return;
    busy = true;
    const right = slots.map((t) => t.letter).join("") === word;
    $("scSlots").classList.add(right ? "right" : "wrong");
    if (right) { score++; $("scScore").textContent = T.score(score); setTimeout(() => { index++; nextWord(); }, 900); }
    else setTimeout(() => { busy = false; keepRight(); }, 800);
  }

  // After a wrong answer the letters in the right place stay (and are fixed there); the others go back
  function keepRight() {
    const letters = [...word];
    slots.forEach((tile, i) => {
      if (!tile) return;
      if (tile.letter === letters[i]) tile.locked = true;
      else { slots[i] = null; tile.slot = -1; tile.locked = false; }
    });
    draw();
  }

  // Show letter: puts the right letter into the first square that isn't right yet, and fixes it there
  function hint() {
    if (busy) return;
    const i = slots.findIndex((t, k) => !t || (!t.locked && t.letter !== word[k]));
    const k = i >= 0 ? i : slots.findIndex((t) => !t.locked);
    if (k < 0) return;
    begin();
    if (slots[k]) { slots[k].slot = -1; slots[k] = null; }
    const letter = [...word][k];
    let tile = tiles.find((t) => t.letter === letter && t.slot < 0);
    if (!tile) { // the letter we need sits in another square: free it first
      tile = tiles.find((t) => t.letter === letter && !t.locked && [...word][t.slot] !== letter);
      if (!tile) return;
      slots[tile.slot] = null;
    }
    slots[k] = tile; tile.slot = k; tile.locked = true;
    hints++;
    draw(); check();
  }

  function skip() {
    if (busy) return;
    begin();
    busy = true;
    missed.push(word);
    const s = $("scSlots");
    s.innerHTML = "";
    [...word].forEach((letter) => { const b = document.createElement("span"); b.className = "sc-slot filled"; b.textContent = letter; s.appendChild(b); });
    s.classList.add("shown");
    setTimeout(() => { index++; nextWord(); }, 1400);
  }

  function finish() {
    $("scGame").hidden = true; $("scEnd").hidden = false;
    const all = score === names.length;
    clearInterval(tick);
    const time = seconds();
    timeText = clock(time);
    $("scResultTime").textContent = T.time(timeText);
    const { best, isNew } = updateBest({ score, hints, time });
    const result = isNew ? "record" : all ? "win" : "normal";
    track("game_complete", { score, total: names.length, hints_used: hints, no_help: hints === 0, duration_sec: time, result });
    $("scBest").hidden = !best;
    if (best) $("scBest").textContent = isNew ? T.newBest : T.best(`${best.score}/${names.length} · ${clock(best.time)}`);
    $("scMissed").hidden = !missed.length;
    $("scMissed").querySelector("ul").innerHTML = missed.map((w) => `<li>${w}</li>`).join("");
    $("scEndTitle").textContent = all ? T.endTitle : score * 2 >= names.length ? T.endTitleMid : T.endTitleLow;
    // All correct: Share is the main button. Otherwise "Try again" is the main button and Share comes second.
    const share = $("scShare"), again = $("scAgain");
    again.textContent = all ? T.againWon : T.againLost;
    share.className = all ? "primary" : ""; again.className = all ? "" : "primary";
    share.style.order = all ? 1 : 2; again.style.order = all ? 2 : 1;
    $("scEndText").textContent = T.endText(score, names.length);
    $("scPerfect").hidden = !(score === names.length && hints === 0);
    $("scHelp").hidden = hints === 0;
    $("scHelp").textContent = hints ? T.help(hints) : "";
  }

  let timeText = "0:00";

  // Phones: opens the share menu. Computers: copies the text.
  async function share() {
    track("share", { method: "result" });
    const url = location.origin + location.pathname + "?utm_source=share&utm_medium=social&utm_campaign=scramble";
    const text = T.shareText(score, names.length, hints, timeText);
    const full = text + "\n" + url;
    const note = $("scNote");
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ text: full }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    if (window.KPShare) { KPShare.open({ anchor: $("scShare"), text, url, note }); return; } // computers: WhatsApp / Facebook / X / Copy
    try { await navigator.clipboard.writeText(full); note.textContent = T.copied; } catch (e) { note.textContent = full; }
    note.hidden = false;
    clearTimeout(note._t); note._t = setTimeout(() => (note.hidden = true), 4000);
  }

  $("scHint").addEventListener("click", hint);
  $("scClear").addEventListener("click", deleteLast);
  $("scSkip").addEventListener("click", skip);
  $("scAgain").addEventListener("click", newRound);
  $("scShare").addEventListener("click", share);

  // Computer keyboard: type a letter to pick it, Backspace to take the last one back
  addEventListener("keydown", (e) => {
    if ($("scGame").hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Backspace") {
      e.preventDefault();
      for (let i = slots.length - 1; i >= 0; i--) if (slots[i] && !slots[i].locked) { takeBack(i); break; }
      return;
    }
    const k = /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : e.key;
    const tile = tiles.find((t) => t.letter === k && t.slot < 0);
    if (tile) place(tile);
  });

  newRound();
})();
