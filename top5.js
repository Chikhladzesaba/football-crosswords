// Top 5: one game = 3 lists. A list is shown with empty places. Type names: a right name fills its place, a wrong one costs a life.
// Every right name is 1 point. All 3 lists are always played: when one ends (all found, out of lives, or give up) the player moves to the next.
// Lists are in top5-lists.js (English) or top5-lists-ka.js (Georgian). Test version.
// All words the player sees are in the TEXT block below. A language file can replace any of them with window.TOP5_TEXT.
(function () {
  const root = document.getElementById("top5");
  const LISTS = window.TOP5_LISTS || [];
  if (!root || !LISTS.length) return;

  const plural = (n) => (n === 1 ? "" : "s");
  const withHints = (h) => (h ? `${h} hint${plural(h)}` : "no hints");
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
    challenge: "Challenge a friend", shareImage: "Share as a picture", saveImage: "Save the picture", again: "Play again", seeLast: "See the last list",
    copied: "Copied! Send it to a friend.",
    inviteLabel: "Send with", emailField: "Friend's email", emailSend: "Send", copy: "Copy", more: "More",
    pasteInMessenger: "The text and link are copied. Paste them in the Messenger chat.",
    emailNote: "Your email app opens with the text ready. If it does not, use Copy.",
    emailSubject: () => "I challenge you to a duel!",
    challengeText: (score, total, h) => `I challenge you to a duel! This is my score in guessing the football Top 5s: ${score}/${total}, ${withHints(h)}. See if you can beat me.`,
    invited: (score, total, h) => `A friend challenged you to a duel${score === null ? "" : ` and got ${score}/${total}`}${h === null ? "" : `, ${withHints(h)}`}. You get the same list.${h === null ? "" : " If the scores are equal, fewer hints win."}`,
    duelWon: "You won the duel! 🏆", duelDraw: "It's a draw! 🤝", duelLost: "You lost this one, but never mind.",
    duelFewer: "Same score, but you used fewer hints.", duelMore: "Same score, but your friend used fewer hints.",
    duelYou: "You", duelFriend: "Your friend", withHints,
    duel: "Duel", duelTitle: "Play against a friend",
    duelRules: ["You both get the same list to guess.", "Whoever guesses more wins the round. If the points are equal, whoever used fewer hints wins."],
    duelBest: (title) => `Your best list goes to the duel: ${title}`,
    duelStart: "Let's start", close: "Close",
    room: { // the duel room (duel-room.js)
      tabNew: "New room", tabCode: "Join a room", rule: "Win more rounds and the duel is yours.", number: "Room number", askNumber: "Type the number here", enter: "Enter", badNumber: "The number must have 6 digits.", notFound: "There is no room with this number. Ask your friend for it.",
      name: "Your name", create: "Create a room", wait: "One moment…", short: "Write your name",
      ready: "The room is ready!", readyText: "Tell your friend the room number or send the link.",
      invites: (name) => `${name} challenges you to a duel!`, welcome: "The duel room",
      full: "The room is already full.", missing: "This room no longer exists.", error: "The room did not open. Try again.", unsaved: "The result was not saved. Try again.",
      retry: "Try again", solo: "Play without a room", seeResult: "See the result", leave: "Leave the room", last: "Back to my last duel",
      rounds: "Rounds", topic: "Topic", hintLimit: "Hints per round", fewer: "Fewer", moreHints: "More", hintsLeft: (n) => (n ? `${n} hint${plural(n)} left` : "no hints left"),
      settings: (n, topic, h) => `${n} round${plural(n)}, ${h} hint${plural(h)} in each. Topic: ${topic}`, round: (n) => `Round ${n}`, roundOf: (n, total) => `Round ${n}/${total}`, next: "Next round",
      finished: "The rounds are over!", oneMore: "New duel", points: "Points", byPoints: (won) => (won ? "The rounds are tied, but you scored more points." : "The rounds are tied, but your friend scored more points."),
      byHints: (won) => (won ? "Rounds and points are tied, but you used fewer hints." : "Rounds and points are tied, but your friend used fewer hints."),
      waiting: "Waiting for your friend. The result will show up here when they finish.", empty: "Friend", notYet: "not played yet",
      turn: "Your friend has already started a new duel. It's your turn!", total: "Overall score",
      text: (number) => `I challenge you to a duel! Let's see who is better at guessing football Top 5s. Room number: ${number}`,
    },
    reply: "Send the result to your friend",
    replyText: (mine, friend, result) => `The duel is over! Me: ${mine}. You: ${friend}. ${result > 0 ? "I won!" : result < 0 ? "You won!" : "It's a draw!"}`,
    replySubject: "The duel is over!",
    picture: { title: "Guess the Top 5", lines: (score, total) => ["Let's duel!", `My score: ${score}/${total}`] },
  }, window.TOP5_TEXT || {});
  const LIVES = 3;
  const ROUNDS = Math.min(3, LISTS.length);

  // Crossed swords (Lucide icons, ISC licence)
  const SWORDS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5L18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2"/></svg>';
  // Small solid icons for the duel room: the hint bulb and a cup (the same cup as in the records of the other games)
  const icon = (d) => `<svg class="t5-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const BULB = icon("M6.24 14.91A8.15 8.15 0 1 1 17.76 14.91C17 15.8 16.4 16.3 16.4 17Q16.4 17.6 15.8 17.6H8.2Q7.6 17.6 7.6 17C7.6 16.3 7 15.8 6.24 14.91ZM8.6 18.4H15.4Q16 18.4 15.95 19L15.7 20.9C15.5 22.3 14.5 23 13.2 23H10.8C9.5 23 8.5 22.3 8.3 20.9L8.05 19Q8 18.4 8.6 18.4Z"), CUP = `<svg class="t5-ic" viewBox="2.6 2.5 18.8 18.5" fill="currentColor" aria-hidden="true"><path d="M6.5 2.5h11v6.8a5.5 5.5 0 0 1-11 0z"/><rect x="10.8" y="14" width="2.4" height="3.6"/><rect x="7" y="17.4" width="10" height="3.6" rx="1.2"/><path d="M6.6 4.6H3.8v1.6a3.8 3.8 0 0 0 3.6 3.8M17.4 4.6h2.8v1.6a3.8 3.8 0 0 1-3.6 3.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
  root.innerHTML = `
    <main class="narrow">
      <div class="page-head"><div class="ph-text"><h1>${TEXT.h1}</h1><p class="intro" id="t5Intro">${TEXT.intro}</p></div><span class="pill" data-pill id="t5Kicker"></span></div>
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
        </div><button id="t5DuelBtn" type="button" aria-haspopup="dialog" aria-pressed="false">${SWORDS}<span>${TEXT.duel}</span></button></div>
        <div class="t5-lives" id="t5Lives" aria-label="${TEXT.ariaLives}"></div>
        <form class="t5-form" id="t5Form" autocomplete="off">
          <input class="t5-input" id="t5Input" type="text" placeholder="${TEXT.placeholder}" enterkeyhint="go" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${TEXT.ariaGuess}">
          <button class="primary" type="submit">${TEXT.guess}</button>
        </form>
        <p class="t5-msg" id="t5Msg" aria-live="polite"></p>
        <button class="primary t5-next" id="t5Next" type="button" hidden>${TEXT.next}</button>
        <button class="t5-next" id="t5Send" type="button" hidden>${SWORDS}<span>${TEXT.challenge}</span></button>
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
        <p id="t5Duel" hidden></p>
        <ul class="t5-scores" id="t5Scores"></ul>
        <p class="win-perfect" id="t5Perfect" hidden>${TEXT.perfect}</p>
        <p id="t5Best" hidden></p>
        <button class="primary" id="t5Share" type="button">${TEXT.challenge}</button>
        <div id="t5Invite" role="group" aria-label="${TEXT.inviteLabel}" hidden></div>
        <p class="share-note" id="t5ShareNote" role="status" hidden></p>
        <button id="t5Image" type="button"></button>
        <button id="t5Again" type="button">${TEXT.again}</button>
        <button class="t5-link" id="t5See" type="button">${TEXT.seeLast}</button>
      </div>
    </div>
    <div class="t5-modal" id="t5DuelBox" hidden>
      <div class="t5-modal-card" role="dialog" aria-modal="true" aria-labelledby="t5DuelTitle" tabindex="-1" style="outline: 0">
        <div class="t5-room-head"><h2 id="t5DuelTitle"></h2><button id="t5RoomX" type="button" aria-label="${TEXT.close}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <div class="t5-room-body">
        <div id="t5RoomTabs" role="group"><button type="button" data-tab="new">${TEXT.room.tabNew}</button><button type="button" data-tab="code">${TEXT.room.tabCode}</button></div>
        <p id="t5RoomText" aria-live="polite"></p>
        <ol id="t5DuelRules">${TEXT.duelRules.map((r) => `<li>${r}</li>`).join("")}</ol>
        <div id="t5RoomScore"></div>
        <form id="t5RoomForm" novalidate>
          <div id="t5RoomSet">
            <fieldset><legend>${TEXT.room.rounds}</legend>${[1, 3, 5].map((n) => `<label><input type="radio" name="rounds" value="${n}"${n === 3 ? " checked" : ""}><span>${n}</span></label>`).join("")}</fieldset>
            <div class="t5-room-row" role="group" aria-label="${TEXT.room.hintLimit}"><span>${TEXT.room.hintLimit}</span><button type="button" id="t5HintLess" aria-label="${TEXT.room.fewer}">−</button><output id="t5HintMax">5</output><button type="button" id="t5HintMore" aria-label="${TEXT.room.moreHints}">+</button></div>
            <label class="t5-room-topic"><span>${TEXT.room.topic}</span><select id="t5RoomTopic">${["", "ucl", "leagues", "wc"].filter((g) => !g || LISTS.some((l) => l.group === g)).map((g) => `<option value="${g}">${g ? TEXT.groups[g] : TEXT.groupAll}</option>`).join("")}</select></label>
          </div>
          <input id="t5RoomName" maxlength="15" autocomplete="nickname" enterkeyhint="go" placeholder="${TEXT.room.name}" aria-label="${TEXT.room.name}"></form>
        <form id="t5CodeForm" novalidate><input id="t5CodeInput" inputmode="numeric" maxlength="7" autocomplete="off" enterkeyhint="go" placeholder="${TEXT.room.number}" aria-label="${TEXT.room.number}"></form>
        <div id="t5RoomNumber"><span>${TEXT.room.number}</span><b></b></div>
        <div id="t5RoomSend"></div>
        <button class="primary" id="t5DuelGo" type="button"></button>
        <button class="t5-link" id="t5DuelNo" type="button"></button>
        <button class="t5-link" id="t5RoomOther" type="button"></button>
        </div>
      </div>
    </div>`;

  const $ = (id) => document.getElementById(id);

  // On a phone the answer box must be visible without scrolling: put it (with the lives and messages) right under the list title.
  // On a computer it stays in the right-hand column.
  (function () {
    const card = root.querySelector(".t5-card"), side = root.querySelector(".t5-side"), board = $("t5Board"), head = root.querySelector(".page-head");
    const onPhone = ["t5Form", "t5Msg", "t5Next", "t5Send"].map($);
    const onComputer = ["t5Form", "t5Msg", "t5Next", "t5Send"].map($); // the hearts sit at the right end of the intro line instead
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
  let run = [], round = 0, list, found, lives, hints = 0, hintsBefore = 0, over, done = 0, points = [], timer; // points = one {i, got, total, hints} per finished list; done = lists found in full
  const wanted = window.TOP5_LIST || new URLSearchParams(location.search).get("list"); // the list's own page sets TOP5_LIST; ?list=laliga-scorers also opens one list first (for testing)
  // A duel is one list. A friend's challenge: ?play=ucl-scorers opens exactly that list.
  // The names are the short English ids in both languages (Georgian lists carry them as "twin"), so the link stays short and works even if the order of the list file changes.
  const shortId = (l) => l.twin || l.id;
  let invite = LISTS.findIndex((l) => shortId(l) === new URLSearchParams(location.search).get("play")); // -1 = no link or a broken one: a normal game
  // &s=4&h=2 in the link is the friend's score and number of hints, so both can be compared at the end without a server. (It can be changed by hand in the link: fine between friends, not for prizes.)
  const inviteTotal = invite >= 0 ? LISTS[invite].items.length : 0;
  let friendScore = invite >= 0 && /^\d{1,2}$/.test(new URLSearchParams(location.search).get("s") || "") ? Number(new URLSearchParams(location.search).get("s")) : null;
  if (friendScore > inviteTotal) friendScore = null;
  let friendHints = friendScore !== null && /^\d{1,3}$/.test(new URLSearchParams(location.search).get("h") || "") ? Number(new URLSearchParams(location.search).get("h")) : null; // null = an older link without hints
  // Who won: more names first. Everybody can reach the full score with hints, so with equal scores fewer hints win. 1 = the player, -1 = the friend, 0 = a draw
  const duelResult = () => Math.sign(sent.got - friendScore) || (friendHints === null ? 0 : Math.sign(friendHints - sent.hints));
  let invited = false; // true while the player is on the friend's list
  let sent = null; // the finished list that goes to the friend: one entry of points
  let room = null; // the open duel room: { code, rows, round, pending }. See "Duel room" below.
  function drawDuel() {
    $("t5Kicker").textContent = room || invited ? TEXT.duel : TEXT.kicker(round + 1, run.length, topN());
    const topic = room ? room.rows[0].topic : group; // in a room: the room's topic
    $("t5DdValue").textContent = topic ? TEXT.groups[topic] : TEXT.groupAll;
    $("t5DuelBtn").setAttribute("aria-pressed", String(!!room));
  }

  // ---- ANALYTICS (Google Analytics events; see consent.js) ----
  // Every event carries: which game, which puzzle, which language. "began" makes game_start fire once per game, on the player's first real action.
  const track = (name, extra) => { if (window.kpTrack) kpTrack(name, Object.assign({ game: "top5", puzzle_id: (room ? "room" : invited ? "challenge" : wanted || "random"), site_lang: document.documentElement.lang === "ka" ? "ka" : "en" }, extra)); };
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
    leaveRoom();
    const recent = readRecent();
    const age = (i) => { const n = recent.indexOf(LISTS[i].id); return n < 0 ? Infinity : n; }; // bigger = seen longer ago
    const w = useWanted ? LISTS.findIndex((l) => l.id === wanted) : -1;
    let pool = LISTS.map((_, i) => i).filter((i) => !group || LISTS[i].group === group);
    if (pool.length < ROUNDS) pool = LISTS.map((_, i) => i); // a group with too few lists: play from all lists
    let idx = shuffle(pool).sort((a, b) => (age(a) === age(b) ? 0 : age(b) > age(a) ? 1 : -1));
    if (w >= 0) idx = [w, ...idx.filter((i) => i !== w)];
    invited = invite >= 0;
    run = invited ? [invite] : idx.slice(0, ROUNDS); invite = -1; useWanted = false; // the friend's list is played once, "Play again" picks new ones
    if (!invited) friendScore = friendHints = null;
    if (!invited && new URLSearchParams(location.search).has("play")) { try { const u = new URL(location.href); u.searchParams.delete("play"); u.searchParams.delete("s"); u.searchParams.delete("h"); history.replaceState(null, "", u); } catch (e) {} }
    $("t5Intro").textContent = invited ? TEXT.invited(friendScore, inviteTotal, friendHints) : TEXT.intro;
    round = 0; hints = 0; done = 0; points = []; began = false;
    $("t5Modal").hidden = true;
    start(LISTS[run[0]]);
  }

  function start(l) {
    saveSeen(l.id);
    list = l; list.items.forEach((it) => (it.shown = 0)); found = list.items.map(() => false); lives = LIVES; over = false; picked = -1;
    $("t5Game").hidden = false;
    hintsBefore = hints;
    drawDuel(); drawPips();
    $("t5Send").querySelector("span").textContent = room ? TEXT.room.seeResult : TEXT.challenge;
    $("t5Title").textContent = list.title;
    $("t5AsOf").textContent = TEXT.asOf(list.asOf);
    $("t5Next").hidden = $("t5Send").hidden = true; $("t5Form").hidden = false; root.querySelector(".t5-tip").hidden = false;
    $("t5Msg").textContent = ""; $("t5Msg").className = "t5-msg";
    $("t5Input").value = ""; $("t5Input").disabled = false;
    $("t5Give").disabled = false;
    drawBoard(); drawLives();
    if (matchMedia("(pointer: fine)").matches) $("t5Input").focus();
  }

  function drawPips() {
    const box = $("t5Pips"); box.innerHTML = "";
    for (let i = 0; i < run.length; i++) {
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
      if (!show && !over && it.shown < maxHint(it) && hintsLeft() > 0) {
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
    $("t5Count").innerHTML = `<span class="c-full">${TEXT.found(nFound, nTotal)}</span><span class="c-short" aria-hidden="true">✓ ${nFound}/${nTotal}</span>` +
      (room && room.started && !over ? `<span class="t5-left" role="img" aria-label="${TEXT.room.hintsLeft(hintsLeft())}">${BULB} ${hintsLeft()}</span>` : "");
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
  // In a duel room the number of hints in a round is limited (chosen when the room is made). hints starts from 0 in every round there.
  const hintsLeft = () => (room && room.started ? Math.max(0, room.rows[0].hint_limit - hints) : Infinity);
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
    if (over || found[i] || n.shown >= maxHint(n) || hintsLeft() < 1) return;
    begin();
    n.shown++; hints++; drawBoard();
    say(TEXT.hintMsg(hintStart(n)) + (room && room.started ? ` ${TEXT.room.hintsLeft(hintsLeft()).replace(/^[a-z]/, (c) => c.toUpperCase())}.` : ""));
  }

  // End of one list (all found, out of lives, or gave up). The points are counted, the answers are shown,
  // and the player moves on with the "Next list" button. After the last list the result appears.
  function finish() {
    over = true;
    $("t5Input").disabled = true; $("t5Give").disabled = true;
    const got = found.filter(Boolean).length;
    points.push({ i: run[round], got, total: list.items.length, hints: hints - hintsBefore });
    if (got === list.items.length) done++;
    drawBoard(true); drawPips();
    say(TEXT.listPoints(got), "good");
    $("t5Form").hidden = true; root.querySelector(".t5-tip").hidden = true;
    const last = round + 1 >= run.length;
    if (last && began) track("game_complete", { result: score() === maxScore() ? "win" : "normal", score: score(), total: maxScore(), lists_done: done, hints_used: hints }); // no event if the player never touched the game
    if (room) { // a duel in a room: save the result, then open the room
      const p = points[0];
      room.pending.push({ round: room.round, list: shortId(list), score: p.got, total: p.total, hints: p.hints });
      $("t5Send").hidden = false;
      refreshRoom(); timer = setTimeout(() => openBox(), 1400);
      return;
    }
    if (!last) $("t5Next").hidden = $("t5Send").hidden = false;
    if (last) timer = setTimeout(() => modal(invited, invited), 1400);
    else if (matchMedia("(pointer: fine)").matches) timer = setTimeout(() => $("t5Next").focus(), 300);
  }
  function nextList() {
    if (round + 1 < run.length) { clearTimeout(timer); round++; $("t5Modal").hidden = true; start(LISTS[run[round]]); } else newRun();
    window.scrollTo(0, 0);
  }
  const score = () => points.reduce((a, p) => a + p.got, 0);
  const maxScore = () => points.reduce((a, p) => a + p.total, 0);

  // The result window. one = only the list that has just ended (a duel); otherwise the whole game. open = the "send" panel is open from the start.
  // Only one list goes to the friend: the one just played, or the best one when the window shows the whole game.
  function modal(one, open) {
    clearTimeout(timer);
    $("t5Image").before($("t5Invite"), $("t5ShareNote")); // the room window borrows the "send" panel
    sent = one ? points[points.length - 1] : points.slice().sort((a, b) => b.got / b.total - a.got / a.total || a.hints - b.hints)[0];
    const s = one ? sent.got : score(), max = one ? sent.total : maxScore(), used = one ? sent.hints : hints;
    $("t5ModalTitle").textContent = `${s} / ${max}`;
    $("t5ModalText").textContent = TEXT.resultText + (used ? " " + TEXT.hintsUsed(used) : "");
    $("t5Scores").innerHTML = one ? "" : points.map((p, i) => `<li><span>${TEXT.listLabel(i + 1)}</span><b>${p.got} / ${p.total}</b></li>`).join("");
    $("t5Best").hidden = one; $("t5Best").textContent = TEXT.duelBest(LISTS[sent.i].title);
    $("t5Again").textContent = round + 1 < run.length ? TEXT.next : TEXT.again;
    $("t5See").textContent = one ? TEXT.close : TEXT.seeLast;
    const duel = friendScore !== null, box = $("t5Duel"); // the player came from a friend's link: show who won
    box.hidden = !duel;
    if (duel) {
      const won = duelResult();
      const lines = [`${TEXT.duelYou}: ${resultLine(s, max, used)}`, `${TEXT.duelFriend}: ${resultLine(friendScore, max, friendHints)}`];
      if (won && s === friendScore) lines.unshift(won > 0 ? TEXT.duelFewer : TEXT.duelMore);
      box.innerHTML = `<b>${won > 0 ? TEXT.duelWon : won < 0 ? TEXT.duelLost : TEXT.duelDraw}</b>` + lines.map((l) => `<span>${l}</span>`).join("");
    }
    $("t5Share").textContent = duel ? TEXT.reply : TEXT.challenge;
    $("t5Perfect").hidden = !(s > 0 && used === 0);
    $("t5ShareNote").hidden = true;
    $("t5Modal").hidden = false;
    $("t5Invite").hidden = true; $("t5Share").setAttribute("aria-expanded", "false");
    $("t5Share").focus();
    if (open) { drawInvite(); $("t5Invite").hidden = false; $("t5Share").setAttribute("aria-expanded", "true"); }
    preparePicture();
  }

  const resultLine = (s, max, h) => `${s}/${max}` + (h === null ? "" : `, ${TEXT.withHints(h)}`); // "4/5, 2 hints"
  const onPhone = () => matchMedia("(pointer: coarse)").matches;
  // The link opens the same list for the friend. The utm_ parts let Google Analytics count visits that came from a challenge.
  const challengeUrl = () => location.origin + (document.documentElement.lang === "ka" ? "/gamoicani-top5/" : "/top5/") +
    "?play=" + shortId(LISTS[sent.i]) + "&s=" + sent.got + "&h=" + sent.hints + "&utm_source=friend_challenge&utm_medium=share&utm_campaign=challenge";
  function showNote(text) {
    const note = $("t5ShareNote");
    note.textContent = text; note.hidden = false;
    clearTimeout(note._t); note._t = setTimeout(() => (note.hidden = true), 4000);
  }

  // "Challenge a friend" opens an email field and a row of icons. Each one opens that app with the message ready, the player only sends it.
  // The picture has its own button, because on some phones the app keeps the picture and drops the link.
  const svg = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${d}</svg>`;
  const LINE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = { // WhatsApp and Messenger logos: Simple Icons (CC0)
    whatsapp: svg('<path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>'),
    messenger: svg('<path fill="currentColor" d="M12 0C5.24 0 0 4.952 0 11.64c0 3.499 1.434 6.521 3.769 8.61a.96.96 0 0 1 .323.683l.065 2.135a.96.96 0 0 0 1.347.85l2.381-1.053a.96.96 0 0 1 .641-.046A13 13 0 0 0 12 23.28c6.76 0 12-4.952 12-11.64S18.76 0 12 0m6.806 7.44c.522-.03.971.567.63 1.094l-4.178 6.457a.707.707 0 0 1-.977.208l-3.87-2.504a.44.44 0 0 0-.49.007l-4.363 3.01c-.637.438-1.415-.317-.995-.966l4.179-6.457a.706.706 0 0 1 .977-.21l3.87 2.505c.15.097.344.094.491-.007l4.362-3.008a.7.7 0 0 1 .364-.13"/>'),
    copy: svg(`<g ${LINE}><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/></g>`),
    more: svg('<g fill="currentColor"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></g>'),
  };
  function toggleInvite() {
    const box = $("t5Invite"), open = box.hidden;
    if (open) drawInvite();
    box.hidden = !open; $("t5Share").setAttribute("aria-expanded", String(open));
    if (open) box.scrollIntoView({ block: "nearest" });
  }
  function drawInvite(message, kind = "challenge") { // message = { text, url, subject }; without it the result of the last list is sent
    // After a duel the message carries the result back to the friend, and its link opens a new game instead of the same list
    const enc = encodeURIComponent, duel = friendScore !== null;
    const { text, url, subject } = message || {
      url: duel ? challengeUrl().replace(/play=.*&utm_source/, "utm_source") : challengeUrl(),
      text: duel ? TEXT.replyText(resultLine(sent.got, sent.total, sent.hints), resultLine(friendScore, sent.total, friendHints), duelResult()) : TEXT.challengeText(sent.got, sent.total, sent.hints),
      subject: duel ? TEXT.replySubject : TEXT.emailSubject(),
    };
    const full = `${text}\n${url}`;
    const box = $("t5Invite"); box.innerHTML = "";
    const copyAll = async (done) => { try { await navigator.clipboard.writeText(full); showNote(done); } catch (e) { showNote(full); } };
    // The address goes straight into the player's own email app (mailto:). It is never saved and never sent to us or to Analytics.
    const form = document.createElement("form");
    form.innerHTML = `<input type="email" required autocomplete="off" placeholder="${TEXT.emailField}" aria-label="${TEXT.emailField}"><button type="submit">${TEXT.emailSend}</button>`;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      track("share", { method: kind + "_email" });
      const a = document.createElement("a");
      a.href = `mailto:${enc(form.querySelector("input").value.trim()).replace("%40", "@")}?subject=${enc(subject)}&body=${enc(full.replace("\n", "\r\n"))}`;
      a.click(); showNote(TEXT.emailNote);
    });
    const row = document.createElement("div"); row.className = "t5-inv-row";
    if (kind === "room") box.append(row); else box.append(form, row); // a room is sent as a link or a number, without email
    const add = (id, name, href, onclick) => {
      const el = document.createElement(href ? "a" : "button");
      if (href) { el.href = href; if (href.startsWith("https:")) { el.target = "_blank"; el.rel = "noopener noreferrer"; } } else el.type = "button";
      el.dataset.app = id;
      el.innerHTML = `<span class="t5-inv-ic">${ICONS[id]}</span><span class="t5-inv-name">${name}</span>`;
      el.addEventListener("click", () => { track("share", { method: kind + "_" + id }); if (onclick) onclick(); });
      row.appendChild(el);
    };
    add("copy", TEXT.copy, "", () => copyAll(TEXT.copied));
    // Messenger takes only the link, not the text, so the message is also copied for pasting. On a computer it has no share link without a Facebook app id: only the chats open.
    if (onPhone()) add("messenger", "Messenger", "fb-messenger://share/?link=" + enc(url), () => copyAll(TEXT.pasteInMessenger));
    else add("messenger", "Messenger", "https://www.facebook.com/messages/", () => copyAll(TEXT.pasteInMessenger));
    add("whatsapp", "WhatsApp", "https://wa.me/?text=" + enc(full));
    if (navigator.share && onPhone()) add("more", TEXT.more, "", () => { navigator.share({ text: full }).catch(() => {}); }); // Telegram, Viber, SMS...
  }

  // ---- The result picture ----
  // Drawn here in the browser on a canvas (1080 x 1350), nothing is sent to a server. It shows the score and one dot per name (lime = found), never the answers.
  // It is made as soon as the result opens: the phone's share menu only opens right after a tap, so the picture must be ready by then.
  let picture = null, pictureJob = 0;
  async function preparePicture() {
    const job = ++pictureJob, btn = $("t5Image");
    picture = null; btn.hidden = true;
    try {
      const file = await drawPicture();
      if (job !== pictureJob) return; // a new game has started in the meantime
      picture = file;
      btn.textContent = canSharePicture() ? TEXT.shareImage : TEXT.saveImage;
      btn.hidden = false;
    } catch (e) { /* no picture in this browser: the challenge button is enough */ }
  }
  const canSharePicture = () => onPhone() && !!navigator.canShare && navigator.canShare({ files: [picture] });

  async function drawPicture() {
    const INK = "#1c1a17", LAVENDER = "#ECE5FB", BLUE = "#0059FF", LIME = "#D5F577", LIGHT = "#F3F8EB";
    const W = 1080, H = 1350, M = 72, p = sent;
    // Georgian letters come from the Georgian title font, digits and Latin letters from Poppins (the Georgian font file has no digits)
    const font = (px) => `400 ${px}px "Poppins Title", "Georgian Title M", sans-serif`;
    const lines = TEXT.picture.lines(p.got, p.total), title = LISTS[p.i].title;
    await document.fonts.load(font(40), [TEXT.picture.title, TEXT.withHints(p.hints), ...lines, title, "0123456789/?."].join(" "));
    const logo = new Image(); logo.src = "/puzzles-logo-card-top5.svg"; await logo.decode();

    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    const box = (x, y, w, h, r, color) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    // the biggest size (from px down) at which the text fits the width
    const fit = (text, px, width) => { do { g.font = font(px); } while (g.measureText(text).width > width && (px -= 2) > 20); return px; };
    const wrap = (text, width) => text.split(" ").reduce((out, word) => {
      const last = out[out.length - 1], next = last ? last + " " + word : word;
      if (last && g.measureText(next).width > width) out.push(word); else out[Math.max(0, out.length - 1)] = next;
      return out;
    }, []);

    g.fillStyle = LAVENDER; g.fillRect(0, 0, W, H);
    g.drawImage(logo, M, 60, 198, 150);
    g.textBaseline = "alphabetic"; g.textAlign = "right"; g.fillStyle = INK;
    fit(TEXT.picture.title, 44, W - 2 * M - 230); g.fillText(TEXT.picture.title, W - M, 152);

    // the challenge itself, big
    g.textAlign = "left"; g.fillStyle = BLUE;
    const big = Math.min(...lines.map((t) => fit(t, 112, W - 2 * M)));
    g.font = font(big);
    lines.forEach((t, i) => g.fillText(t, M, 350 + i * big * 1.2));

    // the list: title + one big dot per name
    const top = 350 + big * 1.2 + 64, h = H - 160 - top, pad = 56, inner = W - 2 * M - 2 * pad;
    box(M, top, W - 2 * M, h, 28, BLUE);
    g.fillStyle = LIGHT;
    let size = 64, t; // a long title gets smaller until it fits in 4 lines
    do { g.font = font(size); t = wrap(title, inner); } while ((t.length > 4 || t.some((l) => g.measureText(l).width > inner)) && (size -= 2) >= 30);
    t.forEach((line, n) => g.fillText(line, M + pad, top + pad + size * (0.9 + n * 1.25)));
    const step = Math.min(150, inner / p.total), rad = step * 0.36;
    for (let d = 0; d < p.total; d++) {
      g.beginPath(); g.arc(M + pad + rad + d * step, top + h - pad - rad, d < p.got ? rad : rad - 3, 0, Math.PI * 2);
      if (d < p.got) { g.fillStyle = LIME; g.fill(); } else { g.strokeStyle = LIGHT; g.lineWidth = 6; g.stroke(); } // full or empty, so colour is not the only sign
    }

    g.fillStyle = INK; g.font = font(40);
    g.textAlign = "left"; g.fillText(TEXT.withHints(p.hints), M, H - 62);
    g.textAlign = "right"; g.fillText("puzzles.ge", W - M, H - 62);
    const blob = await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/png"));
    return new File([blob], "puzzles-top5.png", { type: "image/png" });
  }

  async function sharePicture() {
    if (!picture) return;
    track("share", { method: "image" });
    if (canSharePicture()) {
      try { await navigator.share({ files: [picture], text: `${TEXT.challengeText(sent.got, sent.total, sent.hints)}\n${challengeUrl()}` }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const a = document.createElement("a"), href = URL.createObjectURL(picture); // computers: the picture is saved as a file
    a.href = href; a.download = picture.name; a.click();
    setTimeout(() => URL.revokeObjectURL(href), 10000);
  }

  // ---- Duel room ----
  // "Duel" makes a room: a code in the link, two players, the same lists for both. Each plays when they want.
  // duel-room.js keeps names and results on the server; here is only the window. If the server is down, the friend's link still opens the same list (?play=).
  const GAME = "top5", R = TEXT.room, api = window.kpRoom;
  const params = new URLSearchParams(location.search);
  let mode = "", poll = 0, pollEnd = 0; // mode = what the window shows: new | code | ready | join | wait | full | missing | error | score
  let busy = null; // a request to the server is on its way
  let invitedTo = api && api.CODE.test(params.get("room") || "") ? params.get("room") : ""; // the page was opened from a room link

  const spaced = (code) => code.slice(0, 3) + " " + code.slice(3); // 482913 -> "482 913", easier to read out loud
  const setUrl = (code) => { try { const u = new URL(location.href); ["play", "s", "h", "list", "room"].forEach((k) => u.searchParams.delete(k)); if (code) u.searchParams.set("room", code); history.replaceState(null, "", u); } catch (e) {} };
  function leaveRoom() {
    if (!room) return;
    room = null; clearTimeout(poll); setUrl("");
  }
  // My results: the saved ones and those still waiting to be saved
  const mine = () => { const m = room.rows.filter((r) => r.me && r.round); return m.concat(room.pending.filter((p) => !m.some((r) => r.round === p.round)).map((p) => ({ me: true, ...p }))); };
  const theirs = () => room.rows.filter((r) => !r.me && r.round);
  const lastRound = (rows) => Math.max(0, ...rows.map((r) => r.round));
  const compare = (a, b) => Math.sign(a.score - b.score) || Math.sign(b.hints - a.hints); // 1 = a won, -1 = b won, 0 = a draw
  // One duel = the number of rounds chosen for the room (1, 3 or 5). "New duel" goes on in the same room: rounds 4, 5, 6 are duel 2 of a 3-round room.
  const perDuel = () => room.rows[0].rounds, duelOf = (n) => Math.ceil(n / perDuel());
  const sum = (rows, key) => rows.reduce((a, r) => a + r[key], 0);
  // The state of duel k: rounds won, points and hints of both, and the winner once both have played every round
  function duelState(k) {
    const part = (rows) => rows.filter((r) => duelOf(r.round) === k).sort((a, b) => a.round - b.round), a = part(mine()), b = part(theirs());
    const pairs = a.map((x) => [x, b.find((y) => y.round === x.round)]), wins = [0, 0];
    pairs.forEach(([x, y]) => { const c = y ? compare(x, y) : 0; if (c) wins[c > 0 ? 0 : 1]++; });
    const iDone = a.length >= perDuel(), done = iDone && b.length >= perDuel();
    const byRounds = Math.sign(wins[0] - wins[1]), byPoints = Math.sign(sum(a, "score") - sum(b, "score")), byHints = Math.sign(sum(b, "hints") - sum(a, "hints"));
    return { pairs, wins, iDone, done, byRounds, byPoints, won: byRounds || byPoints || byHints };
  }

  // Round 1 is the list chosen by whoever made the room. Later lists come from the room code, so both phones pick the same one without asking each other.
  function roomList(n) {
    const set = room.rows.find((r) => r.round === (n === 1 ? 0 : n));
    let i = set ? LISTS.findIndex((l) => shortId(l) === set.list) : -1;
    if (i >= 0) return i;
    const used = room.rows.filter((r) => r.round < n).map((r) => r.list), topic = room.rows[0].topic;
    const ids = LISTS.filter((l) => !topic || l.group === topic).map(shortId).sort();
    const free = ids.filter((id) => !used.includes(id)), from = free.length ? free : ids;
    let h = 7; for (const c of room.code + n) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return LISTS.findIndex((l) => shortId(l) === from[h % from.length]);
  }
  function playRound() {
    clearTimeout(timer); clearTimeout(poll);
    room.round = lastRound(mine()) + 1; room.started = true; // started = the list on the screen belongs to the room
    invited = false; friendScore = friendHints = null;
    run = [roomList(room.round)]; round = 0; hints = 0; done = 0; points = []; began = false;
    const names = [true, false].map((me) => (room.rows.find((r) => r.me === me) || {}).name).filter(Boolean);
    $("t5Intro").textContent = `${R.welcome}: ${names.join(" ⚔ ") || TEXT.duelYou}. ${R.roundOf((room.round - 1) % perDuel() + 1, perDuel())}.`;
    $("t5Modal").hidden = true; closeBox();
    start(LISTS[run[0]]); window.scrollTo(0, 0);
  }

  // Save a waiting result (if any), then read the room
  function refreshRoom() {
    if (busy) return busy;
    const r = room;
    busy = (async () => {
      try {
        while (r.pending.length) { await api.save(GAME, r.code, r.pending[0]); r.rows = r.rows.concat({ me: true, ...r.pending.shift() }); }
        const rows = await api.load(GAME, r.code);
        if (rows.some((x) => x.me)) { r.rows = rows; r.failed = false; }
        else if (room === r) { busy = null; leaveRoom(); drawDuel(); return $("t5DuelBox").hidden ? null : show("missing"); } // older than 30 days: gone from the server
      } catch (e) { r.failed = true; }
      busy = null;
      if (room === r && !$("t5DuelBox").hidden && mode === "score") drawBox();
    })();
    return busy;
  }
  // While the score is on the screen, look for news every 4 seconds (for 15 minutes at most, and never in a hidden tab)
  function watchRoom() {
    clearTimeout(poll);
    poll = setTimeout(async () => {
      if (!room || $("t5DuelBox").hidden || mode !== "score" || Date.now() > pollEnd) return;
      if (!document.hidden) await refreshRoom();
      watchRoom();
    }, 4000);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && room && !$("t5DuelBox").hidden && mode === "score") { pollEnd = Date.now() + 9e5; refreshRoom(); watchRoom(); } });

  async function createRoom(name) {
    const rounds = Number($("t5RoomForm").elements.rounds.value), topic = $("t5RoomTopic").value, limit = Number($("t5HintMax").value);
    show("wait");
    try {
      // the list on the screen, or a new one if this one is already started or belongs to another topic
      const fits = (n) => !topic || LISTS[n].group === topic;
      const i = over || began || !fits(run[round]) ? shuffle(LISTS.map((_, n) => n).filter((n) => n !== run[round] && fits(n) && !readRecent().slice(0, 3).includes(LISTS[n].id)))[0] : run[round];
      let code, answer;
      for (let n = 0; n < 5 && answer !== "ok"; n++) { code = api.newCode(); answer = await api.join(GAME, code, name, shortId(LISTS[i]), { rounds, topic, limit }); } // "taken" = the number is in use: try another one
      if (answer !== "ok") throw new Error("join");
      room = { code, rows: [{ me: true, name, round: 0, list: shortId(LISTS[i]), rounds, topic, hint_limit: limit }], pending: [], round: 1 };
      api.setLast(GAME, code); setUrl(code); track("duel_room", { method: "create", rounds, topic: topic || "all", hint_limit: limit });
      drawDuel(); show("ready");
    } catch (e) { show("new", R.error); }
  }
  // Open a room by its code: a new friend writes a name first, a known player goes straight in
  async function enterRoom(code, typed) {
    show("wait");
    try {
      const rows = await api.load(GAME, code);
      if (!rows.length) return typed ? show("code", R.notFound) : show("missing");
      if (!rows.some((r) => r.me)) {
        if (rows.filter((r) => !r.round).length > 1) return show("full");
        invitedTo = code; host = rows[0]; return show("join");
      }
      room = { code, rows, pending: [], round: 0 }; api.setLast(GAME, code); setUrl(code); drawDuel();
      if (lastRound(mine()) === 0) show("ready"); else openBox();
    } catch (e) { invitedTo = code; show("error"); }
  }
  let host = null; // the first row of the room: name, rounds, topic
  async function joinRoom(name) {
    show("wait");
    try {
      const answer = await api.join(GAME, invitedTo, name);
      if (answer !== "ok") return show(answer === "full" ? "full" : "missing");
      const code = invitedTo;
      room = { code, rows: await api.load(GAME, code), pending: [], round: 1 };
      api.setLast(GAME, code); setUrl(code); track("duel_room", { method: "join" });
      playRound();
    } catch (e) { show("join", R.error); }
  }

  const roomUrl = () => location.origin + (document.documentElement.lang === "ka" ? "/gamoicani-top5/" : "/top5/") +
    "?room=" + room.code + "&play=" + shortId(LISTS[roomList(1)]) + "&utm_source=friend_challenge&utm_medium=share&utm_campaign=room";
  const closeBox = () => { $("t5DuelBox").hidden = true; clearTimeout(poll); };
  // Closing the window before the first list: the list on the screen is a normal one, so the room is left (the duel button offers it again)
  // The browser draws a dashed line round a focused button after any key press, Enter and Esc too. It helps only people who move with Tab, so only they get focus on a button.
  let tabbing = false;
  document.addEventListener("keydown", (e) => { if (e.key === "Tab") tabbing = true; }, true);
  document.addEventListener("pointerdown", () => { tabbing = false; }, true);
  function dismiss() {
    closeBox();
    if (room && !room.started) { leaveRoom(); drawDuel(); }
    if (tabbing) $("t5DuelBtn").focus(); else if (document.activeElement) document.activeElement.blur();
  }
  const show = (m, note) => { mode = m; drawBox(note); };
  function openBox() { // the duel button, and the end of a round
    if (!room) return show("new");
    if (!over && !lastRound(mine())) return show("ready");
    pollEnd = Date.now() + 9e5; show("score"); watchRoom();
    if (over || !room.started) refreshRoom();
  }

  function drawBox(note) {
    const box = $("t5DuelBox"), go = $("t5DuelGo"), no = $("t5DuelNo"), other = $("t5RoomOther"), send = $("t5RoomSend"), opening = box.hidden;
    const set = (el, text, fn) => { el.hidden = !text; el.textContent = text || ""; el.onclick = fn || null; };
    let title = TEXT.duelTitle, text = note || "", focus = go;
    const naming = mode === "new" || mode === "join", tabs = mode === "new" || mode === "code", playing = room && room.started && !over;
    const settings = (r) => R.settings(r.rounds, r.topic ? TEXT.groups[r.topic] : TEXT.groupAll, r.hint_limit);
    $("t5RoomTabs").hidden = !tabs; $("t5CodeForm").hidden = mode !== "code";
    $("t5RoomTabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === mode)));
    $("t5DuelRules").hidden = mode !== "join"; $("t5RoomSet").hidden = mode !== "new";
    $("t5RoomForm").hidden = !naming; $("t5RoomScore").hidden = mode !== "score";
    set(other); set(go); set(no);
    let result = false; // only a finished duel gets the green result card; everything else looks like the "How to play" window
    $("t5RoomX").hidden = mode === "wait" || mode === "join";
    let sending = false;
    if (naming) {
      if (!$("t5RoomName").value) $("t5RoomName").value = api ? api.name : "";
      set(go, mode === "new" ? R.create : TEXT.duelStart, submitName);
      if (mode === "new") text = note || R.rule;
      if (mode === "new" && opening) $("t5RoomTopic").value = group;
      if (mode === "join") { title = R.invites(host.name); text = note || settings(host); set(no, R.solo, () => { closeBox(); invited = false; newRun(); setUrl(""); }); }
      else if (api && api.last(GAME)) set(other, R.last, () => enterRoom(api.last(GAME)));
      focus = $("t5RoomName");
    } else if (mode === "code") {
      text = note || R.askNumber; focus = $("t5CodeInput");
      set(go, R.enter, submitCode);
    } else if (mode === "wait") { title = R.wait; set(no); }
    else if (mode === "ready") {
      title = R.ready; text = `${settings(room.rows[0])}. ${R.readyText}`; sending = true;
      set(go, TEXT.duelStart, () => (room.started ? closeBox() : playRound()));
      set(no, R.leave, () => { closeBox(); newRun(); });
    } else if (mode === "full" || mode === "missing") { title = R[mode]; set(go, R.create, () => show("new")); set(no, R.solo, () => { closeBox(); invited = false; newRun(); setUrl(""); }); }
    else if (mode === "error") { title = R.error; set(go, R.retry, () => enterRoom(invitedTo)); set(no, R.solo, closeBox); $("t5RoomX").hidden = true; }
    else if (mode === "score") {
      const n = lastRound(mine()), k = duelOf(n), d = duelState(k), [a, b] = d.pairs[d.pairs.length - 1], many = perDuel() > 1;
      const meName = room.rows.find((r) => r.me).name, friend = room.rows.find((r) => !r.me), friendName = friend ? friend.name : R.empty;
      const won = d.done ? d.won : 0, ahead = lastRound(theirs()) > n; // ahead = the friend has already played the next round
      title = d.done ? (won > 0 ? TEXT.duelWon : won < 0 ? TEXT.duelLost : TEXT.duelDraw) : many && d.iDone ? R.finished : `${a.score} / ${a.total}`;
      text = room.failed ? (room.pending.length ? R.unsaved : R.error) : !d.iDone ? "" : !d.done ? R.waiting
        : !won || (many && d.byRounds) ? "" : many ? (d.byPoints ? R.byPoints : R.byHints)(won > 0) : a.score === b.score ? (won > 0 ? TEXT.duelFewer : TEXT.duelMore) : "";
      if (d.done && ahead) text = [text, R.turn].filter(Boolean).join(" ");
      result = d.done;
      const sc = $("t5RoomScore"); sc.textContent = "";
      // A cell is a text, or { win, text, hints }. Names are typed by people, so texts always go in as textContent; only our own icons are HTML.
      const line = (cls, ...cells) => {
        const p = document.createElement("p"); p.className = cls;
        cells.forEach((c, i) => {
          const el = document.createElement(i ? "b" : "span"), v = typeof c === "object" ? c : { text: c };
          if (v.win) el.innerHTML = CUP;
          el.append(v.text);
          if (v.hints !== undefined) { const h = document.createElement("small"); h.innerHTML = BULB; h.append(v.hints); el.append(h); }
          p.append(el);
        });
        sc.append(p);
      };
      if (many) { // one line per round: my score, then the friend's (a cup marks who won it)
const cell = (r, win, tie) => (r ? { win, text: `${r.score}/${r.total}`, hints: tie ? r.hints : undefined } : "…"); // equal scores: the hints decide, so they are shown too
        line("t5-cols t5-names", "", meName, friendName);
        d.pairs.forEach(([x, y]) => { const c = y ? compare(x, y) : 0; const tie = y && x.score === y.score; line("t5-cols", R.round((x.round - 1) % perDuel() + 1), cell(x, c > 0, tie), cell(y, c < 0, tie)); });
        if (d.done) line("t5-cols", R.points, sum(d.pairs.map((x) => x[0]), "score"), sum(d.pairs.map((x) => x[1]), "score"));
      } else {
        line("", won > 0 ? { win: true, text: meName } : meName, resultLine(a.score, a.total, a.hints));
        line("", won < 0 ? { win: true, text: friendName } : friendName, b ? resultLine(b.score, b.total, b.hints) : friend ? R.notYet : "…");
      }
      if (k > 1) { // more than one duel in this room: who won how many
        const all = [0, 0]; for (let i = 1; i <= k; i++) { const x = duelState(i); if (x.done && x.won) all[x.won > 0 ? 0 : 1]++; }
        line("t5-sum", R.total, `${all[0]} : ${all[1]}`);
      }
      if (playing) set(go); // opened during a round: only the score
      else if (room.failed) set(go, R.retry, () => refreshRoom());
      else if (!d.iDone) set(go, R.next, playRound);
      else if (d.done) set(go, ahead ? TEXT.duelStart : R.oneMore, playRound);
      sending = d.iDone && !d.done && !room.failed;
      if (!playing) set(other, R.leave, () => { closeBox(); newRun(); });
    }
    box.firstElementChild.classList.toggle("t5-paper", !result);
    $("t5DuelTitle").textContent = title;
    $("t5RoomText").textContent = text; $("t5RoomText").hidden = !text;
    // The "send" panel is drawn once, so an open keyboard or a half-typed address survives the updates every 4 seconds
    const had = send.contains($("t5Invite")) && !send.hidden && !opening && send.dataset.code === (room && room.code);
    send.hidden = $("t5RoomNumber").hidden = !sending;
    if (sending) $("t5RoomNumber").querySelector("b").textContent = spaced(room.code);
    if (sending && !had) {
      send.append($("t5Invite"), $("t5ShareNote")); send.dataset.code = room.code; $("t5ShareNote").hidden = true;
      drawInvite({ text: R.text(spaced(room.code)), url: roomUrl(), subject: TEXT.emailSubject() }, "room"); $("t5Invite").hidden = false;
    }
    box.hidden = false;
    if (opening || note) { const f = focus.hidden || (focus.tagName === "INPUT" && onPhone()) ? $("t5RoomX") : focus; const to = f.tagName === "INPUT" || tabbing ? f : box.firstElementChild; if (!to.hidden) to.focus({ preventScroll: true }); }
  }
  function submitName() {
    const name = $("t5RoomName").value.replace(/\s+/g, " ").trim().slice(0, 15);
    if (!name) { drawBox(R.short); $("t5RoomName").focus(); return; }
    api.name = name;
    if (mode === "new") createRoom(name); else joinRoom(name);
  }
  function submitCode() {
    const code = $("t5CodeInput").value.replace(/\D/g, "");
    if (!api.CODE.test(code)) { drawBox(R.badNumber); $("t5CodeInput").focus(); return; }
    enterRoom(code, true);
  }
  $("t5CodeForm").addEventListener("submit", (e) => { e.preventDefault(); submitCode(); });
  $("t5RoomTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) show(b.dataset.tab); });
  const stepHints = (by) => {
    const v = Math.min(10, Math.max(1, Number($("t5HintMax").value) + by));
    $("t5HintMax").value = v; $("t5HintLess").disabled = v === 1; $("t5HintMore").disabled = v === 10;
  };
  $("t5RoomX").addEventListener("click", dismiss);
  $("t5HintLess").addEventListener("click", () => stepHints(-1));
  $("t5HintMore").addEventListener("click", () => stepHints(1));
  $("t5RoomForm").addEventListener("submit", (e) => { e.preventDefault(); submitName(); });
  $("t5DuelBtn").hidden = !api;
  $("t5DuelBtn").addEventListener("click", openBox);
  $("t5DuelBox").addEventListener("click", (e) => { if (e.target === e.currentTarget && !["wait", "join"].includes(mode)) dismiss(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("t5DuelBox").hidden && !["wait", "join"].includes(mode)) dismiss(); });

  $("t5Form").addEventListener("submit", guess);
  // A tap anywhere outside the rows and the name field unpicks the row
  document.addEventListener("click", (e) => {
    if (picked < 0 || e.target.closest(".t5-row, #t5Form")) return;
    picked = -1; drawBoard();
  });
  $("t5Give").addEventListener("click", () => { if (!over) finish(); });
  $("t5Next").addEventListener("click", () => { if (over) nextList(); });
  $("t5Send").addEventListener("click", () => { if (room) { clearTimeout(timer); openBox(); } else modal(true, true); });
  $("t5Share").addEventListener("click", toggleInvite);
  $("t5Image").addEventListener("click", sharePicture);
  $("t5Again").addEventListener("click", nextList);
  $("t5See").addEventListener("click", () => { $("t5Modal").hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("t5Modal").hidden = true; });

  drawGroups(); newRun();
  if (invitedTo) enterRoom(invitedTo);
})();
