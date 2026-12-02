// "How to play" on every game: a grey box that takes the game colour on hover and opens the rules in a popup.
// The rules stay in the page (inside <details>), so they still work without this file.
(function () {
  const KA = document.documentElement.lang === "ka";
  const SEL = "details.howto, details.t5-rules, details.sc-rules, details.ws-rules";
  const EASE = "cubic-bezier(.22,.61,.36,1)";
  const css = `
html[data-game][data-game][data-game][data-game][data-game][data-game] body :is(${SEL}) { border: 0 !important; padding: 0 !important; background: none !important; }
html[data-game][data-game][data-game][data-game][data-game][data-game] body :is(${SEL}) > summary { list-style: none; display: flex !important; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; padding: 12px 18px !important; border-radius: 10px; background: #DFDEE3; color: #1c1a17; cursor: pointer; transition: background-color .28s ${EASE}; }
html[data-game][data-game][data-game][data-game][data-game][data-game] body :is(${SEL}) > summary::-webkit-details-marker { display: none; }
html[data-game][data-game][data-game][data-game][data-game][data-game] body :is(${SEL}) > summary::after { content: "" !important; flex: none; width: 22px; height: 22px; background: none !important; border: 0 !important; transform: none !important;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='12' r='9.25' stroke-width='1.6'/%3E%3Cpath d='M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6' stroke-width='1.6' stroke-linejoin='round'/%3E%3Ccircle cx='12' cy='16.9' r='.6' fill='black' stroke-width='.8'/%3E%3C/svg%3E") center / contain no-repeat;
          mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='12' r='9.25' stroke-width='1.6'/%3E%3Cpath d='M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6' stroke-width='1.6' stroke-linejoin='round'/%3E%3Ccircle cx='12' cy='16.9' r='.6' fill='black' stroke-width='.8'/%3E%3C/svg%3E") center / contain no-repeat; background-color: currentColor !important; }
html[data-game][data-game][data-game][data-game][data-game][data-game] body :is(${SEL}) > summary::before { display: none !important; }
html[data-game][data-game][data-game][data-game][data-game][data-game] body :is(${SEL}) > :not(summary) { display: none !important; }
html[data-game="crosswords"] { --howto-hover: #AAEDFD; } html[data-game="top5"] { --howto-hover: #E6F67C; } html[data-game="scramble"] { --howto-hover: #DAAFFA; } html[data-game="wordsearch"] { --howto-hover: #69D470; }
@media (hover: hover) and (min-width: 641px) { html[data-game][data-game][data-game][data-game][data-game][data-game] body :is(${SEL}) > summary:hover { background: var(--howto-hover, #AAEDFD); } }
html[data-game][data-game][data-game][data-game][data-game][data-game] body :is(${SEL}) > summary:focus-visible { outline: 2px dashed #1c1a17; outline-offset: 2px; }
.kp-howto { position: fixed; inset: 0; z-index: 10001; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(28, 26, 23, .55); opacity: 0; transition: opacity .28s ${EASE}; }
.kp-howto.open { opacity: 1; }
.kp-howto-card { position: relative; width: 100%; max-width: 520px; max-height: calc(100vh - 32px); overflow: auto; background: #fff; border: 1.5px solid #1c1a17; border-radius: 12px; padding: 28px 28px 26px; color: #1c1a17; transform: translateY(12px) scale(.98); transition: transform .28s ${EASE}; }
.kp-howto.open .kp-howto-card { transform: none; }
.kp-howto-card h2 { margin: 0 44px 16px 0; font-family: var(--display, inherit); font-weight: 400; font-size: 24px; line-height: 1.15; color: #1c1a17; }
.kp-howto-card ul { margin: 0; padding: 0 0 0 20px; display: grid; gap: 10px; font-family: var(--body, inherit); font-size: 14px; line-height: 1.6; color: var(--muted, #5b5446); }
.kp-howto-card li { padding-left: 4px; } .kp-howto-card li::marker { color: #1c1a17; }
.kp-howto-card :is(b, strong) { font-family: var(--body, inherit); font-weight: 600; color: #1c1a17; letter-spacing: 0; }
.kp-howto-x { position: absolute; top: 16px; right: 16px; width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; padding: 0 !important; border: 0 !important; border-radius: 999px !important; background: #DFDEE3 !important; color: #1c1a17 !important; cursor: pointer; transition: background-color .28s ${EASE}, color .28s ${EASE}; }
@media (hover: hover) and (min-width: 641px) { .kp-howto-x:hover { background: #1c1a17 !important; color: #fff !important; } }
.kp-howto-x:focus-visible { outline: 2px dashed #1c1a17; outline-offset: 2px; }
@media (max-width: 640px) { .kp-howto { align-items: flex-end; padding: 0; } .kp-howto-card { max-width: none; border-radius: 16px 16px 0 0; border-bottom: 0; padding: 24px 20px calc(24px + env(safe-area-inset-bottom, 0px)); max-height: 85vh; } }
@media (prefers-reduced-motion: reduce) { .kp-howto, .kp-howto-card, html[data-game][data-game][data-game][data-game][data-game][data-game] body :is(${SEL}) > summary { transition: none; } }`;

  let modal, lastFocus;
  function close() {
    if (!modal) return;
    const m = modal; modal = null; m.classList.remove("open");
    document.removeEventListener("keydown", onKey, true);
    setTimeout(() => m.remove(), 280);
    if (lastFocus) lastFocus.focus();
  }
  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key === "Tab" && modal) { e.preventDefault(); modal.querySelector(".kp-howto-x").focus(); }
  }
  function open(d) {
    lastFocus = d.querySelector("summary");
    const title = lastFocus.textContent.trim(), list = d.querySelector("ul, ol");
    modal = document.createElement("div"); modal.className = "kp-howto";
    modal.innerHTML = `<div class="kp-howto-card" role="dialog" aria-modal="true" aria-labelledby="kpHowtoT"><button type="button" class="kp-howto-x" aria-label="${KA ? "დახურვა" : "Close"}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="kpHowtoT"></h2></div>`;
    modal.querySelector("h2").textContent = title;
    if (list) modal.querySelector(".kp-howto-card").appendChild(list.cloneNode(true));
    modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest(".kp-howto-x")) close(); });
    document.body.appendChild(modal);
    requestAnimationFrame(() => requestAnimationFrame(() => modal && modal.classList.add("open")));
    modal.querySelector(".kp-howto-x").focus();
    document.addEventListener("keydown", onKey, true);
  }
  function bind() {
    document.querySelectorAll(SEL).forEach((d) => {
      if (d.dataset.popup) return; d.dataset.popup = "1"; d.open = false;
      const s = d.querySelector("summary"); if (!s) return;
      s.setAttribute("aria-haspopup", "dialog");
      s.addEventListener("click", (e) => { e.preventDefault(); open(d); });
    });
  }
  const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind); else bind();
  // the games draw their page after loading, so watch for the rules box to appear
  const mo = new MutationObserver(bind); mo.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(() => mo.disconnect(), 8000);
})();
