// Game switcher: a bar at the bottom on a phone, tabs at the top on a computer.
// Every page loads it with <script src="…/nav.js"></script> right after <body>. It works out three things by itself:
// the language (<html lang>), which game this page belongs to (first folder in the address), and where the site root is.
// The newspaper look ("paper" style) is LIVE on every page. This line loads paper.css and the line further down loads paper.js. Remove both and the site goes back to the old look.
// Page-to-page flicker fix: (1) hide the page until paper.css has arrived AND the page has finished building, so the old look never shows for a moment before the newspaper look (a safety timer shows the page after 2.5 s in any case);
// (2) ask for the newspaper fonts at once (preload) instead of waiting until paper.css has been read. Keep this list in step with the @font-face lines at the top of paper.css.
(function () {
  const de = document.documentElement, ka = de.lang === "ka";
  const show = () => { de.style.visibility = ""; };
  // Show the page only when BOTH are true: paper.css has arrived AND the page has finished building itself (DOMContentLoaded: menu, cards, footer are all in place).
  // Showing it on paper.css alone let the page appear half built on a slow phone and then jump as the rest was added.
  let cssOk = false, domOk = document.readyState !== "loading";
  const tryShow = () => { if (cssOk && domOk) requestAnimationFrame(() => requestAnimationFrame(show)); };
  if (!domOk) document.addEventListener("DOMContentLoaded", () => { domOk = true; setTimeout(tryShow, 0); }); // setTimeout: lets the footer (added at DOMContentLoaded) go in first
  de.style.visibility = "hidden";
  setTimeout(show, 2500);
  window.__kpShow = () => { cssOk = true; tryShow(); };
  const FONTS = ka ? ["ranchers", "firago-bold", "noto-sans-georgian-bold"] : ["ranchers", "poppins-400", "poppins-600"];
  document.write(FONTS.map((f) => '<link rel="preload" href="/fonts/paper/' + f + '.woff2" as="font" type="font/woff2" crossorigin>').join("") +
    '<link rel="stylesheet" href="/paper.css?v=79" onload="__kpShow()" onerror="__kpShow()">');
})();
(function () {
  const KA = document.documentElement.lang === "ka";
  // FEEDBACK: the Google Form addresses (one per language). Change them ONLY here; every feedback link on the site uses them.
  const FEEDBACK_URL = KA ? "https://forms.gle/GgNgCpBcigqk7N8XA" : "https://forms.gle/D5HvP3VNTrF4vzQ9A";
  const FB = KA ? { short: "მოგვწერე", lead: "კროსვორდები ჯერ სატესტო რეჟიმში მუშაობს. შეცდომებს თუ შეამჩნევ, ", link: "მოგვწერე აქ" }
                : { short: "Feedback", lead: "Our crosswords are still in test mode. If you spot a mistake, ", link: "tell us here" };
  // every feedback link opens the form in a new tab and tells GA4 where it was tapped (list = crosswords list page, game = inside a crossword). No personal data.
  const fbLink = (a, where) => {
    a.href = FEEDBACK_URL; a.target = "_blank"; a.rel = "noopener"; a.dataset.feedback = where;
    a.addEventListener("click", () => { if (window.kpTrack) window.kpTrack("feedback_click", { placement: where, site_lang: KA ? "ka" : "en" }); });
    return a;
  };
  const root = new URL(".", document.currentScript.src).href; // folder that holds nav.js = the site root
  const first = location.pathname.split("/").filter(Boolean)[0] || "";
  const GAME_OF = { top5: "top5", "gamoicani-top5": "top5", scramble: "scramble", "gamoicani-pekhburtelebis-gvarebi": "scramble",
    wordsearch: "wordsearch", "skauti": "wordsearch", kvadrati: "kvadrati", rondo: "kvadrati", dribbling: "dribbling", dribble: "dribbling" }; // კვადრატი / Rondo in the menu since 15 Dec, დრიბლინგი / Dribble since 17 Dec
  const seg = location.pathname.split("/").filter(Boolean);
  const isAllPage = seg.length === 0 || (seg.length === 1 && (first === "en" || first === "ka")); // the front pages: / (Georgian), /en/ (English) and /ka/ (forwards to /)
  const cur = isAllPage ? "all" : (GAME_OF[first] || "crosswords"); // every other folder is a crossword (or the crosswords home pages /crosswords/ and /ka/crosswords/)
  const info = document.documentElement.dataset.page === "info"; // About, Contact, Privacy and the 404 page set <html data-page="info">
  document.documentElement.dataset.game = cur; // nav.css gives each game its own accent color from this
  const S = (d, w) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.6) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
  const F = (inner) => '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">' + inner + "</svg>"; // new filled icons (6 Dec)
  const ICON = {
    all: F('<path d="M5.4 2h2.500000000000001a3.4 3.4 0 0 1 3.4 3.4v2.500000000000001a3.4 3.4 0 0 1 -3.4 3.4h-2.500000000000001a3.4 3.4 0 0 1 -3.4 -3.4v-2.500000000000001a3.4 3.4 0 0 1 3.4 -3.4zM16.099999999999998 2h2.500000000000001a3.4 3.4 0 0 1 3.4 3.4v2.500000000000001a3.4 3.4 0 0 1 -3.4 3.4h-2.500000000000001a3.4 3.4 0 0 1 -3.4 -3.4v-2.500000000000001a3.4 3.4 0 0 1 3.4 -3.4zM5.4 12.7h2.500000000000001a3.4 3.4 0 0 1 3.4 3.4v2.500000000000001a3.4 3.4 0 0 1 -3.4 3.4h-2.500000000000001a3.4 3.4 0 0 1 -3.4 -3.4v-2.500000000000001a3.4 3.4 0 0 1 3.4 -3.4zM16.099999999999998 12.7h2.500000000000001a3.4 3.4 0 0 1 3.4 3.4v2.500000000000001a3.4 3.4 0 0 1 -3.4 3.4h-2.500000000000001a3.4 3.4 0 0 1 -3.4 -3.4v-2.500000000000001a3.4 3.4 0 0 1 3.4 -3.4z"/>'),
    crosswords: F('<path fill-rule="evenodd" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1 -5 5h-10a5 5 0 0 1 -5 -5v-10a5 5 0 0 1 5 -5zM7.0 5.2h3.2a1.4 1.4 0 0 1 1.4 1.4v3.2a1.4 1.4 0 0 1 -1.4 1.4h-3.2a1.4 1.4 0 0 1 -1.4 -1.4v-3.2a1.4 1.4 0 0 1 1.4 -1.4zM13.8 12.2h3.2a1.4 1.4 0 0 1 1.4 1.4v3.2a1.4 1.4 0 0 1 -1.4 1.4h-3.2a1.4 1.4 0 0 1 -1.4 -1.4v-3.2a1.4 1.4 0 0 1 1.4 -1.4z"/>'),
    top5: F('<path d="M18.42 12.65C18.36 12.72 18.29 12.79 18.24 12.87C18.19 12.94 18.15 13.01 18.1 13.08C18.04 13.15 17.96 13.21 17.92 13.28C17.87 13.35 17.85 13.41 17.8 13.48C17.75 13.54 17.67 13.6 17.62 13.66C17.57 13.72 17.54 13.78 17.5 13.84C17.46 13.9 17.41 13.96 17.37 14.01C17.32 14.07 17.27 14.12 17.23 14.18C17.19 14.23 17.15 14.29 17.12 14.34C17.08 14.4 17.06 14.46 17.03 14.52C17 14.57 16.96 14.63 16.95 14.69C16.93 14.75 16.92 14.82 16.91 14.88C16.9 14.95 16.89 15.01 16.88 15.08C16.88 15.15 16.88 15.22 16.89 15.3C16.9 15.38 16.91 15.47 16.94 15.57C16.97 15.66 17.03 15.77 17.07 15.88C17.1 15.99 17.14 16.1 17.18 16.22C17.23 16.34 17.28 16.46 17.33 16.6C17.38 16.74 17.44 16.88 17.5 17.03C17.56 17.18 17.62 17.34 17.69 17.51C17.76 17.68 17.84 17.87 17.92 18.08C18 18.28 18.09 18.5 18.18 18.73C18.27 18.95 18.36 19.19 18.45 19.44C18.54 19.69 18.66 20 18.71 20.23C18.76 20.46 18.76 20.64 18.75 20.82C18.74 21 18.71 21.17 18.66 21.31C18.61 21.46 18.53 21.56 18.45 21.68C18.37 21.79 18.29 21.9 18.19 21.99C18.08 22.07 17.96 22.11 17.83 22.16C17.71 22.21 17.59 22.26 17.45 22.27C17.3 22.28 17.14 22.26 16.98 22.23C16.82 22.19 16.65 22.14 16.48 22.05C16.3 21.96 16.1 21.82 15.92 21.69C15.73 21.57 15.54 21.4 15.38 21.28C15.21 21.16 15.06 21.06 14.91 20.95C14.76 20.85 14.62 20.74 14.48 20.63C14.35 20.53 14.22 20.43 14.09 20.33C13.97 20.24 13.85 20.15 13.74 20.06C13.62 19.97 13.51 19.88 13.41 19.8C13.3 19.73 13.21 19.67 13.11 19.59C13.02 19.51 12.92 19.42 12.83 19.35C12.74 19.28 12.66 19.23 12.57 19.17C12.49 19.12 12.41 19.06 12.33 19C12.25 18.94 12.18 18.87 12.1 18.82C12.03 18.77 11.96 18.74 11.89 18.71C11.82 18.68 11.75 18.66 11.68 18.64C11.61 18.63 11.54 18.62 11.47 18.62C11.4 18.61 11.33 18.61 11.26 18.61C11.19 18.62 11.12 18.63 11.04 18.65C10.97 18.67 10.9 18.69 10.81 18.73C10.73 18.77 10.65 18.84 10.56 18.91C10.47 18.97 10.37 19.04 10.27 19.12C10.18 19.19 10.07 19.27 9.96 19.35C9.86 19.43 9.75 19.51 9.63 19.59C9.51 19.67 9.4 19.73 9.27 19.83C9.14 19.92 9 20.05 8.85 20.16C8.71 20.27 8.56 20.36 8.4 20.48C8.24 20.6 8.06 20.74 7.88 20.87C7.69 21 7.5 21.13 7.3 21.27C7.09 21.42 6.86 21.59 6.65 21.72C6.43 21.86 6.2 22 6 22.07C5.8 22.15 5.61 22.18 5.45 22.19C5.28 22.2 5.13 22.18 4.99 22.14C4.85 22.1 4.72 22.05 4.61 21.97C4.49 21.89 4.4 21.78 4.32 21.66C4.24 21.54 4.16 21.42 4.12 21.27C4.08 21.12 4.06 20.94 4.06 20.75C4.07 20.56 4.09 20.35 4.14 20.12C4.2 19.89 4.33 19.61 4.42 19.37C4.51 19.13 4.6 18.91 4.68 18.69C4.77 18.47 4.87 18.26 4.94 18.07C5.02 17.88 5.08 17.71 5.15 17.54C5.22 17.37 5.3 17.2 5.37 17.04C5.43 16.89 5.49 16.75 5.54 16.61C5.6 16.47 5.65 16.34 5.69 16.22C5.73 16.1 5.77 15.99 5.8 15.88C5.83 15.77 5.86 15.67 5.87 15.58C5.88 15.49 5.87 15.41 5.86 15.33C5.85 15.25 5.82 15.18 5.8 15.1C5.78 15.03 5.76 14.96 5.72 14.89C5.68 14.82 5.63 14.76 5.57 14.7C5.52 14.63 5.46 14.57 5.39 14.51C5.32 14.45 5.24 14.39 5.16 14.32C5.08 14.26 5 14.19 4.92 14.13C4.83 14.06 4.74 13.99 4.65 13.92C4.56 13.85 4.48 13.77 4.39 13.7C4.3 13.62 4.2 13.55 4.09 13.46C3.99 13.38 3.87 13.3 3.76 13.21C3.65 13.13 3.55 13.04 3.44 12.94C3.32 12.85 3.22 12.75 3.09 12.65C2.96 12.54 2.81 12.44 2.67 12.32C2.52 12.21 2.38 12.09 2.23 11.97C2.07 11.85 1.89 11.71 1.76 11.58C1.62 11.45 1.49 11.31 1.4 11.17C1.32 11.04 1.26 10.9 1.23 10.77C1.2 10.63 1.19 10.5 1.2 10.37C1.21 10.25 1.23 10.12 1.29 10C1.34 9.89 1.45 9.78 1.56 9.68C1.66 9.58 1.76 9.48 1.93 9.41C2.1 9.34 2.35 9.3 2.56 9.25C2.78 9.21 3 9.17 3.2 9.13C3.39 9.1 3.56 9.05 3.74 9.02C3.92 8.99 4.11 8.96 4.27 8.93C4.44 8.9 4.59 8.87 4.73 8.84C4.88 8.81 5 8.77 5.14 8.75C5.28 8.73 5.44 8.72 5.57 8.7C5.69 8.67 5.78 8.63 5.89 8.6C6.01 8.58 6.13 8.56 6.24 8.54C6.35 8.52 6.46 8.5 6.56 8.49C6.67 8.47 6.77 8.45 6.87 8.44C6.97 8.42 7.08 8.42 7.17 8.4C7.27 8.39 7.35 8.36 7.43 8.34C7.51 8.32 7.59 8.3 7.68 8.28C7.76 8.27 7.85 8.26 7.93 8.25C8.01 8.24 8.1 8.23 8.17 8.22C8.25 8.2 8.31 8.17 8.37 8.15C8.44 8.12 8.5 8.1 8.56 8.06C8.61 8.03 8.66 7.97 8.7 7.93C8.75 7.88 8.8 7.83 8.85 7.78C8.89 7.73 8.95 7.69 8.99 7.63C9.03 7.57 9.07 7.5 9.11 7.42C9.15 7.34 9.17 7.23 9.2 7.14C9.24 7.05 9.28 6.97 9.32 6.88C9.36 6.79 9.4 6.69 9.44 6.59C9.48 6.48 9.51 6.35 9.56 6.24C9.6 6.13 9.65 6.04 9.7 5.92C9.75 5.81 9.8 5.69 9.85 5.55C9.9 5.42 9.95 5.26 10.01 5.11C10.07 4.97 10.13 4.84 10.19 4.68C10.26 4.52 10.32 4.32 10.39 4.14C10.46 3.97 10.54 3.84 10.62 3.64C10.7 3.44 10.78 3.18 10.87 2.96C10.96 2.73 11.06 2.48 11.16 2.31C11.27 2.13 11.39 2 11.51 1.9C11.63 1.81 11.76 1.78 11.89 1.75C12.01 1.72 12.14 1.71 12.27 1.73C12.39 1.75 12.52 1.79 12.64 1.86C12.76 1.94 12.88 2.06 12.99 2.19C13.09 2.32 13.19 2.51 13.29 2.66C13.39 2.81 13.48 2.96 13.57 3.11C13.66 3.26 13.73 3.43 13.81 3.58C13.89 3.72 13.97 3.85 14.05 3.98C14.12 4.11 14.2 4.23 14.27 4.35C14.34 4.47 14.4 4.59 14.47 4.7C14.54 4.81 14.61 4.9 14.67 5C14.73 5.11 14.79 5.22 14.84 5.33C14.9 5.43 14.96 5.52 15.01 5.62C15.07 5.72 15.12 5.81 15.17 5.91C15.22 6 15.27 6.09 15.32 6.18C15.37 6.27 15.41 6.37 15.46 6.45C15.52 6.53 15.58 6.59 15.63 6.65C15.69 6.72 15.74 6.79 15.81 6.84C15.87 6.89 15.95 6.92 16.02 6.95C16.1 6.99 16.17 7.03 16.27 7.04C16.36 7.06 16.47 7.05 16.59 7.04C16.72 7.02 16.86 6.99 17.01 6.95C17.16 6.92 17.33 6.87 17.5 6.83C17.68 6.79 17.84 6.75 18.03 6.71C18.22 6.66 18.43 6.61 18.64 6.56C18.86 6.51 19.09 6.46 19.34 6.39C19.59 6.33 19.86 6.26 20.16 6.18C20.45 6.11 20.82 6 21.11 5.95C21.4 5.9 21.69 5.86 21.91 5.88C22.13 5.9 22.29 5.98 22.42 6.06C22.55 6.15 22.64 6.27 22.71 6.4C22.77 6.53 22.81 6.67 22.8 6.84C22.79 7.01 22.75 7.2 22.62 7.41C22.5 7.62 22.24 7.9 22.06 8.12C21.88 8.34 21.71 8.54 21.55 8.74C21.39 8.94 21.23 9.12 21.08 9.3C20.94 9.47 20.78 9.64 20.66 9.79C20.54 9.95 20.44 10.08 20.34 10.22C20.24 10.36 20.15 10.48 20.05 10.61C19.95 10.74 19.85 10.86 19.75 10.97C19.66 11.09 19.57 11.2 19.49 11.31C19.4 11.41 19.33 11.51 19.25 11.61C19.17 11.71 19.08 11.81 19 11.9C18.93 11.99 18.87 12.08 18.8 12.16C18.74 12.25 18.69 12.33 18.62 12.41C18.56 12.49 18.49 12.57 18.42 12.65Z"/>'), // Saba's rounded star (6 Dec)
    scramble: F('<defs><mask id="kpi-sc" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><path transform="translate(15.8 15.4) rotate(12)" d="M-2.8000000000000003 -5.9h5.6000000000000005a3.4 3.4 0 0 1 3.4 3.4v5.000000000000001a3.4 3.4 0 0 1 -3.4 3.4h-5.6000000000000005a3.4 3.4 0 0 1 -3.4 -3.4v-5.000000000000001a3.4 3.4 0 0 1 3.4 -3.4z" fill="#000" stroke="#000" stroke-width="3"/></mask></defs><g mask="url(#kpi-sc)"><path transform="translate(8 8.4) rotate(-14)" d="M-2.8000000000000003 -5.9h5.6000000000000005a3.4 3.4 0 0 1 3.4 3.4v5.000000000000001a3.4 3.4 0 0 1 -3.4 3.4h-5.6000000000000005a3.4 3.4 0 0 1 -3.4 -3.4v-5.000000000000001a3.4 3.4 0 0 1 3.4 -3.4z"/></g><path transform="translate(15.8 15.4) rotate(12)" d="M-2.8000000000000003 -5.9h5.6000000000000005a3.4 3.4 0 0 1 3.4 3.4v5.000000000000001a3.4 3.4 0 0 1 -3.4 3.4h-5.6000000000000005a3.4 3.4 0 0 1 -3.4 -3.4v-5.000000000000001a3.4 3.4 0 0 1 3.4 -3.4z"/>'),
    feedback: S('<path d="M5 4.5h14a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1 -2.5 2.5h-8l-4.5 3.5v-3.5h-1.5a2.5 2.5 0 0 1 -2.5 -2.5v-8a2.5 2.5 0 0 1 2.5 -2.5z"/><path d="M8 9.5h8M8 13h5"/>', 1.8),
    wordsearch: F('<defs><mask id="kpi-ws" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><circle cx="11" cy="10.6" r="4.1" fill="none" stroke="#000" stroke-width="2"/><path d="M14 13.7l3.4 3.4" stroke="#000" stroke-width="2.2" stroke-linecap="round"/></mask></defs><path mask="url(#kpi-ws)" d="M7 3h10a5 5 0 0 1 5 5v8a5 5 0 0 1 -5 5h-10a5 5 0 0 1 -5 -5v-8a5 5 0 0 1 5 -5z"/>'),
    kvadrati: F('<rect x="0.6" y="0" width="11.1" height="11.4" rx="2.65"/><rect x="12.35" y="0" width="11.05" height="11.4" rx="2.65"/><rect x="0.9" y="12.35" width="11.1" height="11.4" rx="2.65" transform="rotate(-8 6.45 18.05)"/><path d="M13.7 15.25c0-.62.69-.98 1.2-.61l3.85 2.76a.75.75 0 0 1 0 1.22l-3.85 2.76c-.51.37-1.2.01-1.2-.61z"/>'), // კვადრატი / Rondo: three tiles (one tilted) and a play arrow (15 Dec, made with ChatGPT)
    dribbling: F('<defs><mask id="kpi-dr" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><path d="M7.6 7.6H16.4V16.4H8.6" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7.6" cy="7.6" r="2.7" fill="#000"/></mask></defs><path mask="url(#kpi-dr)" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1 -5 5h-10a5 5 0 0 1 -5 -5v-10a5 5 0 0 1 5 -5z"/>'), // დრიბლინგი / Dribble: a filled tile with the ball and its path cut out, like the game page's title icon (17 Dec)
  };
  const ITEMS = KA
    ? [["all", "ყველა", ""], ["crosswords", "კროსვორდი", "ka/crosswords/"], ["top5", "Top 5", "gamoicani-top5/"], ["scramble", "დალაგობანა", "gamoicani-pekhburtelebis-gvarebi/"], ["wordsearch", "სკაუტი", "skauti/"], ["kvadrati", "კვადრატი", "kvadrati/"], ["dribbling", "დრიბლინგი", "dribbling/"]]
    : [["all", "All", "en/"], ["crosswords", "Crosswords", "crosswords/"], ["top5", "Top 5", "top5/"], ["scramble", "Scramble", "scramble/"], ["wordsearch", "Word Search", "wordsearch/"], ["kvadrati", "Rondo", "rondo/"], ["dribbling", "Dribble", "dribble/"]];
  window.KPNav = { ICON: ICON }; // hub.js draws the same icons beside each section title
  const nav = document.createElement("nav");
  nav.className = "games-nav"; nav.setAttribute("aria-label", KA ? "თამაშები" : "Games");
  ITEMS.forEach(([id, name, path]) => {
    const a = document.createElement("a"); a.href = root + path; a.dataset.game = id;
    a.innerHTML = '<span class="ico">' + ICON[id] + "</span><span>" + name + "</span>";
    if (id === cur && !info) a.setAttribute("aria-current", "page"); // About / Contact / Privacy pages are not a game: no tab is highlighted
    nav.appendChild(a);
  });
  document.body.insertBefore(nav, document.body.firstChild);

  // Language switch + (on phones) the small top bar with the brand name. The switch goes to the same game in the other language.
  const ALT = KA ? { all: "en/", crosswords: "crosswords/", top5: "top5/", scramble: "scramble/", wordsearch: "wordsearch/", kvadrati: "rondo/", dribbling: "dribble/" }
                 : { all: "", crosswords: "ka/crosswords/", top5: "gamoicani-top5/", scramble: "gamoicani-pekhburtelebis-gvarebi/", wordsearch: "skauti/", kvadrati: "kvadrati/", dribbling: "dribbling/" };
  const alt = root + (document.documentElement.dataset.alt != null ? document.documentElement.dataset.alt : ALT[cur]); // info pages say where their other-language version is (data-alt)
  const LANG = KA ? '<a href="' + alt + '" hreflang="en" lang="en" title="English">ENG</a><span class="sep">|</span><span aria-current="true">ქა</span>'
                  : '<span aria-current="true">Eng</span><span class="sep">|</span><a href="' + alt + '" hreflang="ka" lang="ka" title="ქართული">Geo</a>';
  const top = document.createElement("div");
  top.className = "topbar";
  top.innerHTML = '<a class="brand" href="' + root + (KA ? "" : "en/") + '"><img class="kp-logo kp-logo-card" src="/puzzles-logo-card' + ({ crosswords: "-crosswords", top5: "-top5", scramble: "-scramble", wordsearch: "-wordsearch", kvadrati: "-kvadrati", dribbling: "-dribbling" }[document.documentElement.dataset.page === "info" ? "" : document.documentElement.dataset.game] || "") + '.svg?v=2" alt="Puzzles.ge" width="149" height="113"></a><span class="top-right"><span class="pill-slot"></span><nav class="lang-switch" aria-label="' + (KA ? "ენა" : "Language") + '">' + LANG + "</nav></span>";
  document.body.insertBefore(top, document.body.firstChild);
  document.documentElement.classList.add("with-top");
  document.write('<script src="/paper.js?v=29"><\/script>'); // loads the live newspaper look (see line 4)

  // Footer with the About / Contact / Privacy links, added to every page. Hidden while playing a crossword on a phone (the page is a fixed-size app there).
  const FT = KA ? { about: "ჩვენ შესახებ", contact: "კონტაქტი", privacy: "კონფიდენციალურობა" }
                : { about: "About", contact: "Contact", privacy: "Privacy" };
  const fbase = root + (KA ? "ka/" : "");
  const addFooter = () => {
    const f = document.createElement("footer");
    f.className = "site-footer";
    f.innerHTML = '<nav aria-label="' + (KA ? "საიტის ბმულები" : "Site links") + '"><a href="' + fbase + 'about/">' + FT.about + '</a><a href="' + fbase + 'contact/">' + FT.contact +
      '</a><a href="' + fbase + 'privacy/">' + FT.privacy + "</a></nav><p>© 2026 Puzzles.ge</p>";
    document.body.appendChild(f);
    // Crosswords list pages (/crosswords/ and /ka/crosswords/): a one-line notice at the top that the crosswords are in test mode
    if (/^\/(ka\/)?crosswords\/?$/.test(location.pathname)) {
      const m = document.querySelector("main");
      if (m && !m.querySelector(".kp-fb-strip")) {
        const st = fbLink(document.createElement("a"), "list"); st.className = "kp-fb-strip";
        st.innerHTML = '<span class="ico">' + ICON.feedback + '</span><span class="kp-fb-txt">' + FB.lead + "<u>" + FB.link + "</u>.</span>";
        m.insertBefore(st, m.firstChild);
      }
    }
    // Inside every crossword (themed and daily): on a phone a small "write to us" button in the top row, between Back and the timer;
    // on a computer the full notice above the hint buttons on the right. crossword.js builds the page, so wait for its parts.
    const cw = document.getElementById("crossword");
    if (cw) {
      const put = () => {
        const m = cw.querySelector(":scope > main"), side = cw.querySelector(".side");
        if (!m || !side) return;
        if (!m.querySelector(":scope > .kp-fb-game")) {
          const g = fbLink(document.createElement("a"), "game"); g.className = "kp-fb-game"; g.setAttribute("aria-label", FB.lead + FB.link);
          g.innerHTML = '<span class="ico">' + ICON.feedback + "</span><span>" + FB.short + "</span>";
          m.appendChild(g);
        }
        if (!side.querySelector(":scope > .kp-fb-strip")) {
          const st = fbLink(document.createElement("a"), "game"); st.className = "kp-fb-strip kp-fb-side";
          st.innerHTML = '<span class="ico">' + ICON.feedback + '</span><span class="kp-fb-txt">' + FB.lead + "<u>" + FB.link + "</u>.</span>";
          side.insertBefore(st, side.firstChild);
        }
      };
      put(); new MutationObserver(put).observe(cw, { childList: true, subtree: true });
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addFooter); else addFooter();

  // Cookie banner + Google Analytics (consent.js does nothing until it has a GA4 ID; see the top of that file).
  const cs = document.createElement("script");
  cs.async = true;
  cs.src = root + "consent.js?v=6";
  document.head.appendChild(cs);

  // On a phone the round / progress pill sits in the top bar (as in the design); on a computer it stays beside the heading.
  const mq = window.matchMedia("(max-width: 640px)");
  let pillHome = null;
  const placePill = () => {
    const pill = document.querySelector("[data-pill]");
    if (!pill) return;
    const slot = top.querySelector(".pill-slot");
    if (false) { // phones: the pill stays under the title so the logo fits in the header
      if (pill.parentNode !== slot) { pillHome = { parent: pill.parentNode, next: pill.nextSibling }; slot.appendChild(pill); }
    } else if (pillHome && pill.parentNode === slot) { pillHome.parent.insertBefore(pill, pillHome.next); }
  };
  document.addEventListener("DOMContentLoaded", placePill);
  (mq.addEventListener ? mq.addEventListener("change", placePill) : mq.addListener(placePill));
  if (document.readyState !== "loading") placePill();
  // On a phone the on-screen keyboard would sit on top of the bar, so hide the bar while the keyboard is open.
  // A keyboard is open when a text field has focus AND the visible part of the page has become clearly shorter
  // (a field that was focused by the page itself on load does not open a keyboard, so the bar stays).
  const vv = window.visualViewport;
  const baseH = Math.max(window.innerHeight, vv ? vv.height : 0);
  const field = () => { const e = document.activeElement; return !!e && /^(INPUT|TEXTAREA)$/.test(e.tagName) && !/^(button|checkbox|radio|submit)$/.test(e.type); };
  const sync = () => {
    const shrunk = Math.min(window.innerHeight, vv ? vv.height : window.innerHeight) < baseH - 120;
    document.body.classList.toggle("kb-open", field() && shrunk);
  };
  document.addEventListener("focusin", sync); document.addEventListener("focusout", () => setTimeout(sync, 50));
  if (vv) vv.addEventListener("resize", sync); window.addEventListener("resize", sync);

  // Open game pages on a computer: under the game tabs there is a second strip with the Back link and the progress / time / score.
  // The games build these bits themselves, so this only moves them up (the games keep finding them by id).
  const sub = document.createElement("div");
  sub.className = "kp-subbar";
  const subRight = document.createElement("span"); subRight.className = "kp-sub-r";
  sub.appendChild(subRight);
  nav.insertAdjacentElement("afterend", sub);
  const DESK = window.matchMedia("(min-width: 641px)");
  const gameRoot = () => document.querySelector("#crossword, #top5, #scramble, #wordsearch");
  const idsOf = (el) => [el.id, ...[...el.querySelectorAll("[id]")].map((x) => x.id)].filter(Boolean);
  let moved = false;
  function adopt() {
    const r = gameRoot();
    if (!r || !DESK.matches || document.body.classList.contains("phone-play")) return;
    // crosswords: the puzzle name goes in the middle of the strip (next to the Back link).
    // Top 5, Scramble, Word Search: the game name goes at the left of the strip (no Back link: they are opened from the menu, not from a list).
    const leftTitle = r.id !== "crossword";
    const title = r.id === "crossword" ? r.querySelector("main > h1") : r.querySelector(".page-head h1");
    sub.classList.toggle("kp-sub-left", leftTitle);
    if (title) { sub.querySelectorAll("h1").forEach((o) => { if (o !== title) o.remove(); }); sub.insertBefore(title, subRight); moved = true; }
    [[".back", sub], ["[data-pill]", subRight], [".meta", subRight]].forEach(([q, to]) => {
      r.querySelectorAll(q).forEach((el) => {
        idsOf(el).forEach((id) => sub.querySelectorAll("#" + CSS.escape(id)).forEach((old) => { if (old !== el) (old.closest(".back, [data-pill], .meta") || old).remove(); })); // the game drew a new copy: drop the old one
        if (to === sub) { sub.querySelectorAll(".back").forEach((o) => { if (o !== el) o.remove(); }); sub.insertBefore(el, sub.firstChild); } else subRight.appendChild(el);
        moved = true;
      });
    });
  }
  const start = () => { adopt(); const r = gameRoot(); if (r) new MutationObserver(adopt).observe(r, { childList: true, subtree: true }); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  // a window dragged from wide to phone width: the moved bits have no place on the phone layout, so load the page again (crossword progress is saved)
  DESK.addEventListener("change", () => { if (moved && !DESK.matches) location.reload(); });
})();

// Share panel for computers (phones open their own share menu instead). Each game calls KPShare.open({ anchor, text, url, note })
// from its share button: a small row appears under the button with WhatsApp, Facebook, X and Copy.
// Facebook can only take a link, so it gets the url alone; WhatsApp, X and Copy get the full result text plus the link.
window.KPShare = (function () {
  const KA = document.documentElement.lang === "ka";
  const L = KA ? { label: "გაზიარება", copy: "კოპირება", copied: "დაკოპირდა ✓" } : { label: "Share via", copy: "Copy", copied: "Copied ✓" };
  const enc = encodeURIComponent;
  function open(o) {
    const a = o.anchor;
    if (!a) return;
    if (a._kpRow) { a._kpRow.hidden = !a._kpRow.hidden; return; } // second click on the share button closes the row
    const full = o.text + "\n" + o.url;
    const row = document.createElement("div");
    row.className = "kp-share";
    row.setAttribute("role", "group"); row.setAttribute("aria-label", L.label);
    row.style.order = a.style.order; // inside the end-of-game cards the buttons are re-ordered; the row stays right under the share button
    const link = (name, href) => {
      const el = document.createElement("a");
      el.textContent = name; el.href = href; el.target = "_blank"; el.rel = "noopener noreferrer";
      return el;
    };
    row.appendChild(link("WhatsApp", "https://wa.me/?text=" + enc(full)));
    row.appendChild(link("Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + enc(o.url)));
    row.appendChild(link("X", "https://twitter.com/intent/tweet?text=" + enc(o.text) + "&url=" + enc(o.url)));
    const copy = document.createElement("button");
    copy.type = "button"; copy.textContent = L.copy;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(full);
        copy.textContent = L.copied;
        clearTimeout(copy._t); copy._t = setTimeout(() => (copy.textContent = L.copy), 2500);
      } catch (e) {
        if (o.note) { o.note.textContent = full; o.note.hidden = false; } // clipboard blocked: show the text so it can be copied by hand
      }
    });
    row.appendChild(copy);
    a.insertAdjacentElement("afterend", row);
    a._kpRow = row;
  }
  return { open };
})();
