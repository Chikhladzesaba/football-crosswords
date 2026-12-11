"""Builds the Daily crossword: one small mixed crossword per day, the same for everyone.

Usage:  python3 tools/build_daily.py            English Daily  (from the repo folder)
        python3 tools/build_daily.py ka         Georgian Daily
Reads   English: crosswords.js and every <folder>/words.txt
        Georgian: tools/daily-clues-ka.txt, the Daily's own clues that stand alone (no crossword name in front)
Writes  daily/YYYY-MM.js  (English) or dgis-krosvordi/YYYY-MM.js  (Georgian), one file per month;
        the page next to them loads the month it needs

How a day is picked:
  - Difficulty follows the weekday: Mon/Tue Easy, Wed/Thu Medium, Fri/Sat Hard, Sun Very hard.
  - Clues come from that difficulty, least recently used first.
  - English: each clue starts with the crossword it comes from ("Lionel Messi: ..."), so "he" and "the club" make sense.
  - No answer twice in one day, and no clue may contain another answer of the same day
    (the Rosario clue names Messi, so Rosario and Messi are never in the same day). NEVER_TOGETHER adds pairs by hand.
Days that already exist up to tomorrow are never changed, so a player's saved progress stays valid.
Run it again after adding a crossword: only future days are rebuilt, with the new clues in the mix.
"""
import json, random, re, sys, unicodedata
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANG = sys.argv[1] if len(sys.argv) > 1 else "en"
OUT = ROOT / ("daily" if LANG == "en" else "dgis-krosvordi")
# Georgian has its own 150 clues (tools/daily-clues-ka.txt), so its Daily is built for a shorter time. Raise LAST when more clues are added.
FIRST, LAST = (date(2026, 11, 11), date(2027, 12, 31)) if LANG == "en" else (date(2026, 11, 16), date(2027, 2, 28))
LEVEL = {0: "Easy", 1: "Easy", 2: "Medium", 3: "Medium", 4: "Hard", 5: "Hard", 6: "Very hard"}  # Monday = 0
SIZE = {"Easy": 8, "Medium": 9, "Hard": 10, "Very hard": 10}
MAXCOLS, MAXROWS = 11, 11
# Which levels feed a day. Georgian has few Easy and Very hard clues, so those days also take the next level (own level first).
FEED = {"Easy": ("Easy", "Medium"), "Very hard": ("Very hard", "Hard")} if LANG == "ka" else {}

# ---- the pool ----
POOL = []
field = lambda b, k: (re.search(k + r':\s*"([^"]*)"', b) or [None, None])[1]
if LANG == "ka":
    # the Daily's own Georgian clues, sorted under "## Easy", "## Medium", "## Hard", "## Very hard"
    level = "Medium"
    for line in (ROOT / "tools" / "daily-clues-ka.txt").read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line.startswith("## "):
            level = line[3:].strip()
        elif "|" in line and not line.startswith("#"):
            a, clue = [x.strip() for x in line.split("|", 1)]
            if re.fullmatch(r"[ა-ჰ]+", a):
                n = sum(1 for c in POOL if c["answer"] == a)  # an answer can have a second clue: daily/მესი/2
                POOL.append({"answer": a, "clue": clue, "level": level, "key": f"daily/{a}" + (f"/{n + 1}" if n else "")})
else:
    # every clue of every English crossword
    blocks = re.findall(r"\{[^{}]*folder:[^{}]*\}", (ROOT / "crosswords.js").read_text(encoding="utf-8"))
    for b in blocks:
        if (field(b, "lang") or "en") != LANG:
            continue
        folder, name, level = field(b, "folder"), field(b, "name"), field(b, "difficulty")
        for line in (ROOT / folder / "words.txt").read_text(encoding="utf-8").splitlines():
            if "|" not in line or line.strip().startswith("#"):
                continue
            a, clue = [x.strip() for x in line.split("|", 1)]
            a = a.lstrip("*").strip().upper()
            if a.isascii() and a.isalpha():
                POOL.append({"answer": a, "clue": f"{name}: {clue}", "level": level, "key": f"{folder}/{a}"})

