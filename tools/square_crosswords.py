"""Makes crosswords square (13x13, then 14x14, then 15x15) so they fill a phone screen.

Usage:  python3 tools/square_crosswords.py ka      (Georgian crosswords)
        python3 tools/square_crosswords.py en      (English crosswords)

For each crossword it changes maxcols/maxrows in words.txt and runs layout.py.
It keeps the new grid only if it has at least as many words as the old one
and every must-have (*) word is still in. Otherwise the crossword is left as it was.
Words and clues are never changed.
"""
import re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANG = sys.argv[1] if len(sys.argv) > 1 else "ka"
SIZES = [13, 14, 15]


def grid_info(puzzle):
    t = puzzle.read_text(encoding="utf-8")
    rows = int(re.search(r'"rows": (\d+)', t).group(1))
    cols = int(re.search(r'"cols": (\d+)', t).group(1))
    return rows, cols, t.count('"answer"')


def one(folder):
    words, puzzle = folder / "words.txt", folder / "puzzle.js"
    old_words, old_puzzle = words.read_text(encoding="utf-8"), puzzle.read_text(encoding="utf-8")
    rows, cols, count = grid_info(puzzle)
    if rows <= 15 and cols <= 15 and abs(rows - cols) <= 2:
        return folder.name, "already square", f"{rows}x{cols}"
    for s in SIZES:
        txt = re.sub(r"^maxcols:.*$", f"maxcols: {s}", old_words, flags=re.M)
        txt = re.sub(r"^maxrows:.*$", f"maxrows: {s}", txt, flags=re.M)
        if "maxcols:" not in txt:
            txt = txt.replace("\n#", f"\nmaxcols: {s}\nmaxrows: {s}\n#", 1)
        words.write_text(txt, encoding="utf-8")
        out = subprocess.run([sys.executable, str(ROOT / "layout.py"), str(folder)],
                             capture_output=True, text=True).stdout
        if puzzle.exists() and "WARNING" not in out:
            r, c, n = grid_info(puzzle)
            if n >= count:
                return folder.name, "changed", f"{rows}x{cols} -> {r}x{c}, {n} words"
    words.write_text(old_words, encoding="utf-8")
    puzzle.write_text(old_puzzle, encoding="utf-8")
    return folder.name, "skipped", f"{rows}x{cols}, {count} words: some words don't fit in 15x15"


folders = [w.parent for w in sorted(ROOT.glob("*/words.txt"))
           if (re.search(r"^lang:\s*ka", w.read_text(encoding="utf-8"), re.M) is not None) == (LANG == "ka")]
with ThreadPoolExecutor(8) as ex:
    results = list(ex.map(one, folders))
for status in ("changed", "skipped", "already square"):
    group = [r for r in results if r[1] == status]
    print(f"\n{status.upper()}: {len(group)}")
    for name, _, info in group:
        print(f"  {name}: {info}")
