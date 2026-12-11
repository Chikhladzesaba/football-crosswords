// Ball control weekly ranking (Top 5), stored in Supabase.
// The game (ball-test.js) calls kpBallRank.show(score) when the ball drops.
// The week starts on Monday 00:00 Tbilisi time. Old scores stay in the table; we only show this week's.
// The key below is the PUBLIC "publishable" key. It is safe in a public repo because Row Level Security
// in Supabase only lets visitors read scores and add new ones (no editing, no deleting).
// Never put the secret key here.
(() => {
  const SUPABASE_URL = "https://hulhwrhfmolydutugpqw.supabase.co";
  const SUPABASE_KEY = "sb_publishable_wV4ZZPyWPgjTtk_JytmelQ_NYym4kmq"; // public key, safe here (see note above)
  const TABLE = "ball_scores";

  const T = {
    en: { title: "This week's Top 5", name: "Your name", save: "Save", saving: "Saving…", saved: "Saved!", empty: "No scores yet this week. Be the first!", error: "The ranking didn't load. Try again later.", saveError: "Couldn't save. Try again.", short: "At least 2 letters" },
    ka: { title: "კვირის ტოპ 5", name: "სახელი", save: "შენახვა", saving: "ინახება…", saved: "შენახულია!", empty: "ამ კვირაში ჯერ არავის უთამაშია. იყავი პირველი!", error: "რეიტინგი ვერ ჩაიტვირთა. სცადე მოგვიანებით.", saveError: "ვერ შევინახე. სცადე თავიდან.", short: "მინიმუმ 2 ასო" }
  };
  const lang = document.documentElement.lang === "ka" ? "ka" : "en", t = T[lang];
  const on = !!(SUPABASE_URL && SUPABASE_KEY);
  const H = { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY };

  // Monday 00:00 in Tbilisi (UTC+4 all year), as a UTC time string
  function weekStart() {
    const tb = new Date(Date.now() + 4 * 3600e3);
    const back = (tb.getUTCDay() + 6) % 7;
    const mon = Date.UTC(tb.getUTCFullYear(), tb.getUTCMonth(), tb.getUTCDate() - back) - 4 * 3600e3;
    return new Date(mon).toISOString();
  }
  // Every request gives up after 8 seconds, so the card never hangs on "Saving…"
  function get(url, opts) {
    const c = new AbortController(), timer = setTimeout(() => c.abort(), 8000);
    return fetch(url, Object.assign({ signal: c.signal, cache: "no-store" }, opts)).finally(() => clearTimeout(timer));
  }
  const clean = (s) => s.replace(/\s+/g, " ").trim().slice(0, 15);

  // Best score per name this week, highest first
  async function load() {
    const q = "?select=nickname,score,created_at&created_at=gte." + encodeURIComponent(weekStart()) + "&order=score.desc,created_at.asc&limit=300";
    const res = await get(SUPABASE_URL + "/rest/v1/" + TABLE + q, { headers: H });
    if (!res.ok) throw new Error(res.status);
    const seen = new Set(), out = [];
    for (const row of await res.json()) { const k = row.nickname.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push(row); } }
    return out;
  }
  async function save(nickname, score) {
    const res = await get(SUPABASE_URL + "/rest/v1/" + TABLE, { method: "POST", headers: Object.assign({ "Content-Type": "application/json", Prefer: "return=minimal" }, H), body: JSON.stringify({ nickname, score, lang }) });
    if (!res.ok) throw new Error(res.status);
  }

  // ---- Card UI (built here so both language pages stay the same) ----
  let box, form, input, btn, msg, list, place, cur = 0, mine = "";
  function build() {
    box = document.createElement("div"); box.className = "bt-rank"; box.hidden = true;
    box.innerHTML = '<form class="bt-rank-form" novalidate><input maxlength="15" autocomplete="nickname" enterkeyhint="send"><button type="submit"></button></form><p class="bt-rank-msg" aria-live="polite"></p><h3></h3><p class="bt-rank-place"></p><ol></ol>';
    form = box.querySelector("form"); input = box.querySelector("input"); btn = box.querySelector("form button");
    msg = box.querySelector(".bt-rank-msg"); list = box.querySelector("ol"); place = box.querySelector(".bt-rank-place");
    input.placeholder = t.name; input.setAttribute("aria-label", t.name); btn.textContent = t.save; box.querySelector("h3").textContent = t.title;
    try { input.value = localStorage.getItem("kp-ball-name") || ""; } catch (e) {}
    const again = document.getElementById("bt-again"); again.parentNode.insertBefore(box, again);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = clean(input.value);
      if (name.length < 2) { msg.textContent = t.short; input.focus(); return; }
      btn.disabled = input.disabled = true; btn.textContent = t.saving; msg.textContent = "";
      try {
        await save(name, cur); mine = name.toLowerCase();
        try { localStorage.setItem("kp-ball-name", name); } catch (e) {}
        form.hidden = true; msg.textContent = "";
        if (window.kpTrack) kpTrack("score_saved", { game: "ball", puzzle_id: "ball", site_lang: lang, score: cur });
        refresh();
      } catch (err) { btn.disabled = input.disabled = false; btn.textContent = t.save; msg.textContent = t.saveError; }
    });
  }
  function render(rows) {
    list.textContent = ""; place.textContent = "";
    if (!rows.length) { const li = document.createElement("li"); li.className = "empty"; li.textContent = t.empty; list.appendChild(li); return; }
    const at = mine ? rows.findIndex((r) => r.nickname.toLowerCase() === mine) : -1;
    const row = (r, i, cls) => {
      const li = document.createElement("li"), n = document.createElement("span"), s = document.createElement("b");
      n.textContent = (i + 1) + ". " + r.nickname; s.textContent = r.score; li.append(n, s);
      if (i === at) li.className = "me"; if (cls) li.classList.add(cls);
      list.appendChild(li);
    };
    rows.slice(0, 5).forEach((r, i) => row(r, i));
    if (at >= 5) row(rows[at], at, "gap"); // the player's own row under the Top 5
    if (at < 0 && mine) place.textContent = t.saved; // saved, but too far down to show
  }
  async function refresh() {
    try { const rows = await load(); render(rows); setWeek(rows); } catch (e) { list.textContent = ""; place.textContent = ""; msg.textContent = t.error; }
  }

  function setWeek(rows) { api.weekBest = rows.length ? rows[0].score : 0; if (api.onUpdate) api.onUpdate(); }
  const api = window.kpBallRank = {
    weekBest: 0, onUpdate: null,
    show(score) {
      if (!on) return;
      if (!box) build();
      cur = score; mine = ""; box.hidden = false; msg.textContent = "";
      form.hidden = score < 1 || score > 500; // the database only accepts 1 to 500
      btn.disabled = input.disabled = false; btn.textContent = t.save;
      refresh();
    }
  };
  if (on) load().then(setWeek, () => {}); // fill "Week's best" at the top before the first game
})();