# Pairs that never go in the same day, when one clue points to the other answer in a way the name check misses.
NEVER_TOGETHER = {frozenset(p) for p in [("მატერაცი", "ზიდანი")]}


def plain(s):  # "Götze" -> "GOTZE", for comparing answers with clue text
    return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().upper()


# Georgian: a name changes its ending (კლოპი, კლოპის, კლოპთან, კლოპმა). These are the endings we know.
KA_END = {v + e for v in ("", "ა", "ე", "ი", "ო", "უ") for e in (
    "", "ს", "მ", "ც", "ის", "ით", "ად", "ში", "ზე", "თან", "დან", "მდე", "სთან", "სთვის", "ისთვის", "თვის",
    "მა", "გან", "სგან", "ისგან", "ისა", "სა", "ებ", "ები", "ებს", "ებმა", "ების", "ებში", "ებთან", "ებით")}
KA_END |= {e + "ც" for e in list(KA_END)}


def gives_away_ka(answer, text):
    stem = answer[:-1] if len(answer) >= 4 and answer[-1] in "აეიოუ" else answer
    for tok in re.findall(r"[ა-ჰ]+", text):
        if tok.startswith(stem) and tok[len(stem):] in KA_END:
            return True
    return len(stem) >= 7 and stem in re.sub(r"[^ა-ჰ]", "", text)  # "რეალ მადრიდი" -> რეალმადრიდი


def gives_away(answer, text):
    if LANG == "ka":
        return gives_away_ka(answer, text)
    t = plain(text)
    if re.search(r"\b" + answer + r"\b", t):
        return True
    return len(answer) >= 7 and answer in re.sub(r"[^A-Z]", "", t)  # "Real Madrid" -> REALMADRID


POOL = [c for c in POOL if not gives_away(c["answer"], c["clue"])]  # a clue that names its own answer
POOL = [c for c in POOL if len(c["answer"]) <= MAXCOLS]  # longer answers never fit the small daily grid

# ---- grid layout (same method as layout.py) ----
def fits(grid, w, r, c, d):
    dr, dc = (0, 1) if d == "A" else (1, 0)
    if (r - dr, c - dc) in grid or (r + dr * len(w), c + dc * len(w)) in grid:
        return -1
    cross = 0
    for i, ch in enumerate(w):
        p = (r + dr * i, c + dc * i)
        if p in grid:
            if grid[p][0] != ch or grid[p][1] == d:
                return -1
            cross += 1
        elif (p[0] + dc, p[1] + dr) in grid or (p[0] - dc, p[1] - dr) in grid:
            return -1
    return cross


def place(grid, w, r, c, d):
    dr, dc = (0, 1) if d == "A" else (1, 0)
    for i, ch in enumerate(w):
        p = (r + dr * i, c + dc * i)
        grid[p] = (ch, "X" if p in grid else d)


def too_big(grid, w, r, c, d):
    rs = [p[0] for p in grid] + [r, r + (len(w) - 1 if d == "D" else 0)]
    cs = [p[1] for p in grid] + [c, c + (len(w) - 1 if d == "A" else 0)]
    return max(cs) - min(cs) + 1 > MAXCOLS or max(rs) - min(rs) + 1 > MAXROWS


def build(order, rng):
    grid, placed = {}, []
    place(grid, order[0], 0, 0, "A"); placed.append((order[0], 0, 0, "A"))
    for w in order[1:]:
        opts = []
        for (r, c), (ch, _) in list(grid.items()):
            for i, wc in enumerate(w):
                if wc != ch:
                    continue
                for d in "AD":
                    rr, cc = (r, c - i) if d == "A" else (r - i, c)
                    x = fits(grid, w, rr, cc, d)
                    if x > 0 and not too_big(grid, w, rr, cc, d):
                        opts.append((x, rng.random(), rr, cc, d))
        if not opts:
            return None                # every chosen word must fit
        x, _, rr, cc, d = max(opts)
        place(grid, w, rr, cc, d); placed.append((w, rr, cc, d))
    rs = [p[0] for p in grid]; cs = [p[1] for p in grid]
    h, wd = max(rs) - min(rs) + 1, max(cs) - min(cs) + 1
    crosses = sum(1 for v in grid.values() if v[1] == "X")
    return (crosses, -(h * wd)), placed, min(rs), min(cs), h, wd


