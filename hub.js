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
    solved: "✓ Solved",
  };
  const ORDER = ["crosswords", "top5", "scramble", "wordsearch"];

  // ---- Categories of each game: [{ name, tag, about, href, art }], the first one is the big highlighted box ----
  const crosswords = (window.CROSSWORDS || []).filter((c) => (c.lang || "en") === (KA ? "ka" : "en"));
  const top5 = window.TOP5_LISTS || [];
  const scr = window.SCRAMBLE_NAMES || [];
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

  // ---- 3. Kvadrati (Rondo): two lime cards (3x3, 5x5), like the Scramble cards. Each opens the game in that size (#3 / #5).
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

  // ---- 4. Dribbling (Dribble): three low cards in three colours, one per level: name on the left, drawing on the right (like Scout). Each opens the game on that level (#easy / #medium / #hard).
  {
    const DR = NEW.find((g) => g.id === "dribbling");
    const sec = document.createElement("section"); sec.className = "topic-group kv-home dr-home"; sec.dataset.game = "dribbling";
    const h = document.createElement("h2");
    const ico = document.createElement("span"); ico.className = "kp-spot hub-ico"; ico.innerHTML = ((window.KPNav && window.KPNav.ICON.dribbling) || "").replace(/kpi-/g, "kph-");
    const link = document.createElement("em"); link.className = "hub-name"; link.textContent = DR.name;
    h.append(ico, link);
    const row = document.createElement("div"); row.className = "kv-home-row";
    ["Easy", "Medium", "Hard"].forEach((lv) => {
      const a = document.createElement("a"), label = T.level[lv] || lv; a.className = "kv-home-b"; a.href = BASE + DR.path + "#" + lv.toLowerCase();
      a.setAttribute("aria-label", DR.name + ", " + label);
      a.innerHTML = '<span class="kv-home-art">' + drBoard(lv) + '</span><span class="kv-home-l">' + label + "</span>";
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

  // A small kvadrati board: off-white, no outlines, top row orange (like the game card), no shadows, the last cell left empty (like the game card)
  function kvBoard(n) {
    const pad = 5, gap = n === 3 ? 4 : 3, t = (100 - 2 * pad - (n - 1) * gap) / n, r = n === 3 ? 5 : 3.5;
    let g = '<rect x="0" y="0" width="100" height="100" rx="10" fill="#F3F8EB"/>';
    for (let k = 0; k < n * n; k++) {
      const x = pad + (k % n) * (t + gap), y = pad + Math.floor(k / n) * (t + gap);
      if (k === n * n - 1) break;
      g += '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + t.toFixed(2) + '" height="' + t.toFixed(2) + '" rx="' + r + '" fill="' + (k < n ? "#FF6929" : "#fff") + '"/>';
    }
    return '<svg viewBox="-2 -2 104 104" aria-hidden="true">' + g + "</svg>";
  }

  // Dribbling level drawings: an off-white square with the blue ball and one thick route. Easy: straight, medium: one turn, hard: two turns (the game's icon).
  function drBoard(lv) {
    const d = { Easy: "M27 50H73", Medium: "M29 29H71V71", Hard: "M29 29H71V71H29" }[lv], y = lv === "Easy" ? 50 : 29, x = lv === "Easy" ? 27 : 29;
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="16" fill="#F3F8EB"/><path d="' + d + '" fill="none" stroke="#0059FF" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + x + '" cy="' + y + '" r="12" fill="#0059FF"/></svg>';
  }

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
