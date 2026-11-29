#!/usr/bin/env python3
"""Musician drawings: add a new drawing of any size, and check the drawing lists.

  python3 tools/drawings.py add images/hero/<file> "Musician Name" [--list home|martin] [--alt "Drawing of ..."]
      Measures the image (its pixel size, and where the drawing sits on the paper) and adds one entry to the list
      in players.js (home = HERO_PLAYERS, used by the home and About pages; martin = PLAYERS, the Martin page).
      Needs Pillow (pip install pillow). Any image size and shape works.

  python3 tools/drawings.py measure <file>
      Prints the size and drawing area without changing anything.

  python3 tools/drawings.py check
      Checks every list entry: the file exists, its recorded size matches the real file (entries without a size
      must be 1536 x 1024), the drawing area is sensible, and the musician has an encyclopedia link. Also lists
      drawing files that are in no list. Needs no extra packages (reads image headers itself). Exit 1 on errors.

A drawing that is "in no list" never appears on the site. Rights: every new drawing still needs its source and
permission recorded before commercial launch (see the provenance record in the governance repository).
"""
import json, os, re, struct, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PLAYERS_JS = os.path.join(ROOT, "players.js")
LISTS = {"home": "HERO_PLAYERS", "martin": "PLAYERS"}
FOLDERS = ("images/hero", "images/players")
DEFAULT_SIZE = (1536, 1024)
EXTS = (".webp", ".jpg", ".jpeg", ".png")


# ---------- image size without extra packages ----------
def image_size(path):
    with open(path, "rb") as f:
        data = f.read(65536)
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        chunk = data[12:16]
        if chunk == b"VP8X":
            w = 1 + int.from_bytes(data[24:27], "little")
            h = 1 + int.from_bytes(data[27:30], "little")
            return w, h
        if chunk == b"VP8 ":
            w, h = struct.unpack("<HH", data[26:30])
            return w & 0x3FFF, h & 0x3FFF
        if chunk == b"VP8L":
            b = int.from_bytes(data[21:25], "little")
            return (b & 0x3FFF) + 1, ((b >> 14) & 0x3FFF) + 1
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return struct.unpack(">II", data[16:24])
    if data[:2] == b"\xff\xd8":
        with open(path, "rb") as f:
            f.read(2)
            while True:
                m = f.read(2)
                if len(m) < 2 or m[0] != 0xFF:
                    break
                if m[1] in (0xD8, 0x01) or 0xD0 <= m[1] <= 0xD7:
                    continue
                seg = struct.unpack(">H", f.read(2))[0]
                if m[1] in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                    h, w = struct.unpack(">xHH", f.read(5))
                    return w, h
                f.seek(seg - 2, 1)
    raise ValueError(f"unrecognised image format: {path}")


