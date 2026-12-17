// "All" page: a row of game cards (Crosswords, Top 5, Scramble, Word Search, Kvadrati, Dribbling), then one section per game.
// Each section = a big card with a drawing + "See more", and 3 small preview cards. Everything is read from the same lists the games use,
// so you never need to edit this file when you add a crossword or a Top 5 list.
(function () {
  const KA = document.documentElement.lang === "ka";
  const BASE = "/"; // links start from the site root, so this page can live anywhere
  const PATH = KA
    ? { crosswords: "ka/crosswords/", top5: "gamoicani-top5/", scramble: "gamoicani-pekhburtelebis-gvarebi/", wordsearch: "skauti/" }
    : { crosswords: "crosswords/", top5: "top5/", scramble: "scramble/", wordsearch: "wordsearch/" };
  const T = KA ? {
    names: { crosswords: "კროსვორდი", top5: "Top 5", scramble: "დალაგობანა", wordsearch: "სკაუტი" },
    topics: { International: "ნაკრებები", "Champions League": "ჩემპიონთა ლიგა", "Club football": "საკლუბო ფეხბურთი", Legends: "ლეგენდები" },
    t5: { ucl: "ჩემპიონთა ლიგა", leagues: "შიდა ჩემპიონატები", wc: "მსოფლიოს ჩემპიონატი", pl: "პრემიერლიგა", laliga: "ლა ლიგა", seriea: "სერია A", bundesliga: "ბუნდესლიგა" },
    sc: { legends: "ლეგენდები", active: "მოქმედი ფეხბურთელები" }, players: (n) => n + " ფეხბურთელი", lists: (n) => n + " სია", xw: (n) => n + " კროსვორდი",
    about: {
      crosswords: "კროსვორდები მსოფლიო ჩემპიონატზე, ჩემპიონთა ლიგაზე, კლუბებსა და ლეგენდებზე.",
      top5: "გამოიცანი საფეხბურთო რეკორდები და დაალაგე საუკეთესოები.",
      scramble: "ასოები არეულია, შენ კი ცნობილი ფეხბურთელის გვარი უნდა ააწყო.",
      wordsearch: "იპოვე დამალული სიტყვები ფეხბურთის ისტორიიდან.",
    },
    count: { crosswords: (n) => n + " კროსვორდი", top5: (n) => n + " სია", scramble: (n) => n + " ფეხბურთელი", wordsearch: (n) => n + " თემა" },
    more: "მეტის ნახვა →", level: { Easy: "მარტივი", Medium: "საშუალო", Hard: "რთული", "Very hard": "ძალიან რთული" },
    answers: () => "", letters: (n) => n + " ასო", unscramble: "გამოიცანი ფეხბურთელის გვარი", words: (n) => n + " სიტყვა",
    cats: { players: "ფეხბურთელები", coaches: "მწვრთნელები", stadiums: "სტადიონები", teams: "გუნდები" },
    solved: "✓ ამოხსნილი",
  } : {
    names: { crosswords: "Crosswords", top5: "Top 5", scramble: "Scramble", wordsearch: "Word Search" },
    topics: { International: "International", "Champions League": "Champions League", "Club football": "Club football", Legends: "Legends" },
    t5: { ucl: "Champions League", leagues: "Domestic leagues", wc: "World Cup", pl: "Premier League", laliga: "La Liga", seriea: "Serie A", bundesliga: "Bundesliga" },
    sc: { legends: "Legends", active: "Active players" }, players: (n) => n + " players", lists: (n) => n + (n === 1 ? " list" : " lists"), xw: (n) => n + (n === 1 ? " crossword" : " crosswords"),
    about: {
      crosswords: "From Easy to Hard: the World Cup, the Champions League, clubs and legends.",
      top5: "Guess the record holders, top scorers and leaders in a football Top 5.",
      scramble: "Mixed-up letters, one footballer. Put them back in order.",
      wordsearch: "Find the footballers, coaches, clubs and other words hidden in the grid.",
    },
    count: { crosswords: (n) => n + " crosswords", top5: (n) => n + " lists", scramble: (n) => n + " footballers", wordsearch: (n) => n + " themes" },
    more: "See more →", level: {},
    answers: (n) => n + " answers", letters: (n) => n + " letters", unscramble: "Unscramble the footballer", words: (n) => n + " words",
    cats: { players: "Players", coaches: "Coaches", stadiums: "Stadiums", teams: "Teams" },
    solved: "✓ Solved",
  };
  const ORDER = ["crosswords", "top5", "scramble", "wordsearch"];
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const solved = read("crossword:solved");

  // A random-looking but fixed pick for the day, so the Scramble previews change daily and don't jump around on reload
  const day = Math.floor(Date.now() / 864e5);
  const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rand = rng(day);
  const mixWord = (w) => { const l = [...w]; for (let k = 0; k < 12; k++) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } if (l.join("") !== w) break; } return l; };

  // ---- Categories of each game: [{ name, tag, about, href, art }], the first one is the big highlighted box ----
  const crosswords = (window.CROSSWORDS || []).filter((c) => (c.lang || "en") === (KA ? "ka" : "en"));
  const top5 = window.TOP5_LISTS || [];
  const scr = window.SCRAMBLE_NAMES || [];
  const pool = window.WORDSEARCH_WORDS || [];
  const wsCats = ((window.WORDSEARCH_TEXT || {}).cats) || T.cats;
  const TOPICS = ["International", "Champions League", "Club football", "Legends"];
  const highlightFirst = (arr, i) => (i > 0 ? [arr[i]].concat(arr.slice(0, i), arr.slice(i + 1)) : arr);
  const list2 = (a) => a.slice(0, 2).join(" · ");

  const xw = TOPICS.map((t) => ({ t, items: crosswords.filter((c) => c.topic === t) })).filter((x) => x.items.length);
  const newestTopic = crosswords.length ? crosswords[crosswords.length - 1].topic : "";
  const xwCats = highlightFirst(xw, Math.max(0, xw.findIndex((x) => x.t === newestTopic))).map((x) => ({
    name: T.topics[x.t], tag: T.xw(x.items.length), about: list2(x.items.slice().reverse().map((c) => c.name)), art: x.t,
    href: BASE + PATH.crosswords + "?topic=" + encodeURIComponent(x.t) }));

  // Top 5 on the home page: three boxes, one per group (the group of each list is set in top5-lists.js). Each box opens a game of 3 lists from that group.
  const t5Cats = ["ucl", "leagues", "wc"].map((g) => ({ g, items: top5.filter((l) => l.group === g) })).filter((x) => x.items.length).map((x, i) => ({
    name: T.t5[x.g], tag: T.lists(x.items.length), about: list2(x.items.map((l) => l.title)), art: i === 0 ? "Champions League" : "",
    href: BASE + PATH.top5 + "?group=" + x.g }));

  const nm = (n) => (KA ? n.ka : n.en);
  const legends = scr.filter((n) => !n.a), active = scr.filter((n) => n.a);
  const scCats = [{ name: T.sc.legends, tag: T.players(legends.length), about: "", art: "Legends", href: BASE + PATH.scramble + "?who=retired" },
                  { name: T.sc.active, tag: T.players(active.length), about: "", art: "hub:scramble", href: BASE + PATH.scramble + "?who=active" }].filter((c) => !c.tag.startsWith("0"));

  // Word search on the home page: three rows, one per level (no count tag). Each opens the game with ?level=
  const wsCatsList = ["Easy", "Medium", "Hard"].map((lv) => ({ name: T.level[lv] || lv, tag: "", about: "", art: lv === "Easy" ? "hub:wordsearch" : "", href: BASE + PATH.wordsearch + "?level=" + lv.toLowerCase() }));

  const DATA = {
    crosswords: { count: crosswords.length, cats: xwCats },
    top5: { count: top5.length, cats: t5Cats },
    scramble: { count: scr.length, cats: scCats },
    wordsearch: { count: 4, cats: wsCatsList },
  };

  // One box. big = the highlighted one (has the drawing and the "See more" text button)
  function box(c, big, showTag) {
    const li = document.createElement("li"), a = document.createElement("a"); a.href = c.href;
    const name = document.createElement("span"); name.className = "name"; name.textContent = c.name;
    const about = document.createElement("span"); about.className = "about"; about.textContent = c.about;
    if (showTag) { // only the crossword boxes carry a tag (the count)
      const meta = document.createElement("span"); meta.className = "meta-line";
      const tag = document.createElement("span"); tag.className = "level"; tag.textContent = c.tag; meta.appendChild(tag);
      a.append(name, meta, about);
    } else a.append(name, about);
    if (big) {
      li.className = "feature";
      if (window.KPArt && window.KPArt.feature && c.art) a.appendChild(window.KPArt.feature(c.art));
    }
    li.appendChild(a);
    return li;
  }

  const groups = document.getElementById("groups");
  const mainEl = document.querySelector("main.narrow");
  if (mainEl) { mainEl.classList.remove("narrow"); mainEl.classList.add("home", "hub"); }
  groups.classList.add("one-topic"); // a normal stacked list on phones (no sideways swipe)

  // ---- 1. The four games as boxes with a drawing each ----
  const gamesSec = document.createElement("section"); gamesSec.className = "topic-group hub-games";
  const gul = document.createElement("ul"); gul.className = "list";
  ORDER.forEach((id) => {
    const d = DATA[id];
    const li = document.createElement("li"), a = document.createElement("a"); a.href = BASE + PATH[id]; li.className = "feature"; li.dataset.g = id;
    const name = document.createElement("span"); name.className = "name"; name.textContent = T.names[id];
    a.append(name);
    if (window.KPArt && window.KPArt.feature) a.appendChild(window.KPArt.feature("hub:" + id));
    li.appendChild(a); gul.appendChild(li);
  });
  // The two newer games (Kvadrati, Dribbling) get the same big card, with their drawing made right here
  const NEW = KA
    ? [{ id: "kvadrati", name: "კვადრატი", path: "kvadrati/" }, { id: "dribbling", name: "დრიბლინგი", path: "dribbling/" }]
    : [{ id: "kvadrati", name: "Rondo", path: "rondo/" }, { id: "dribbling", name: "Dribble", path: "dribble/" }];
  NEW.forEach((g) => {
    const li = document.createElement("li"), a = document.createElement("a"); a.href = BASE + g.path; li.className = "feature"; li.dataset.g = g.id;
    const name = document.createElement("span"); name.className = "name"; name.textContent = g.name;
    const art = document.createElement("span"); art.className = "kp-feat-art kp-new-art"; art.innerHTML = g.id === "kvadrati" ? kvCard() : drCard();
    a.append(name, art); li.appendChild(a); gul.appendChild(li);
  });
  gamesSec.appendChild(gul); groups.appendChild(gamesSec);
  carousel(gamesSec, gul);

  // ---- 2. One section per game: a box per category, the first one highlighted with a drawing ----
  ORDER.forEach((id) => {
    const d = DATA[id]; if (!d || !d.cats.length) return;
    const sec = document.createElement("section"); sec.className = "topic-group"; sec.dataset.game = id;
    const h = document.createElement("h2");
    const ico = document.createElement("span"); ico.className = "kp-spot hub-ico"; ico.innerHTML = ((window.KPNav && window.KPNav.ICON[id]) || "").replace(/kpi-/g, "kph-"); // own mask ids: the menu copy can be hidden on phones, which would break a shared mask
    const link = document.createElement("em"); link.className = "hub-name"; link.textContent = T.names[id];
    const all = document.createElement("a"); all.className = "hub-all"; all.href = BASE + PATH[id]; all.textContent = T.more;
    h.append(ico, link); if (id === "crosswords") h.append(all); // Top 5, Scramble and Word search show all their boxes, so no "See more"
    const ul = document.createElement("ul"); ul.className = "list";
    const pair = d.cats.length === 2; // two categories: two big boxes side by side
    d.cats.forEach((c, i) => ul.appendChild(box(c, pair || i === 0, id === "crosswords")));
    if (pair) ul.classList.add("pair");
    const others = d.cats.length - 1;
    ul.style.setProperty("--rows", Math.max(1, Math.ceil(others / 2)));
    if (!pair && others % 2 === 1) ul.lastElementChild.classList.add("wide"); // an odd box out fills the row
    if (id === "wordsearch") [...ul.children].forEach((li, i) => { const a = li.querySelector("a"); if (a) a.insertAdjacentHTML("beforeend", wsBoard(i)); }); // Scout: a letter board per level (2x2, 3x3, 5x5)
    sec.append(h, ul); groups.appendChild(sec);
  });

  // ---- 3. Kvadrati (Rondo): one lime panel with two boards that grow in size (3x3, 5x5). Each opens the game in that size (#3 / #5).
  {
    const KV = KA ? { name: "კვადრატი", path: "kvadrati/" } : { name: "Rondo", path: "rondo/" };
    const sec = document.createElement("section"); sec.className = "topic-group kv-home"; sec.dataset.game = "kvadrati";
    const h = document.createElement("h2");
    const ico = document.createElement("span"); ico.className = "kp-spot hub-ico"; ico.innerHTML = ((window.KPNav && window.KPNav.ICON.kvadrati) || "").replace(/kpi-/g, "kph-");
    const link = document.createElement("em"); link.className = "hub-name"; link.textContent = KV.name;
    h.append(ico, link);
    const row = document.createElement("div"); row.className = "kv-home-row";
    [3, 5].forEach((n) => {
      const a = document.createElement("a"); a.className = "kv-home-b n" + n; a.href = BASE + KV.path + "#" + n;
      a.setAttribute("aria-label", KV.name + " " + n + "×" + n);
      a.innerHTML = '<span class="kv-home-art">' + kvBoard(n) + '</span><span class="kv-home-l">' + n + "×" + n + "</span>";
      row.appendChild(a);
    });
    sec.append(h, row); groups.appendChild(sec);
  }

  // Game card drawing for Kvadrati: 3x3 letter tiles spelling FOOTBALL / ფეხბურთი, top row orange with lime letters, last cell empty, no shadows
  function kvCard() {
    const L = KA ? ["ფ", "ე", "ხ", "ბ", "უ", "რ", "თ", "ი"] : ["F", "O", "O", "T", "B", "A", "L", "L"];
    let s = '<svg viewBox="22 22 206 206" aria-hidden="true">';
    L.forEach((ch, i) => { const x = 34 + (i % 3) * 62, y = 34 + Math.floor(i / 3) * 62;
      s += '<rect x="' + x + '" y="' + y + '" width="54" height="54" rx="9" fill="' + (i < 3 ? "#FF6929" : "#F3F8EB") + '"/><text x="' + (x + 27) + '" y="' + (y + 37) + '" font-size="28" text-anchor="middle" fill="' + (i < 3 ? "#D5F577" : "#1F1E1B") + '" font-family="Georgian Caps, Poppins, sans-serif" font-weight="' + (KA ? 400 : 600) + '">' + ch + "</text>"; });
    return s + "</svg>";
  }

  // Game card drawing for Dribbling: four tiles and the blue ball with its route through them, no shadows
  function drCard() {
    let s = '<svg viewBox="22 22 206 206" aria-hidden="true">';
    for (let i = 0; i < 4; i++) s += '<rect x="' + (40 + (i % 2) * 90) + '" y="' + (40 + Math.floor(i / 2) * 90) + '" width="80" height="80" rx="14" fill="#F3F8EB"/>';
    return s + '<path d="M80 80H170V170H80" fill="none" stroke="#0059FF" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><circle cx="80" cy="80" r="20" fill="#0059FF"/></svg>';
  }

  // The game cards row on wider screens is a carousel: 4 cards visible (2 on tablets), round arrows outside the row,
  // dots under it, and it moves one card every 4.5 s by itself. It stops while the mouse or keyboard is on it, for 8 s after
  // the visitor scrolls, swipes or clicks an arrow or dot, when the tab is hidden, and never moves for "reduce motion".
  // Phones (760px and less) show the 6 cards in 2 columns instead, so nothing moves there.
  function carousel(sec, l) {
    const wide = matchMedia("(min-width: 761px)"), rm = matchMedia("(prefers-reduced-motion: reduce)");
    const arrow = (d) => { const b = document.createElement("button"); b.type = "button"; b.className = "kp-arr " + (d < 0 ? "l" : "r");
      b.setAttribute("aria-label", d < 0 ? (KA ? "წინა" : "Previous") : (KA ? "შემდეგი" : "Next"));
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg>';
      b.addEventListener("click", () => { hold(); go(idx() + d); }); sec.appendChild(b); return b; };
    const L = arrow(-1), R = arrow(1);
    const dots = document.createElement("div"); dots.className = "kp-dots"; sec.appendChild(dots);
    const step = () => { const c = l.children; return c.length > 1 ? c[1].getBoundingClientRect().left - c[0].getBoundingClientRect().left : l.clientWidth; };
    const pages = () => { const max = l.scrollWidth - l.clientWidth; return max <= 4 ? 1 : Math.round(max / step()) + 1; };
    const idx = () => Math.round(l.scrollLeft / step());
    const go = (i) => { const n = pages(); l.scrollTo({ left: ((i % n) + n) % n * step(), behavior: rm.matches ? "auto" : "smooth" }); };
    let hov = false, until = 0; const hold = () => { until = Date.now() + 8000; };
    function upd() {
      const n = wide.matches ? pages() : 1;
      if (dots.children.length !== (n > 1 ? n : 0)) {
        dots.innerHTML = "";
        if (n > 1) for (let i = 0; i < n; i++) { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", (KA ? "ქარდები " : "Cards ") + (i + 1)); b.innerHTML = "<i></i>"; b.addEventListener("click", () => { hold(); go(i); }); dots.appendChild(b); }
      }
      const k = idx(); [...dots.children].forEach((b, i) => b.classList.toggle("on", i === k));
      const off = Math.min(68, Math.max(0, sec.getBoundingClientRect().left - 6)); L.style.left = -off + "px"; R.style.right = -off + "px"; // arrows sit outside the row when there is room
      L.classList.toggle("on", n > 1 && l.scrollLeft > 4); R.classList.toggle("on", n > 1 && l.scrollLeft < l.scrollWidth - l.clientWidth - 4);
    }
    l.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd);
    l.addEventListener("mouseenter", () => { hov = true; }); l.addEventListener("mouseleave", () => { hov = false; });
    sec.addEventListener("focusin", () => { hov = true; }); sec.addEventListener("focusout", () => { hov = false; });
    ["touchstart", "wheel", "pointerdown"].forEach((e) => l.addEventListener(e, hold, { passive: true }));
    setInterval(() => { if (!wide.matches || hov || document.hidden || rm.matches || Date.now() < until || pages() < 2) return; go(idx() + 1); }, 4500);
    upd(); setTimeout(upd, 400);
  }

  // A small kvadrati board: off-white, no outlines, top row periwinkle, a soft shadow under each tile, the orange star ball in the empty last cell
  function kvBoard(n) {
    const pad = 5, gap = n === 3 ? 4 : 3, t = (100 - 2 * pad - (n - 1) * gap) / n, r = n === 3 ? 5 : 3.5, sh = n === 3 ? 1.6 : 1.1;
    let g = '<rect x="0" y="0" width="100" height="100" rx="10" fill="#F3F8EB"/>';
    for (let k = 0; k < n * n; k++) {
      const x = pad + (k % n) * (t + gap), y = pad + Math.floor(k / n) * (t + gap);
      if (k === n * n - 1) { g += '<svg x="' + (x + 1).toFixed(2) + '" y="' + (y + 1).toFixed(2) + '" width="' + (t - 2).toFixed(2) + '" height="' + (t - 2).toFixed(2) + '" viewBox="0 0 39 39"><circle cx="19.5" cy="19.5" r="18.5" fill="#1F1E1B"/><path d="' + kvBall() + '" fill="#FF6929"/></svg>'; break; }
      g += '<rect x="' + x.toFixed(2) + '" y="' + (y + sh).toFixed(2) + '" width="' + t.toFixed(2) + '" height="' + t.toFixed(2) + '" rx="' + r + '" fill="rgba(28,26,23,.14)"/>' +
           '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + t.toFixed(2) + '" height="' + t.toFixed(2) + '" rx="' + r + '" fill="' + (k < n ? "#BBBEFF" : "#fff") + '"/>';
    }
    return '<svg viewBox="-2 -2 104 104" aria-hidden="true">' + g + "</svg>";
  }

  // The star ball outline (same drawing as the header ball in paper.js)
  function kvBall() { return "M30.1503 3.23955C35.8592 7.03473 39.3667 13.7024 38.9684 20.5044C38.3647 30.804 29.3719 39.4781 18.6474 38.9796C7.29207 38.4499 -1.3751 27.8216 0.181767 16.8636C1.48218 7.7076 9.57858 0.328203 19.0843 0.00953235C22.9867 -0.121489 26.9402 1.10545 30.1515 3.23955H30.1503ZM15.7629 10.2947C15.6994 10.2148 15.6358 9.75398 15.6188 9.62407C15.4554 8.38825 15.3839 7.09247 15.2648 5.84776C15.2024 5.19932 15.1672 4.49202 15.0741 3.85246C15.056 3.7281 15.0628 3.556 14.9391 3.49271C13.498 5.65234 12.2668 7.943 11.0413 10.2259C10.8608 10.5612 10.8415 10.8521 10.4058 10.9609C10.0052 11.0609 9.53092 11.1019 9.11447 11.1863C8.19986 11.3729 7.29094 11.5872 6.38201 11.7837C5.47308 11.9802 4.51422 12.1301 3.60642 12.4055L3.63025 12.5498C5.1179 13.4115 6.59647 14.282 8.09774 15.1214C8.30766 15.2391 8.62199 15.3624 8.80468 15.4945C8.98738 15.6266 8.93404 15.7565 8.86823 15.9464C8.38369 17.3532 7.6949 18.8589 7.12299 20.2501C6.86427 20.8775 6.53293 21.5315 6.30938 22.1666C6.2674 22.2854 6.20952 22.4109 6.2413 22.5386C6.26513 22.5597 6.45917 22.4486 6.49435 22.4275C6.76101 22.2699 7.06399 22.0378 7.32611 21.8579C8.93518 20.7487 10.5215 19.5928 12.1102 18.4536C12.3485 18.2826 12.6696 17.9795 12.9079 17.8496C12.9953 17.8018 13.094 17.7496 13.195 17.7951L18.8528 21.1984C18.8869 21.2106 18.9277 21.2173 18.9504 21.1839C19.0106 21.094 18.8562 20.5899 18.8188 20.4589C18.4318 19.0743 17.9734 17.6985 17.557 16.3206C17.4662 16.0208 17.1711 15.3191 17.1677 15.0515C17.1643 14.7472 17.6523 14.5352 17.8815 14.3719C19.7493 13.0362 21.6262 11.696 23.5042 10.3724C23.5768 10.3214 23.9739 10.1326 23.6528 10.0893C23.0503 10.0094 22.1368 10.1448 21.5047 10.1715C20.109 10.2303 18.7133 10.2836 17.3175 10.3569C16.9567 10.3758 16.3235 10.5035 15.991 10.4313C15.9649 10.4257 15.7754 10.3114 15.7629 10.2958V10.2947ZM35.2896 20.561C35.5415 20.2823 34.8777 20.42 34.7495 20.4444C32.8522 20.7975 30.9742 21.2772 29.0814 21.6547C28.6877 21.698 28.6264 21.617 28.5027 21.2772C27.8729 19.5428 27.3975 17.6708 26.8108 15.9109C26.7745 15.8032 26.7359 15.65 26.6848 15.5556C26.6031 15.4057 26.5453 15.5789 26.4976 15.6677C26.2457 16.133 26.0221 16.7059 25.8043 17.1967C25.3004 18.3314 24.8102 19.4762 24.328 20.6199C24.0965 21.1684 23.8888 21.8701 23.6256 22.3798C23.4962 22.6285 23.3895 22.6629 23.124 22.7407C22.3921 22.9538 21.6534 23.1326 20.9215 23.3513C19.3215 23.8299 17.7158 24.3229 16.1374 24.8681C16.0239 24.907 15.3953 25.1201 15.3612 25.1723C15.334 25.2134 15.3453 25.2334 15.376 25.2667C15.3975 25.29 15.6676 25.3811 15.7278 25.4011C17.8656 26.1017 20.0534 26.7024 22.2196 27.3209C22.4942 27.4308 22.4216 27.5551 22.3535 27.7861C22.1822 28.3613 21.9348 28.9964 21.7271 29.5671C21.0508 31.4292 20.2985 33.2668 19.6018 35.1222L19.5893 35.3887C19.6222 35.4231 19.9524 35.1466 19.9978 35.11C21.92 33.5266 23.781 31.7056 25.5966 30.0024C25.9688 29.6537 26.4148 29.1629 26.7915 28.8576C26.9742 28.7099 27.0684 28.7177 27.2942 28.7665C28.1192 28.9464 29.1427 29.3217 29.9733 29.5771C30.7166 29.8058 31.4519 30.0801 32.1986 30.2999C32.3052 30.331 32.8556 30.4976 32.9112 30.4576C33.0054 30.3888 32.8317 30.0745 32.7932 29.9846C32.1725 28.5689 31.402 27.1343 30.7132 25.743C30.6156 25.5454 30.3954 25.3244 30.5577 25.0946C31.7866 23.9287 32.9963 22.7462 34.215 21.5703C34.5497 21.2472 34.9866 20.903 35.2941 20.5644L35.2896 20.561Z"; }

  // Scout level drawings: the same 2x2 letter board on all three. Easy: "CD" marked with a pink pill. Medium: no pill, a lime hint button with a green bulb half over the top right corner. Hard: no pill, no hint.
  function wsBoard(level) {
    const lv = Math.min(level, 2), c = 24, pad = 12, w = 2 * c + 2 * pad, o = 14, full = w + 2 * o;
    let g = '<rect x="' + o + '" y="' + o + '" width="' + w + '" height="' + w + '" rx="12" fill="#F3F8EB"/>';
    if (lv === 0) g += '<rect x="' + (o + pad - 4) + '" y="' + (o + pad + c + 1) + '" width="' + (2 * c + 8) + '" height="' + (c - 2) + '" rx="11" fill="#BBBEFF"/>';
    (KA ? [["ა", "ბ"], ["გ", "დ"]] : [["A", "B"], ["C", "D"]]).forEach((row, r) => row.forEach((ch, k) => { g += '<text x="' + (o + pad + k * c + c / 2) + '" y="' + (o + pad + r * c + c / 2 + (KA ? 4.8 : 0)) + '"' + (KA ? ' dominant-baseline="alphabetic"' : "") + ">" + ch + "</text>"; })); // Georgian: fixed baseline (centre of the caps glyphs), Safari places "central" differently with the fallback font
    if (lv === 1) { const s = 26, x = o + w - s / 2, y = o - s / 2; // hint button: centre on the board's top right corner
      g += '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="6" fill="#D5F577"/><svg x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + (s - 8) + '" height="' + (s - 8) + '" viewBox="0 0 24 24" fill="#058D69"><path d="M6.24 14.91A8.15 8.15 0 1 1 17.76 14.91C17 15.8 16.4 16.3 16.4 17Q16.4 17.6 15.8 17.6H8.2Q7.6 17.6 7.6 17C7.6 16.3 7 15.8 6.24 14.91ZM8.6 18.4H15.4Q16 18.4 15.95 19L15.7 20.9C15.5 22.3 14.5 23 13.2 23H10.8C9.5 23 8.5 22.3 8.3 20.9L8.05 19Q8 18.4 8.6 18.4Z"/></svg>'; }
    return '<span class="ws-board" aria-hidden="true"><svg viewBox="0 0 ' + full + " " + full + '" text-anchor="middle" dominant-baseline="central" fill="#1F1E1B">' + g + "</svg></span>";
  }
})();
