// Top 5: one game = 3 lists. A list is shown with empty places. Type names: a right name fills its place, a wrong one costs a life.
// Every right name is 1 point. All 3 lists are always played: when one ends (all found, out of lives, or give up) the player moves to the next.
// Lists are in top5-lists.js (English) or top5-lists-ka.js (Georgian). Test version.
// All words the player sees are in the TEXT block below. A language file can replace any of them with window.TOP5_TEXT.
(function () {
  const root = document.getElementById("top5");
  const LISTS = window.TOP5_LISTS || [];
  if (!root || !LISTS.length) return;

  const plural = (n) => (n === 1 ? "" : "s");
  const TEXT = Object.assign({
    backHref: "/en/", back: "← All games",
    h1: "Guess the <em>Top 5</em>",
    intro: "Name the players, clubs or teams in the Top 5. Every correct name in 3 lists is a point.",
    kicker: (r, total) => `Round ${r} of ${total}`,
    asOf: (d) => `Numbers as of ${d}`,
    found: (f, t) => `${f} of ${t} found`,
    lives: "Lives", ariaRound: "Round", ariaLives: "Lives", ariaGuess: "Your guess",
    placeholder: "Type a name", guess: "Guess", give: "Give up",
    hintTip: "Stuck? Click the bulb on a slot. Every click shows one more letter of its name.", hintAria: "Show one more letter of this name",
    rulesTitle: "How to play",
    rules: [
      "One game is 3 lists to guess. Every correct name is 1 point.",
      "Type a name and click Guess. If it is right, it appears in its place in the top 5.",
      "You get 3 lives in each round. A wrong name costs one. After three mistakes you lose this round and move on to the next.",
      "Stuck? Click the bulb and you see the first letter of the name. Every click adds one more letter. It counts as help in your final result.",
      "Not sure how to spell it? No problem, the game knows who you mean. For example, both \"Cristiano Ronaldo\" and \"Cristiano Ronaldu\" count.",
    ],
    vague: "Too vague. Be more specific.",
    already: (name) => `${name} is already in.`,
    yes: (name, rank) => `Yes! ${name} is number ${rank}.`,
    notIn: (n) => `Not in the Top ${n}.`,
    hintMsg: (start) => `That name starts with “${start}”.`,
    listPoints: (n) => `${n} point${plural(n)} from this list.`,
    next: "Next list",
    resultText: "Points scored!", listLabel: (n) => `List ${n}`,
    hintsUsed: (h) => `You used ${h} letter hint${plural(h)}.`,
    perfect: "⭐ With no help!",
    groupLabel: "Topic", groupAll: "All", groups: { ucl: "Champions League", leagues: "Domestic leagues", wc: "World Cup" }, ariaGroups: "Choose lists",
    share: "Share", again: "Play again", seeLast: "See the last list",
    copied: "Copied! Paste it anywhere to share.",
    shareTitle: "⚽ Guess the Top 5",
    shareScore: (score, total, help) => `${score === total ? "🏆" : "✅"} ${score}/${total} points · ${help}`,
    shareHelp: (h) => (h ? `${h} letter hint${plural(h)}` : "no help"),
  }, window.TOP5_TEXT || {});
  const LIVES = 3;
  const ROUNDS = Math.min(3, LISTS.length);

  root.innerHTML = `
    <main class="narrow">
      <div class="page-head"><div class="ph-text"><h1>${TEXT.h1}</h1><p class="intro">${TEXT.intro}</p></div><span class="pill" data-pill id="t5Kicker"></span></div>
      <div class="t5-game" id="t5Game">
        <div class="t5-card">
          <div class="t5-pips" id="t5Pips" aria-label="${TEXT.ariaRound}"></div>
          <div class="t5-cardhead"><h2 class="t5-title" id="t5Title"></h2><div class="count" id="t5Count"></div></div>
          <p class="t5-asof" id="t5AsOf"></p>
          <ol class="t5-board" id="t5Board"></ol>
          <p class="t5-tip">${TEXT.hintTip}</p>
        </div>
        <div class="t5-side">
        <div class="filters t5-filter" id="t5Filter"><div class="filter-group dd" id="t5Dd">
          <button class="dd-trigger" id="t5DdBtn" type="button" aria-haspopup="true" aria-expanded="false"><span class="filter-label">${TEXT.groupLabel}</span><span class="dd-value" id="t5DdValue"></span><span class="dd-caret" aria-hidden="true"></span></button>
          <div class="chips t5-groups" id="t5Groups" role="group" aria-label="${TEXT.ariaGroups}"></div>
        </div></div>
        <div class="t5-lives" id="t5Lives" aria-label="${TEXT.ariaLives}"></div>
        <form class="t5-form" id="t5Form" autocomplete="off">
          <input class="t5-input" id="t5Input" type="text" placeholder="${TEXT.placeholder}" enterkeyhint="go" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${TEXT.ariaGuess}">
          <button class="primary" type="submit">${TEXT.guess}</button>
        </form>
        <p class="t5-msg" id="t5Msg" aria-live="polite"></p>
        <button class="primary t5-next" id="t5Next" type="button" hidden>${TEXT.next}</button>
        <div class="actions">
          <button id="t5Give" type="button">${TEXT.give}</button>
        </div>
        </div>
      </div>
      <details class="t5-rules">
        <summary>${TEXT.rulesTitle}</summary>
        <ul>${TEXT.rules.map((r) => `<li>${r}</li>`).join("")}</ul>
      </details>
    </main>
    <div class="t5-modal" id="t5Modal" hidden>
      <div class="t5-modal-card" role="dialog" aria-modal="true" aria-labelledby="t5ModalTitle">
        <h2 id="t5ModalTitle"></h2>
        <p id="t5ModalText"></p>
        <ul class="t5-scores" id="t5Scores"></ul>
        <p class="win-perfect" id="t5Perfect" hidden>${TEXT.perfect}</p>
        <button class="primary" id="t5Share" type="button">${TEXT.share}</button>
        <button id="t5Again" type="button">${TEXT.again}</button>
        <p class="share-note" id="t5ShareNote" hidden></p>
        <button class="t5-link" id="t5See" type="button">${TEXT.seeLast}</button>
      </div>
    </div>`;

  const $ = (id) => document.getElementById(id);

  // On a phone the answer box must be visible without scrolling: put it (with the lives and messages) right under the list title.
  // On a computer it stays in the right-hand column.
  (function () {
    const card = root.querySelector(".t5-card"), side = root.querySelector(".t5-side"), board = $("t5Board"), head = root.querySelector(".page-head");
    const onPhone = ["t5Form", "t5Msg", "t5Next"].map($);
    const onComputer = ["t5Form", "t5Msg", "t5Next"].map($); // the hearts sit at the right end of the intro line instead
    const mq = matchMedia("(max-width: 640px)");
    // On a phone the "found" count and the hearts share one row (count on the left, hearts on the right), so the list title gets the whole line above.
    const count = $("t5Count"), lives = $("t5Lives"), headBox = root.querySelector(".t5-cardhead"), status = document.createElement("div");
    status.className = "t5-status";
    // "How to play" sits at the bottom of the right-hand column on a computer, and below the game on a phone
    const rules = document.querySelector(".t5-rules"), rulesHome = rules && rules.parentNode, rulesNext = rules && rules.nextSibling;
    const filter = $("t5Filter"), game = $("t5Game");
    function place() {
      if (mq.matches) game.parentNode.insertBefore(filter, game);
      if (rules) {
        if (mq.matches) { if (rules.parentNode !== rulesHome) rulesHome.insertBefore(rules, rulesNext); }
        else side.appendChild(rules);
      }
      if (mq.matches) {
        status.append(count, lives);
        [...onPhone, status].forEach((el) => card.insertBefore(el, board));
      } else {
        headBox.appendChild(count);
        head.appendChild(lives);
        status.remove();
        onComputer.forEach((el) => side.insertBefore(el, side.querySelector(".actions")));
        side.insertBefore(filter, side.querySelector(".actions")); // the topic choice sits between the answer box and "Give up"
      }
    }
    place();
    mq.addEventListener("change", place);
  })();

  // ---- Helpers ----
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9ა-ჰ]/g, "");
  function dist(a, b) { // number of small edits between two words (a swapped pair of letters counts as one)
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    for (let i = 2; i <= a.length; i++) for (let j = 2; j <= b.length; j++) if (a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); // two neighbouring letters swapped
    return d[a.length][b.length];
  }

  // Some lists have a tie: two names can share the same place (rank: 5). The "Top N" is the highest place.
  const rankOf = (i) => list.items[i].rank || i + 1;
  const topN = () => list.top || Math.max(...list.items.map((_, i) => rankOf(i))); // list.top = fixed size when the tie sits inside the five

  // ---- State ----
  let run = [], round = 0, list, found, lives, hints = 0, over, done = 0, points = [], timer; // points = one {got, total} per finished list; done = lists found in full
  const wanted = window.TOP5_LIST || new URLSearchParams(location.search).get("list"); // the list's own page sets TOP5_LIST; ?list=laliga-scorers also opens one list first (for testing)
  // ---- ANALYTICS (Google Analytics events; see consent.js) ----
  // Every event carries: which game, which puzzle, which language. "began" makes game_start fire once per game, on the player's first real action.
  const track = (name, extra) => { if (window.kpTrack) kpTrack(name, Object.assign({ game: "top5", puzzle_id: (wanted || "random"), site_lang: document.documentElement.lang === "ka" ? "ka" : "en" }, extra)); };
  let began = false;
  const begin = () => { if (!began) { began = true; track("game_start"); } };

  // The "memory": the last lists you saw are saved in this browser, so new games pick other lists.
  const MEMORY_KEY = "kp-top5-recent-" + (document.documentElement.lang === "ka" ? "ka" : "en");
  const MEMORY_LISTS = 15; // keep this well below the number of lists
  function readRecent() {
    try { const a = JSON.parse(localStorage.getItem(MEMORY_KEY)); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function saveSeen(id) { // newest first
    try { localStorage.setItem(MEMORY_KEY, JSON.stringify([id].concat(readRecent().filter((x) => x !== id)).slice(0, MEMORY_LISTS))); }
    catch (e) { /* storage is blocked: the game still works, just without the memory */ }
  }

  // Groups: the player picks All (lists mixed) or one group: Champions League, Domestic leagues or World Cup. Then one game stays in that group.
  // The group starts from ?group=ucl / leagues / wc (the home page boxes link there), or from the opened list's own group. No group = All.
  const GROUPS = ["ucl", "leagues", "wc"].filter((g) => LISTS.some((l) => l.group === g));
  let useWanted = true;
  let group = (() => {
    const fromList = LISTS.find((l) => l.id === wanted);
    if (fromList) return fromList.group || "";
    const g = new URLSearchParams(location.search).get("group");
    return GROUPS.includes(g) ? g : "";
  })();
  // The choice is a dropdown: the button shows the current group, the menu lists All + the 3 groups
  const dd = $("t5Dd"), ddBtn = $("t5DdBtn");
  const setOpen = (open) => { dd.classList.toggle("open", open); ddBtn.setAttribute("aria-expanded", String(open)); };
  ddBtn.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!dd.classList.contains("open")); });
  document.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  function drawGroups() {
    $("t5DdValue").textContent = group ? TEXT.groups[group] : TEXT.groupAll;
    const box = $("t5Groups"); box.innerHTML = "";
    ["", ...GROUPS].forEach((g) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = g ? TEXT.groups[g] : TEXT.groupAll;
      b.setAttribute("aria-pressed", String(g === group));
      b.onclick = () => {
        setOpen(false);
        if (g === group && !useWanted) return;
        group = g; useWanted = false; // a new choice starts a fresh game of that group
        try { const u = new URL(location.href); if (g) u.searchParams.set("group", g); else u.searchParams.delete("group"); u.searchParams.delete("list"); history.replaceState(null, "", u); } catch (e) {}
        drawGroups(); newRun();
      };
      box.appendChild(b);
    });
  }

  // A new game: pick 3 different lists of one group at random, not recently seen ones first (?list=id puts that list first)
  function newRun() {
    clearTimeout(timer);
    const recent = readRecent();
    const age = (i) => { const n = recent.indexOf(LISTS[i].id); return n < 0 ? Infinity : n; }; // bigger = seen longer ago
    const w = useWanted ? LISTS.findIndex((l) => l.id === wanted) : -1;
    let pool = LISTS.map((_, i) => i).filter((i) => !group || LISTS[i].group === group);
    if (pool.length < ROUNDS) pool = LISTS.map((_, i) => i); // a group with too few lists: play from all lists
    let idx = shuffle(pool).sort((a, b) => (age(a) === age(b) ? 0 : age(b) > age(a) ? 1 : -1));
    if (w >= 0) idx = [w, ...idx.filter((i) => i !== w)];
    run = idx.slice(0, ROUNDS); useWanted = false; round = 0; hints = 0; done = 0; points = []; began = false;
    $("t5Modal").hidden = true;
    start(LISTS[run[0]]);
  }

  function start(l) {
    saveSeen(l.id);
    list = l; list.items.forEach((it) => (it.shown = 0)); found = list.items.map(() => false); lives = LIVES; over = false; picked = -1;
    $("t5Game").hidden = false;
    $("t5Kicker").textContent = TEXT.kicker(round + 1, ROUNDS, topN());
    drawPips();
    $("t5Title").textContent = list.title;
    $("t5AsOf").textContent = TEXT.asOf(list.asOf);
    $("t5Next").hidden = true; $("t5Form").hidden = false; root.querySelector(".t5-tip").hidden = false;
    $("t5Msg").textContent = ""; $("t5Msg").className = "t5-msg";
    $("t5Input").value = ""; $("t5Input").disabled = false;
    $("t5Give").disabled = false;
    drawBoard(); drawLives();
    if (matchMedia("(pointer: fine)").matches) $("t5Input").focus();
  }

  function drawPips() {
    const box = $("t5Pips"); box.innerHTML = "";
    for (let i = 0; i < ROUNDS; i++) {
      const p = document.createElement("span");
      p.className = "t5-pip" + (i < points.length ? " done" : i === round ? " now" : "");
      box.appendChild(p);
    }
  }

  // lightbulb icon shown on rows whose first letter can still be revealed
  const HINT_ICON = `<button type="button" class="t5-hint-ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6.24 14.91A8.15 8.15 0 1 1 17.76 14.91C17 15.8 16.4 16.3 16.4 17Q16.4 17.6 15.8 17.6H8.2Q7.6 17.6 7.6 17C7.6 16.3 7 15.8 6.24 14.91ZM8.6 18.4H15.4Q16 18.4 15.95 19L15.7 20.9C15.5 22.3 14.5 23 13.2 23H10.8C9.5 23 8.5 22.3 8.3 20.9L8.05 19Q8 18.4 8.6 18.4Z"/></svg></button>`;

  // The row the player picked (-1 = none). Picking only helps the player focus: a guess still counts for whichever place it matches.
  let picked = -1;
  function pick(i) {
    if (over || found[i]) return;
    picked = i; drawBoard();
    const inp = $("t5Input"); if (!inp.disabled) inp.focus();
  }
  function drawBoard(reveal) {
    if (picked >= 0 && (over || found[picked])) picked = found.findIndex((f) => !f);
    if (over) picked = -1;
    const b = $("t5Board"); b.innerHTML = "";
    list.items.forEach((it, i) => {
      const li = document.createElement("li");
      li.className = "t5-row" + (found[i] ? " found" : reveal ? " missed" : "");
      const show = found[i] || reveal;
      li.innerHTML = `<span class="t5-rank">${rankOf(i)}</span><span class="t5-name"></span><span class="t5-val"></span>`;
      const nm = li.querySelector(".t5-name");
      if (show) nm.textContent = it.name;
      else if (it.shown) nm.textContent = hintStart(it) + " …";
      else nm.classList.add("t5-blank");
      li.querySelector(".t5-val").textContent = show ? `${it.value} ${list.unit}` : "";
      // A hidden row can be clicked to show one more letter of its name each time (the last letter is never shown)
      // A hidden row can be picked: it is highlighted and the name field gets the focus, ready to type a name for it
      if (!show && !over) {
        li.classList.add("pickable");
        if (i === picked) li.classList.add("picked");
        li.addEventListener("click", () => pick(i));
      }
      // Only the bulb gives a hint: every click shows one more letter of the name (the last letter is never shown)
      if (!show && !over && it.shown < maxHint(it)) {
        li.insertAdjacentHTML("beforeend", HINT_ICON);
        li.classList.add("can-hint");
        const bulb = li.querySelector(".t5-hint-ic");
        bulb.setAttribute("aria-label", TEXT.hintAria);
        bulb.addEventListener("click", (e) => { e.stopPropagation(); hint(i); });
      }
      b.appendChild(li);
    });
    const nFound = found.filter(Boolean).length, nTotal = list.items.length;
    // Full words for a computer and for screen readers; on a phone only "✓ 0/5" is shown (see the Top 5 block at the end of paper.css)
    $("t5Count").innerHTML = `<span class="c-full">${TEXT.found(nFound, nTotal)}</span><span class="c-short" aria-hidden="true">✓ ${nFound}/${nTotal}</span>`;
  }
  // Lives are hearts (a filled heart = a life left, an outline = a life lost). No word next to them.
  const HEART = '<svg viewBox="0 1.6 24 21.6" width="22" height="20" aria-hidden="true"><path class="px-full" d="M12 21.2C11.6 21.2 11.2 21.05 10.9 20.75L4.3 14.6C2.9 13.3 2 11.6 2 9.6C2 6.3 4.5 3.8 7.6 3.8C9.2 3.8 10.5 4.5 11.5 5.5L11.75 5.75Q12 5.95 12.25 5.75L12.5 5.5C13.5 4.5 14.8 3.8 16.4 3.8C19.5 3.8 22 6.3 22 9.6C22 11.6 21.1 13.3 19.7 14.6L13.1 20.75C12.8 21.05 12.4 21.2 12 21.2Z"/><path class="px-line" d="M12 21.2C11.6 21.2 11.2 21.05 10.9 20.75L4.3 14.6C2.9 13.3 2 11.6 2 9.6C2 6.3 4.5 3.8 7.6 3.8C9.2 3.8 10.5 4.5 11.5 5.5L11.75 5.75Q12 5.95 12.25 5.75L12.5 5.5C13.5 4.5 14.8 3.8 16.4 3.8C19.5 3.8 22 6.3 22 9.6C22 11.6 21.1 13.3 19.7 14.6L13.1 20.75C12.8 21.05 12.4 21.2 12 21.2Z" fill="none" stroke="currentColor" stroke-width="2" transform="translate(1.2 1.3) scale(.9)"/></svg>'; // Saba's rounded heart: filled when a life is left, outline when it is lost
  function drawLives() {
    const box = $("t5Lives"); box.innerHTML = "";
    box.setAttribute("role", "img"); box.setAttribute("aria-label", `${TEXT.ariaLives}: ${lives}/${LIVES}`);
    for (let i = 0; i < LIVES; i++) { const h = document.createElement("span"); h.className = "t5-heart" + (i >= lives ? " lost" : ""); h.innerHTML = HEART; box.appendChild(h); }
  }
  function say(text, kind) { const m = $("t5Msg"); m.textContent = text; m.className = "t5-msg" + (kind ? " " + kind : ""); }

  // Which place does this guess belong to? -1 = nobody, -2 = too vague, index = place
  function match(raw) {
    const g = norm(raw);
    if (!g) return -3;
    if ((list.ambiguous || []).some((w) => norm(w) === g)) return -2;
    let best = -1;
    list.items.forEach((it, i) => {
      const base = [it.name, ...(it.alt || [])].map(norm).filter(Boolean);
      const names = base.concat(base.filter((n) => /[ა-ჰ]{4,}ი$/.test(n)).map((n) => n.slice(0, -1))); // Georgian names end in -ი: "კეინ" counts as "კეინი"
      const ok = names.some((n) => n === g || (g.length >= 6 && n.length >= 6 && dist(g, n) <= 1));
      if (ok && best < 0) best = i;
    });
    return best;
  }

  function guess(e) {
    e.preventDefault();
    if (over) return;
    const raw = $("t5Input").value;
    const i = match(raw);
    if (i === -3) return;
    begin();
    $("t5Input").value = "";
    if (i === -2) return say(TEXT.vague);
    if (i >= 0) {
      if (found[i]) return say(TEXT.already(list.items[i].name));
      found[i] = true; list.items[i].hint = "";
      drawBoard(); say(TEXT.yes(list.items[i].name, rankOf(i)), "good");
      if (found.every(Boolean)) finish();
      return;
    }
    lives--; drawLives(); say(TEXT.notIn(topN()), "bad");
    const g = $("t5Game"); g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake");
    if (lives <= 0) finish();
  }

  // Hints: every click on the bulb shows one more letter, counted from the start of the name (spaces do not count).
  // The name is never shown in full: the last letter always stays hidden.
  const nameLetters = (it) => Array.from(it.name).filter((c) => c !== " ").length;
  const maxHint = (it) => nameLetters(it) - 1;
  function hintStart(it) {
    let out = "", n = 0;
    for (const c of Array.from(it.name)) {
      if (c !== " ") { if (n === it.shown) break; n++; }
      out += c;
    }
    return out.trim();
  }
  function hint(i) {
    const n = list.items[i];
    if (over || found[i] || n.shown >= maxHint(n)) return;
    begin();
    n.shown++; hints++; drawBoard();
    say(TEXT.hintMsg(hintStart(n)));
  }

  // End of one list (all found, out of lives, or gave up). The points are counted, the answers are shown,
  // and the player moves on with the "Next list" button. After the last list the result appears.
  function finish() {
    over = true;
    $("t5Input").disabled = true; $("t5Give").disabled = true;
    const got = found.filter(Boolean).length;
    points.push({ got, total: list.items.length });
    if (got === list.items.length) done++;
    drawBoard(true); drawPips();
    say(TEXT.listPoints(got), "good");
    $("t5Form").hidden = true; root.querySelector(".t5-tip").hidden = true;
    if (round + 1 < ROUNDS) {
      $("t5Next").hidden = false;
      if (matchMedia("(pointer: fine)").matches) timer = setTimeout(() => $("t5Next").focus(), 300);
    } else {
      timer = setTimeout(modal, 1400);
    }
  }
  const score = () => points.reduce((a, p) => a + p.got, 0);
  const maxScore = () => points.reduce((a, p) => a + p.total, 0);

  function modal() {
    const s = score(), max = maxScore(), all = s === max;
    if (began) track("game_complete", { result: all ? "win" : "normal", score: s, total: max, lists_done: done, hints_used: hints }); // no event if the player never touched the game
    $("t5ModalTitle").textContent = `${s} / ${max}`;
    $("t5ModalText").textContent = TEXT.resultText + (hints ? " " + TEXT.hintsUsed(hints) : "");
    $("t5Scores").innerHTML = points.map((p, i) => `<li><span>${TEXT.listLabel(i + 1)}</span><b>${p.got} / ${p.total}</b></li>`).join("");
    // All names found: Share is the main button. Otherwise "Play again" is the main button and Share comes second.
    const share = $("t5Share"), again = $("t5Again");
    share.className = all ? "primary" : ""; again.className = all ? "" : "primary";
    share.style.order = all ? 1 : 2; again.style.order = all ? 2 : 1;
    $("t5Perfect").hidden = !(s > 0 && hints === 0);
    $("t5ShareNote").hidden = true;
    $("t5Modal").hidden = false;
    $("t5Again").focus();
  }

  async function share() {
    track("share", { method: "result" });
    const url = location.origin + location.pathname + "?utm_source=share&utm_medium=social&utm_campaign=top5";
    const text = `${TEXT.shareTitle}\n${TEXT.shareScore(score(), maxScore(), TEXT.shareHelp(hints))}`;
    const full = `${text}\n${url}`;
    const note = $("t5ShareNote");
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ text: full }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    if (window.KPShare) { KPShare.open({ anchor: $("t5Share"), text, url, note }); return; } // computers: WhatsApp / Facebook / X / Copy
    try { await navigator.clipboard.writeText(full); note.textContent = TEXT.copied; } catch (e) { note.textContent = full; }
    note.hidden = false;
    clearTimeout(note._t); note._t = setTimeout(() => (note.hidden = true), 4000);
  }

  $("t5Form").addEventListener("submit", guess);
  // A tap anywhere outside the rows and the name field unpicks the row
  document.addEventListener("click", (e) => {
    if (picked < 0 || e.target.closest(".t5-row, #t5Form")) return;
    picked = -1; drawBoard();
  });
  $("t5Give").addEventListener("click", () => { if (!over) finish(); });
  $("t5Next").addEventListener("click", () => { if (over && round + 1 < ROUNDS) { round++; start(LISTS[run[round]]); window.scrollTo(0, 0); } });
  $("t5Share").addEventListener("click", share);
  $("t5Again").addEventListener("click", newRun);
  $("t5See").addEventListener("click", () => { $("t5Modal").hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("t5Modal").hidden = true; });

  drawGroups(); newRun();
})();