# ---------- where the drawing sits on the paper ----------
def measure_box(path):
    """Fraction box [x, y, w, h] around the pencil work: pixels darker than the paper, ignoring specks.
    Calibrated against the 55 hand-placed drawings (typical difference about 1% of the image).
    Transparent areas are treated as white paper."""
    from PIL import Image, ImageFilter
    src = Image.open(path)
    if src.mode in ("RGBA", "LA", "PA") or "transparency" in src.info:
        # Transparent background: lay it on white paper first (in memory only; the file is never changed), so
        # invisible pixels count as paper, not as pencil.
        rgba = src.convert("RGBA")
        src = Image.alpha_composite(Image.new("RGBA", rgba.size, (255, 255, 255, 255)), rgba)
    im = src.convert("L")
    w, h = im.size
    sm = im.resize((max(1, w // 4), max(1, h // 4))).filter(ImageFilter.MinFilter(3))
    W, H = sm.size
    px = sm.load()
    thr = 180
    cols = [sum(1 for y in range(H) if px[x, y] < thr) for x in range(W)]
    rows = [sum(1 for x in range(W) if px[x, y] < thr) for y in range(H)]

    def span(v, n):
        lim = max(1, int(0.01 * n))
        idx = [i for i, c in enumerate(v) if c >= lim]
        return (idx[0], idx[-1] + 1) if idx else (0, len(v))

    x0, x1 = span(cols, H)
    y0, y1 = span(rows, W)
    return [round(x0 / W, 3), round(y0 / H, 3), round((x1 - x0) / W, 3), round((y1 - y0) / H, 3)]


# ---------- players.js lists ----------
ENTRY = re.compile(r"\{\s*name:\s*(['\"])(?P<name>.*?)\1,\s*img:\s*'(?P<img>[^']+)'(?P<rest>.*)\}")


def read_js():
    with open(PLAYERS_JS, encoding="utf-8") as f:
        return f.read()


def list_span(js, var):
    start = js.index(f"window.{var} = [")
    end = js.index("];", start)
    return start, end


def entries(js, var):
    s, e = list_span(js, var)
    out = []
    for line in js[s:e].splitlines():
        m = ENTRY.search(line)
        if not m:
            continue
        rest = m.group("rest")
        box = re.search(r"box:\s*\[([^\]]*)\]", rest)
        size = re.search(r"size:\s*\[([^\]]*)\]", rest)
        out.append({"name": m.group("name"), "img": m.group("img"),
                    "box": [float(x) for x in box.group(1).split(",")] if box else None,
                    "size": [int(x) for x in size.group(1).split(",")] if size else None})
    return out


def enc_names(js):
    s = js.index("window.ENC_MUSICIANS = {")
    e = js.index("};", s)
    return set(re.findall(r'"([^"]+)":\s*"[^"]+"', js[s:e]))


# ---------- commands ----------
def cmd_measure(path):
    w, h = image_size(path)
    print(json.dumps({"file": path, "size": [w, h], "box": measure_box(path)}))
    return 0


def cmd_add(path, name, which, alt):
    rel = os.path.relpath(os.path.abspath(path), ROOT).replace(os.sep, "/")
    if not os.path.exists(os.path.join(ROOT, rel)):
        print(f"not found: {rel}"); return 1
    if not rel.startswith(FOLDERS):
        print(f"put the drawing in one of {FOLDERS} first: {rel}"); return 1
    js = read_js()
    var = LISTS[which]
    if any(e["img"] == rel for e in entries(js, var)):
        print(f"already in the {which} list: {rel}"); return 1
    w, h = image_size(os.path.join(ROOT, rel))
    box = measure_box(os.path.join(ROOT, rel))
    alt = alt or f"Drawing of {name} with a trumpet"
    line = (f"    {{ name: {json.dumps(name, ensure_ascii=False)}, img: '{rel}', size: [{w}, {h}], "
            f"box: [{', '.join(str(x) for x in box)}], wiki: '', alt: {json.dumps(alt, ensure_ascii=False)} }}")
    s, e = list_span(js, var)
    body = js[s:e].rstrip()
    if not body.endswith(","):
        body += ","
    js = js[:s] + body + "\n" + line + "\n" + js[e:]
    with open(PLAYERS_JS, "w", encoding="utf-8") as f:
        f.write(js)
    print(f"added to the {which} list: {name} — {rel} ({w} x {h}), drawing area {box}")
    missing = [n for n in name.split(" and ") if n not in enc_names(js)]
    if missing:
        print(f"NOTE: no encyclopedia page linked for {', '.join(missing)}; the caption will show the name without a "
              f"link until it is added to ENC_MUSICIANS in players.js.")
    return 0


def cmd_check():
    js = read_js()
    enc = enc_names(js)
    errors, listed = [], set()
    for which, var in LISTS.items():
        for e in entries(js, var):
            listed.add(e["img"])
            path = os.path.join(ROOT, e["img"])
            where = f"{which}: {e['img']}"
            if not os.path.exists(path):
                errors.append(f"{where}: file missing"); continue
            real = tuple(image_size(path))
            recorded = tuple(e["size"]) if e["size"] else DEFAULT_SIZE
            if real != recorded:
                errors.append(f"{where}: file is {real[0]} x {real[1]} but the list says {recorded[0]} x {recorded[1]} "
                              f"(re-add it with tools/drawings.py add)")
            b = e["box"]
            if not b or len(b) != 4 or min(b) < 0 or b[0] + b[2] > 1.001 or b[1] + b[3] > 1.001 or b[2] <= 0 or b[3] <= 0:
                errors.append(f"{where}: drawing area {b} is not a sensible box")
            for n in e["name"].split(" and "):
                if n not in enc:
                    errors.append(f"{where}: '{n}' has no encyclopedia link in ENC_MUSICIANS")
    unlisted = sorted(f"{d}/{n}" for d in FOLDERS for n in os.listdir(os.path.join(ROOT, d))
                      if n.lower().endswith(EXTS) and f"{d}/{n}" not in listed)
    total = sum(len(entries(js, v)) for v in LISTS.values())
    print(f"Checked {total} list entries ({', '.join(f'{k}: {len(entries(js, v))}' for k, v in LISTS.items())}).")
    if unlisted:
        print(f"Not shown anywhere (in no list), {len(unlisted)}: " + ", ".join(unlisted))
    for e in errors:
        print("ERROR " + e)
    print("PASS" if not errors else f"FAIL: {len(errors)} problem(s)")
    return 1 if errors else 0


def main(argv):
    if len(argv) >= 2 and argv[1] == "check":
        return cmd_check()
    if len(argv) == 3 and argv[1] == "measure":
        return cmd_measure(argv[2])
    if len(argv) >= 4 and argv[1] == "add":
        args = argv[4:]
        which = args[args.index("--list") + 1] if "--list" in args else "home"
        alt = args[args.index("--alt") + 1] if "--alt" in args else None
        if which not in LISTS:
            print("--list must be home or martin"); return 1
        return cmd_add(argv[2], argv[3], which, alt)
    print(__doc__)
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