def layout(answers, rng, tries=300):
    best = None
    for _ in range(tries):
        order = answers[:]; rng.shuffle(order)
        order.sort(key=len, reverse=True) if rng.random() < .3 else None
        res = build(order, rng)
        if res and (best is None or res[0] > best[0]):
            best = res
    return best


# ---- keep days that already exist up to tomorrow ----
keep_until = date.today() + timedelta(days=1)
days, last_used = {}, {}
for f in sorted(OUT.glob("20*.js")) if OUT.exists() else []:
    old = json.loads(f.read_text(encoding="utf-8").split("=", 1)[1].rstrip().rstrip(";"))
    for iso, p in old.items():
        if date.fromisoformat(iso) <= keep_until:
            days[iso] = p
            for w in p["words"]:
                last_used[w["key"]] = iso


def make_day(d, attempts=400):
    level = LEVEL[d.weekday()]
    rng = random.Random("daily-" + d.isoformat())
    feed = FEED.get(level, (level,))
    pool = [c for c in POOL if c["level"] in feed]
    for attempt in range(attempts):
        # least recently used first, a little shuffled so days don't repeat the same pattern
        pool.sort(key=lambda c: (last_used.get(c["key"], "0000"), c["level"] != level, rng.random()))
        pick, seen = [], set()
        for c in pool[: max(40, SIZE[level] * 4) + attempt]:  # widen the search if a day is hard to fill
            if len(pick) == SIZE[level]:
                break
            if rng.random() < .35 or c["answer"] in seen:
                continue
            if any(gives_away(c["answer"], p["clue"]) or gives_away(p["answer"], c["clue"])
                   or frozenset((c["answer"], p["answer"])) in NEVER_TOGETHER for p in pick):
                continue
            pick.append(c); seen.add(c["answer"])
        if len(pick) < SIZE[level]:
            continue
        res = layout([c["answer"] for c in pick], rng)
        if not res:
            continue
        _, placed, r0, c0, h, wd = res
        by = {c["answer"]: c for c in pick}
        words = [{"answer": w, "row": r - r0, "col": c - c0, "dir": dd, "clue": by[w]["clue"], "key": by[w]["key"]}
                 for w, r, c, dd in placed]
        words.sort(key=lambda x: (x["row"], x["col"]))
        for w in words:
            last_used[w["key"]] = d.isoformat()
        return {"level": level, "rows": h, "cols": wd, "words": words}
    return None


d = FIRST
while d <= LAST:
    if d.isoformat() not in days:
        # square grids so the phone shows the whole crossword: 11x11 on Easy and Medium days (8 or 9 words),
        # 12x12 on Hard days (10 words). If a day doesn't fit, try a slightly bigger square for that day only.
        base = 11 if SIZE[LEVEL[d.weekday()]] < 10 else 12
        day = None
        for extra in (0, 1, 2):
            if day is None:
                MAXCOLS = MAXROWS = base + extra
                day = make_day(d, 60 if extra < 2 else 400)
        MAXCOLS = MAXROWS = 11
        if day is None:
            raise SystemExit(f"Couldn't build {d}")
        days[d.isoformat()] = day
    d += timedelta(days=1)

OUT.mkdir(parents=True, exist_ok=True)
months = {}
for iso in sorted(days):
    months.setdefault(iso[:7], {})[iso] = days[iso]
for m, ds in months.items():
    (OUT / f"{m}.js").write_text(
        "// Generated by tools/build_daily.py. Don't edit by hand.\nwindow.DAILY = "
        + json.dumps(ds, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
uses = {}
for p in days.values():
    for w in p["words"]:
        uses[w["key"]] = uses.get(w["key"], 0) + 1
print(f"{len(POOL)} clues in the pool, {len(days)} days written to {OUT}; a clue is used {sum(uses.values()) / len(uses):.1f} times on average, at most {max(uses.values())}")
