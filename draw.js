// Draw on the page: click the pencil in the masthead to doodle anywhere on the screen.
// A small bar at the bottom picks the colour, switches to the eraser, clears the drawing (refresh) or closes it all (X).
(function () {
  const KA = document.documentElement.lang === "ka";
  const T = KA
    ? { colors: ["მწვანე", "ცისფერი", "ღია მწვანე", "ვარდისფერი"], eraser: "საშლელი", clear: "გასუფთავება", close: "დახურვა", bar: "ხატვა", pen: "ხატვა" }
    : { colors: ["Green", "Blue", "Light green", "Pink"], eraser: "Eraser", clear: "Clear drawing", close: "Close and remove drawing", bar: "Drawing", pen: "Draw on the page" };
  const COLORS = ["#FF6929", "#058D69", "#0059FF", "#BBBEFF"];
  let canvas, ctx, bar, cur, tip = [0, 0], on = false, color = COLORS[0], erasing = false, drawing = false, last = null, lastMid = null, dpr = 1;

  const css = `
.kp-draw-canvas { position: absolute; left: 0; top: 0; z-index: 9990; pointer-events: none; }
html.kp-drawing .kp-draw-canvas { pointer-events: auto; cursor: none; touch-action: none; }
html.kp-drawing.kp-erasing .kp-draw-canvas { cursor: cell; }
.kp-draw-bar { position: fixed; left: 50%; bottom: max(16px, env(safe-area-inset-bottom, 0px)); transform: translate(-50%, 12px); opacity: 0; pointer-events: none; z-index: 9999; display: flex; align-items: center; gap: 8px; padding: 6px; background: #fff; border: 1.5px solid #1c1a17; border-radius: 999px; transition: opacity .28s cubic-bezier(.22,.61,.36,1), transform .28s cubic-bezier(.22,.61,.36,1); }
html.kp-drawing .kp-draw-bar { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
.kp-draw-bar button { width: 40px !important; height: 40px !important; min-width: 0 !important; min-height: 0 !important; flex: none; display: inline-flex; align-items: center; justify-content: center; padding: 0 !important; border: 0 !important; border-radius: 999px !important; filter: none !important; background: transparent; color: #1c1a17; cursor: pointer; transition: background-color .28s cubic-bezier(.22,.61,.36,1), box-shadow .28s cubic-bezier(.22,.61,.36,1); }
.kp-draw-bar .sw { background: var(--c); }
.kp-draw-bar .sw[aria-pressed="true"] { box-shadow: 0 0 0 2px #fff, 0 0 0 3.5px #1c1a17; }
.kp-draw-bar .sep { width: 1.5px; height: 24px; background: #1c1a17; opacity: .2; margin: 0 2px; }
.kp-draw-bar .tool { background: #F3F8EB; }
.kp-draw-bar .tool[aria-pressed="true"] { background: #1c1a17; color: #fff; }
.kp-draw-bar button:focus-visible { outline: 2px dashed #1c1a17; outline-offset: 2px; }
@media (hover: hover) and (min-width: 641px) { .kp-draw-bar .tool:not([aria-pressed="true"]):hover { background: #1c1a17; color: #fff; } .kp-draw-bar .sw:not([aria-pressed="true"]):hover { box-shadow: 0 0 0 2px #fff, 0 0 0 3.5px #F3F8EB; } }
.kp-pen { cursor: pointer; border-radius: 8px; transition: background-color .28s cubic-bezier(.22,.61,.36,1); }
html.kp-drawing .kp-pen { visibility: hidden; }
.kp-draw-cursor { position: fixed; left: 0; top: 0; z-index: 10000; pointer-events: none; line-height: 0; opacity: 0; transition: opacity .2s cubic-bezier(.22,.61,.36,1); will-change: transform; }
.kp-draw-cursor.show { opacity: 1; }
.kp-draw-cursor svg { display: block; }
.kp-pen:focus-visible { outline: 2px dashed #1c1a17; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .kp-draw-bar, .kp-draw-bar button, .kp-pen { transition: none; } }`;

  const ICON = {
    eraser: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20h13M4.6 13.4l8.8-8.8a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L11 19H8.2l-3.6-3.6a1.4 1.4 0 0 1 0-2z"/><path d="M9 9l6 6"/></svg>',
    clear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.2"/><path d="M3.5 4v5h5"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };

  function size() {
    const w = Math.max(document.documentElement.scrollWidth, innerWidth), h = Math.max(document.documentElement.scrollHeight, innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width === Math.round(w * dpr) && canvas.height === Math.round(h * dpr)) return;
    const old = document.createElement("canvas"); old.width = canvas.width; old.height = canvas.height;
    if (canvas.width) old.getContext("2d").drawImage(canvas, 0, 0);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx = canvas.getContext("2d");
    if (old.width) ctx.drawImage(old, 0, 0);
  }

  function build() {
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    canvas = document.createElement("canvas"); canvas.className = "kp-draw-canvas"; canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas); size();
    bar = document.createElement("div"); bar.className = "kp-draw-bar"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", T.bar);
    bar.innerHTML = COLORS.map((c, i) => `<button type="button" class="sw" data-c="${c}" style="--c:${c}" aria-label="${T.colors[i]}" title="${T.colors[i]}" aria-pressed="${i === 0}"></button>`).join("") +
      `<span class="sep" aria-hidden="true"></span>` +
      `<button type="button" class="tool" data-a="eraser" aria-pressed="false" aria-label="${T.eraser}" title="${T.eraser}">${ICON.eraser}</button>` +
      `<button type="button" class="tool" data-a="clear" aria-label="${T.clear}" title="${T.clear}">${ICON.clear}</button>` +
      `<button type="button" class="tool" data-a="close" aria-label="${T.close}" title="${T.close}">${ICON.close}</button>`;
    document.body.appendChild(bar);
    // The masthead pencil follows the mouse while drawing; its tip sits exactly on the point being drawn
    cur = document.createElement("div"); cur.className = "kp-draw-cursor"; cur.setAttribute("aria-hidden", "true");
    const pen = document.querySelector(".kp-pen svg");
    if (pen) {
      const r = pen.getBoundingClientRect(), c = pen.cloneNode(true);
      c.style.width = r.width + "px"; c.style.height = r.height + "px";
      const t = pen.querySelector('path[fill="currentColor"]');
      if (t) { const q = t.getBoundingClientRect(); tip = [q.left - r.left + 0.5, q.bottom - r.top - 0.5]; }
      // copy the pencil's real colours, and paint its body in the chosen colour
      const ink = getComputedStyle(pen).color, src = pen.querySelectorAll("*"), dst = c.querySelectorAll("*");
      src.forEach((el, i) => { const cs = getComputedStyle(el), d = dst[i]; if (!d) return; d.style.stroke = cs.stroke; d.style.strokeWidth = cs.strokeWidth;
        if (cs.fill && cs.fill !== "none" && cs.fill !== ink) d.dataset.tint = "1"; else d.style.setProperty("fill", cs.fill, "important"); });
      cur.appendChild(c); cur.style.color = ink; tint();
    }
    document.body.appendChild(cur);
    const follow = (e) => {
      const show = on && !erasing && e.pointerType !== "touch" && e.target === canvas;
      cur.classList.toggle("show", show);
      if (show) cur.style.transform = `translate(${e.clientX - tip[0]}px, ${e.clientY - tip[1]}px)`;
    };
    addEventListener("pointermove", follow, { passive: true });
    addEventListener("pointerdown", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => cur.classList.remove("show"));
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.c) { color = b.dataset.c; tint(); setEraser(false); bar.querySelectorAll(".sw").forEach((s) => s.setAttribute("aria-pressed", String(s === b))); }
      else if (b.dataset.a === "eraser") setEraser(!erasing);
      else if (b.dataset.a === "clear") ctx.clearRect(0, 0, canvas.width, canvas.height);
      else if (b.dataset.a === "close") { ctx.clearRect(0, 0, canvas.width, canvas.height); toggle(false); }
    });
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    ["pointerup", "pointercancel", "pointerleave"].forEach((t) => canvas.addEventListener(t, up));
    addEventListener("resize", size);
    new ResizeObserver(size).observe(document.body);
  }

  function tint() { if (cur) cur.querySelectorAll("[data-tint]").forEach((el) => { el.style.setProperty("fill", color, "important"); }); }

  function setEraser(v) {
    erasing = v; document.documentElement.classList.toggle("kp-erasing", v);
    const b = bar.querySelector('[data-a="eraser"]'); b.setAttribute("aria-pressed", String(v));
    if (v && cur) cur.classList.remove("show");
    bar.querySelectorAll(".sw").forEach((s) => { if (v) s.setAttribute("aria-pressed", "false"); else s.setAttribute("aria-pressed", String(s.dataset.c === color)); });
  }

  const at = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
  function down(e) {
    if (!on) return; e.preventDefault(); canvas.setPointerCapture(e.pointerId);
    drawing = true; last = lastMid = at(e);
    ctx.globalCompositeOperation = erasing ? "destination-out" : "source-over";
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.lineWidth = (erasing ? 28 : 5) * dpr;
    ctx.beginPath(); ctx.arc(last[0], last[1], ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill();
  }
  function move(e) {
    if (!drawing) return;
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    list.forEach((ev) => {
      const p = at(ev), mid = [(last[0] + p[0]) / 2, (last[1] + p[1]) / 2];
      // smooth line: a curve from the last midpoint to the new one, bending through the last point
      ctx.beginPath(); ctx.moveTo(lastMid[0], lastMid[1]); ctx.quadraticCurveTo(last[0], last[1], mid[0], mid[1]); ctx.stroke();
      last = p; lastMid = mid;
    });
  }
  function up() { if (drawing && last && lastMid) { ctx.beginPath(); ctx.moveTo(lastMid[0], lastMid[1]); ctx.lineTo(last[0], last[1]); ctx.stroke(); } drawing = false; last = lastMid = null; }

  function toggle(v, ev) {
    if (!canvas) build();
    on = v === undefined ? !on : v;
    if (!on) { setEraser(false); if (cur) cur.classList.remove("show"); }
    // Turned on with the mouse: the pencil shows under the cursor right away, without waiting for the mouse to move
    else if (cur && ev && ev.pointerType !== "touch" && (ev.clientX || ev.clientY)) { cur.style.transform = `translate(${ev.clientX - tip[0]}px, ${ev.clientY - tip[1]}px)`; cur.classList.add("show"); }
    document.documentElement.classList.toggle("kp-drawing", on);
    document.querySelectorAll(".kp-pen").forEach((p) => p.setAttribute("aria-pressed", String(on)));
    size();
  }

  function bind() {
    document.querySelectorAll(".kp-pen").forEach((p) => {
      if (p.dataset.draw) return; p.dataset.draw = "1";
      p.setAttribute("role", "button"); p.setAttribute("tabindex", "0"); p.setAttribute("aria-pressed", "false");
      p.setAttribute("aria-label", T.pen); p.title = T.pen;
      p.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); toggle(undefined, e); });
      p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    });
  }
  addEventListener("keydown", (e) => { if (e.key === "Escape" && on) toggle(false); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind); else bind();
  const mo = new MutationObserver(() => { bind(); if (document.querySelector(".kp-pen")) mo.disconnect(); });
  if (!document.querySelector(".kp-pen")) mo.observe(document.documentElement, { childList: true, subtree: true });
})();
