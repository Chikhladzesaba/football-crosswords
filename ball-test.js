// Ball Control Test: tap the ball to keep it in the air. One file for both languages (reads <html lang>). Texts are in NAME and T below.
(() => {
  // ---- Texts. Change the game name here (one line per language). ----
  const NAME = { en: "Ball Control Test", ka: "ბურთის კონტროლი" };
  const T = {
    en: { start: "", hint: "Tap the ball to start. Don't let it drop! The further you go, the harder it gets. Good luck!", over: "You dropped the ball :(", score: "touches", best: "Your best", week: "Week's best", again: "Play again", pops: ["Nice!", "Great!", "Wow!", "Legend!"] },
    ka: { start: "", hint: "დაკლიკე ბურთს და დაიწყე. მთავარია, ბურთი არ დაგივარდეს! რაც უფრო შორს წახვალ, თამაში უფრო გართულდება. აბა, შენ იცი!", over: "ბურთი დაგივარდა :(", score: "შეხება", best: "შენი რეკორდი", week: "კვირის რეკორდი", again: "ითამაშე თავიდან", pops: ["კარგია!", "შესანიშნავია!", "ყოჩაღ!", "უჰ!"] }
  };
  const MILESTONES = [10, 25, 50, 100];
  const lang = document.documentElement.lang === "ka" ? "ka" : "en"; let best = 0;
  try { best = +localStorage.getItem("kp-ball-best") || 0; } catch (e) {}

  const $ = (id) => document.getElementById(id);
  const bgc = $("bt-bg"), bctx = bgc.getContext("2d"), cv = $("bt-c"), ctx = cv.getContext("2d");
  const COL = { ink: "", soft: "", paper: "" }; // colours are read once, not on every frame
  const readColors = () => { const cs = getComputedStyle($("bt-c").parentNode); for (const k in COL) COL[k] = cs.getPropertyValue("--" + k).trim(); };
  readColors();
  let W = 0, H = 0, U = 0, r = 24;
  const ball = { x: 0, y: 0, vx: 0, vy: 0, rot: 0 };
  let state = "ready", score = 0, last = 0, sparks = [], pops = [];

  function ui() {
    const t = T[lang];
    document.documentElement.lang = lang;
    $("bt-name").textContent = NAME[lang];
    $("bt-hint").textContent = state === "ready" ? (t.start ? t.start + ". " : "") + t.hint : "";
    const wk = window.kpBallRank && kpBallRank.weekBest; // this week's top score from the ranking, if it loaded
    $("bt-best").textContent = wk ? t.week + ":\n" + Math.max(wk, state === "over" ? score : 0) : best ? t.best + ":\n" + best : ""; // \n = line break on phones only (see ball-test.css)
    $("bt-score").innerHTML = state === "ready" ? "" : score + "<small>" + t.score + "</small>";
    $("bt-intro").hidden = state !== "ready";
    $("bt-card").hidden = state !== "over";
    if (state === "over") { $("bt-overTitle").textContent = t.over; $("bt-overScore").innerHTML = score + " <span>" + t.score + "</span>"; $("bt-overBest").textContent = t.best + ": " + best; $("bt-again").textContent = t.again; }
  }

  // ---- Ground: striped pitch strip in the site's ink style ----
  let groundY = 0;
  const SPK = ["#FF6929", "#058D69", "#0059FF", "#BBBEFF"]; let spk = 0; // sparkles use the four site colours and shift one step at each "Good!" message
  const sc = (i) => SPK[(spk + i) % 4];
  function star(c, x, y, s, fill) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, -9); c.lineTo(2.2, -2.2); c.lineTo(9, 0); c.lineTo(2.2, 2.2); c.lineTo(0, 9); c.lineTo(-2.2, 2.2); c.lineTo(-9, 0); c.lineTo(-2.2, -2.2); c.closePath(); c.fillStyle = fill; c.fill(); c.restore(); }
  function drawField() { // 7 Dec redesign: flat green pitch, lime lines, clean goal, no hand-drawn wobble
    const ink = COL.ink, c = bctx;
    c.clearRect(0, 0, W, H); c.lineCap = c.lineJoin = "round";
    c.fillStyle = "#058D69"; c.fillRect(0, groundY, W, H - groundY);
    const line = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    const gw = Math.min(W * .56, U * .6), gh = Math.min(H * .13, 120), gx = (W - gw) / 2, gy = groundY - gh;
    c.save(); c.strokeStyle = ink; c.globalAlpha = .16; c.lineWidth = 1; // the net
    for (let i = 1; i < 12; i++) line(gx + gw * i / 12, gy, gx + gw * i / 12, groundY);
    for (let i = 1; i < 5; i++) line(gx, gy + gh * i / 5, gx + gw, gy + gh * i / 5);
    c.restore();
    c.strokeStyle = ink; c.lineWidth = 5; line(gx, groundY, gx, gy); line(gx, gy, gx + gw, gy); line(gx + gw, gy, gx + gw, groundY); // posts and bar
    // penalty area and six-yard box in lime, seen in perspective
    c.strokeStyle = "#D5F577"; c.lineWidth = 2.5;
    const sh = H - groundY - 12, pxL = gx - gw * .2, pxR = gx + gw * 1.2, sl = gw * .06;
    line(-4, groundY + 1, W + 4, groundY + 1);
    line(pxL, groundY, pxL - sl, groundY + sh); line(pxR, groundY, pxR + sl, groundY + sh); line(pxL - sl, groundY + sh, pxR + sl, groundY + sh);
    const sd = sh * .38; line(gx, groundY, gx, groundY + sd); line(gx + gw, groundY, gx + gw, groundY + sd); line(gx, groundY + sd, gx + gw, groundY + sd);
    c.fillStyle = "#D5F577"; c.beginPath(); c.arc(W / 2, groundY + sh * .66, 3, 0, 7); c.fill();
    const sy = Math.max(280, H * .36); star(c, W * .16, groundY - 150, 1.3, sc(0)); star(c, W * .84, groundY - 260, 1, sc(1)); star(c, W * .8, sy, 1.1, sc(2)); star(c, W * .1, sy + 30, .9, sc(3));
  }
  function size() {
    for (const k of [bgc, cv]) {
      const b = k.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 3);
      W = b.width; H = b.height; k.width = Math.round(W * dpr); k.height = Math.round(H * dpr); k.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    U = Math.min(W, H * .8); groundY = H - Math.max(70, H * .12); r = Math.max(20, Math.min(U * .075, 44));
    drawField();
    if (state === "ready") reset(); else { ball.x = Math.min(Math.max(ball.x, r), W - r); ball.y = Math.min(ball.y, groundY - r); }
  }
  function reset() { state = "ready"; score = 0; ball.x = W / 2; ball.y = H * .5; ball.vx = ball.vy = 0; ball.rot = 0; sparks = []; pops = []; ui(); }
  const gravity = () => H * 1.7 * (1 + Math.min(score, 40) * .0315); // slow and forgiving at the start, noticeably faster by ~40 touches

  function kick(px, py) {
    ball.vy = -Math.sqrt(2 * gravity() * H * .4); // fly about 42% of the screen height up
    ball.vx = Math.max(-U * .9, Math.min(U * .9, (ball.x - px) / r * U * .28)); // tap the left side: it flies right
    sparks.push({ x: px, y: py, t: 0 }); score++;
    const m = MILESTONES.indexOf(score); if (m > -1) { pops.push({ text: T[lang].pops[m], t: 0 }); spk++; drawField(); }
  }
  const track = (name, extra) => { if (window.kpTrack) kpTrack(name, Object.assign({ game: "ball", puzzle_id: "ball", site_lang: lang }, extra)); };
  function end() { state = "over"; track("game_complete", { score: score, result: score > best ? "record" : "normal" }); if (score > best) { best = score; try { localStorage.setItem("kp-ball-best", best); } catch (e) {} } ui(); if (window.kpBallRank) kpBallRank.show(score); }

  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault(); if (state === "over") return;
    const b = cv.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
    const reach = r * (3.8 - Math.min(score, 40) * .05); // big tap area at the start, shrinks as you score
    if (Math.hypot(px - ball.x, py - ball.y) <= reach) { if (state === "ready") { state = "play"; track("game_start"); } kick(px, py); ui(); }
  });
  // iPhone: stop double-tap zoom and two-finger pinch zoom while playing
  let lastTouch = 0;
  document.addEventListener("touchend", (e) => { const t = Date.now(); if (t - lastTouch < 350) e.preventDefault(); lastTouch = t; }, { passive: false });
  document.addEventListener("gesturestart", (e) => e.preventDefault());
  $("bt-again").addEventListener("click", reset);
  window.addEventListener("resize", size);

  function step(dt) {
    if (state === "ready") { ball.y = H * .5 + Math.sin(performance.now() / 450) * 6; return; }
    if (state !== "play") return;
    ball.vy += gravity() * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.rot += ball.vx * dt / r;
    if (ball.x < r) { ball.x = r; ball.vx = Math.abs(ball.vx) * .8; }
    if (ball.x > W - r) { ball.x = W - r; ball.vx = -Math.abs(ball.vx) * .8; }
    if (ball.y < 76 + r) { ball.y = 76 + r; ball.vy = Math.abs(ball.vy) * .4; } // stay below the score band
    if (ball.y + r >= groundY) { ball.y = groundY - r; end(); }
  }

  // The site's ball (7 Dec): black ball with two white stars (8 Dec: was blue, too close to Top 5 and hard to see on phone), the same drawing as the star ball in the header
  const BALL = new Path2D("M30.1503 3.23955C35.8592 7.03473 39.3667 13.7024 38.9684 20.5044C38.3647 30.804 29.3719 39.4781 18.6474 38.9796C7.29207 38.4499 -1.3751 27.8216 0.181767 16.8636C1.48218 7.7076 9.57858 0.328203 19.0843 0.00953235C22.9867 -0.121489 26.9402 1.10545 30.1515 3.23955H30.1503ZM15.7629 10.2947C15.6994 10.2148 15.6358 9.75398 15.6188 9.62407C15.4554 8.38825 15.3839 7.09247 15.2648 5.84776C15.2024 5.19932 15.1672 4.49202 15.0741 3.85246C15.056 3.7281 15.0628 3.556 14.9391 3.49271C13.498 5.65234 12.2668 7.943 11.0413 10.2259C10.8608 10.5612 10.8415 10.8521 10.4058 10.9609C10.0052 11.0609 9.53092 11.1019 9.11447 11.1863C8.19986 11.3729 7.29094 11.5872 6.38201 11.7837C5.47308 11.9802 4.51422 12.1301 3.60642 12.4055L3.63025 12.5498C5.1179 13.4115 6.59647 14.282 8.09774 15.1214C8.30766 15.2391 8.62199 15.3624 8.80468 15.4945C8.98738 15.6266 8.93404 15.7565 8.86823 15.9464C8.38369 17.3532 7.6949 18.8589 7.12299 20.2501C6.86427 20.8775 6.53293 21.5315 6.30938 22.1666C6.2674 22.2854 6.20952 22.4109 6.2413 22.5386C6.26513 22.5597 6.45917 22.4486 6.49435 22.4275C6.76101 22.2699 7.06399 22.0378 7.32611 21.8579C8.93518 20.7487 10.5215 19.5928 12.1102 18.4536C12.3485 18.2826 12.6696 17.9795 12.9079 17.8496C12.9953 17.8018 13.094 17.7496 13.195 17.7951L18.8528 21.1984C18.8869 21.2106 18.9277 21.2173 18.9504 21.1839C19.0106 21.094 18.8562 20.5899 18.8188 20.4589C18.4318 19.0743 17.9734 17.6985 17.557 16.3206C17.4662 16.0208 17.1711 15.3191 17.1677 15.0515C17.1643 14.7472 17.6523 14.5352 17.8815 14.3719C19.7493 13.0362 21.6262 11.696 23.5042 10.3724C23.5768 10.3214 23.9739 10.1326 23.6528 10.0893C23.0503 10.0094 22.1368 10.1448 21.5047 10.1715C20.109 10.2303 18.7133 10.2836 17.3175 10.3569C16.9567 10.3758 16.3235 10.5035 15.991 10.4313C15.9649 10.4257 15.7754 10.3114 15.7629 10.2958V10.2947ZM35.2896 20.561C35.5415 20.2823 34.8777 20.42 34.7495 20.4444C32.8522 20.7975 30.9742 21.2772 29.0814 21.6547C28.6877 21.698 28.6264 21.617 28.5027 21.2772C27.8729 19.5428 27.3975 17.6708 26.8108 15.9109C26.7745 15.8032 26.7359 15.65 26.6848 15.5556C26.6031 15.4057 26.5453 15.5789 26.4976 15.6677C26.2457 16.133 26.0221 16.7059 25.8043 17.1967C25.3004 18.3314 24.8102 19.4762 24.328 20.6199C24.0965 21.1684 23.8888 21.8701 23.6256 22.3798C23.4962 22.6285 23.3895 22.6629 23.124 22.7407C22.3921 22.9538 21.6534 23.1326 20.9215 23.3513C19.3215 23.8299 17.7158 24.3229 16.1374 24.8681C16.0239 24.907 15.3953 25.1201 15.3612 25.1723C15.334 25.2134 15.3453 25.2334 15.376 25.2667C15.3975 25.29 15.6676 25.3811 15.7278 25.4011C17.8656 26.1017 20.0534 26.7024 22.2196 27.3209C22.4942 27.4308 22.4216 27.5551 22.3535 27.7861C22.1822 28.3613 21.9348 28.9964 21.7271 29.5671C21.0508 31.4292 20.2985 33.2668 19.6018 35.1222L19.5893 35.3887C19.6222 35.4231 19.9524 35.1466 19.9978 35.11C21.92 33.5266 23.781 31.7056 25.5966 30.0024C25.9688 29.6537 26.4148 29.1629 26.7915 28.8576C26.9742 28.7099 27.0684 28.7177 27.2942 28.7665C28.1192 28.9464 29.1427 29.3217 29.9733 29.5771C30.7166 29.8058 31.4519 30.0801 32.1986 30.2999C32.3052 30.331 32.8556 30.4976 32.9112 30.4576C33.0054 30.3888 32.8317 30.0745 32.7932 29.9846C32.1725 28.5689 31.402 27.1343 30.7132 25.743C30.6156 25.5454 30.3954 25.3244 30.5577 25.0946C31.7866 23.9287 32.9963 22.7462 34.215 21.5703C34.5497 21.2472 34.9866 20.903 35.2941 20.5644L35.2896 20.561Z");
  function drawBall(c, x, y, rad, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); const k = (rad * 2) / 39;
    c.scale(k, k); c.translate(-19.5, -19.5);
    c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(19.5, 19.5, 18.5, 0, 7); c.fill(); // white under the star cut-outs, so the stars are white, not see-through
    c.fillStyle = "#1F1E1B"; c.fill(BALL);
    c.restore();
  }
  function draw(dt) {
    ctx.clearRect(0, 0, W, H); const ink = COL.ink, soft = COL.soft, hf = Math.max(0, Math.min(1, (groundY - ball.y) / (H * .6)));
    ctx.fillStyle = ink; ctx.globalAlpha = .28 - hf * .15; ctx.beginPath(); ctx.ellipse(ball.x, groundY + (H - groundY) * .28, r * (1.1 - hf * .45), r * .3 * (1.1 - hf * .45), 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    drawBall(ctx, ball.x, ball.y, r, ball.rot);
    sparks = sparks.filter((o) => (o.t += dt * 2.6) < 1);
    sparks.forEach((o) => { ctx.globalAlpha = 1 - o.t; star(ctx, o.x, o.y, 1.2 + o.t * 1.8, sc(0)); star(ctx, o.x + 16, o.y - 14, .8 + o.t, sc(1)); ctx.globalAlpha = 1; });
    pops = pops.filter((o) => (o.t += dt * .9) < 1);
    pops.forEach((o) => { ctx.globalAlpha = 1 - o.t; ctx.fillStyle = "#058D69"; ctx.font = "34px \"Georgian Title\", \"Poppins Title\", system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(o.text, W / 2, H * .3 - o.t * 40); ctx.globalAlpha = 1; });
  }
  function frame(now) { const dt = Math.min((now - last) / 1000 || 0, 1 / 20); last = now; step(dt); draw(dt); requestAnimationFrame(frame); }

  window.__ballTest = () => { return { state, score, x: ball.x, y: ball.y, vy: ball.vy, r, W, H }; }; // used for testing
  size(); ui(); if (window.kpBallRank) kpBallRank.onUpdate = ui; requestAnimationFrame(frame);
})();
