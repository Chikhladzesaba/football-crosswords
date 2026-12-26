// Duel rooms, stored in Supabase (the same free project as the Ball control ranking). Used by top5.js.
// A room = a six-digit number (typed in, or in the link) and at most two players. Each of them plays when they want; the results wait in the room.
// The key is the PUBLIC "publishable" key. The table is closed: visitors can only call three functions (join, save, load),
// and only for a room whose code they know. Never put the secret key here.
(() => {
  const URL_ = "https://hulhwrhfmolydutugpqw.supabase.co/rest/v1/rpc/";
  const KEY = "sb_publishable_wV4ZZPyWPgjTtk_JytmelQ_NYym4kmq"; // public key, safe here (see note above)
  const read = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage is blocked: works until the page is closed */ } };

  // This browser's own secret id: it tells the room which results are "mine"
  let me = read("kp-duel-id");
  if (!/^[0-9a-f-]{36}$/.test(me)) { me = crypto.randomUUID(); write("kp-duel-id", me); }

  // Every request gives up after 8 seconds, so the window never hangs
  async function call(name, body) {
    const c = new AbortController(), timer = setTimeout(() => c.abort(), 8000);
    try {
      const res = await fetch(URL_ + name, { method: "POST", signal: c.signal, cache: "no-store", headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error(res.status);
      return await res.json();
    } finally { clearTimeout(timer); }
  }

  window.kpRoom = {
    CODE: /^\d{6}$/,
    newCode: () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)), // six digits: easy to say, no keyboard change
    get name() { return read("kp-duel-name") || read("kp-ball-name"); }, set name(v) { write("kp-duel-name", v); },
    last: (game) => read("kp-duel-last-" + game), setLast: (game, code) => write("kp-duel-last-" + game, code), // the room to go back to
    // set = { rounds, topic, limit } makes a new room; without it the player enters an existing one. Answers: "ok" | "full" | "missing" | "taken"
    join: (game, room, name, list, set) => call("duel_join", { p_game: game, p_room: room, p_player: me, p_name: name, p_list: list || null, p_create: !!set, p_rounds: set ? set.rounds : 1, p_topic: set ? set.topic : "", p_hint_limit: set ? set.limit : 5 }),
    save: (game, room, r) => call("duel_save", { p_game: game, p_room: room, p_player: me, p_round: r.round, p_list: r.list, p_score: r.score, p_total: r.total, p_hints: r.hints }),
    load: (game, room) => call("duel_load", { p_game: game, p_room: room, p_player: me }), // [{ me, name, round, list, score, total, hints, rounds, topic, hint_limit }]
  };
})();
