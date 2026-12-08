// "All" page: one section per game (Crosswords, Top 5, Scramble, Word Search).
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
      crosswords: "From Easy to Very hard: the World Cup, the Champions League, clubs and legends.",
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
  gamesSec.appendChild(gul); groups.appendChild(gamesSec);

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
