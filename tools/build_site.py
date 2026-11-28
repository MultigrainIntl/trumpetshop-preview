"""Build horns.js from the horn files in horns/*.json.

Run by the GitHub job on every save (.github/workflows/pages.yml), or by hand:
  python3 -I tools/build_site.py
Each file horns/<id>.json is one horn; <id> (the file name) is used in page links.
Bad files are reported and skipped; the build fails only if no horns load at all.
"""
import json, os, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
folder = os.path.join(root, "horns")
horns, problems = [], []
for fn in sorted(os.listdir(folder)):
    if not fn.endswith(".json"):
        continue
    try:
        h = json.load(open(os.path.join(folder, fn), encoding="utf-8"))
    except ValueError as e:
        problems.append(f"{fn}: not valid JSON ({e})")
        continue
    missing = [k for k in ("item_no", "name", "price") if h.get(k) in (None, "")]
    if missing:
        problems.append(f"{fn}: missing {', '.join(missing)}")
        continue
    h["id"] = fn[:-5]
    h.setdefault("make", h["name"].split()[0])
    h.setdefault("description", "")
    h.setdefault("status", "available")
    h["photos"] = [p for p in (h.get("photos") or []) if p]
    horns.append(h)

if not horns:
    sys.exit("No horns loaded. " + " | ".join(problems))

with open(os.path.join(root, "horns.js"), "w", encoding="utf-8") as f:
    f.write("/* Built by tools/build_site.py from horns/*.json. Do not edit by hand. */\n")
    f.write("window.HORNS = " + json.dumps(horns, ensure_ascii=False) + ";\n")
    # Home page settings (main photo), edited from the staff page's "Home page" item.
    home = {}
    home_path = os.path.join(root, "home.json")
    if os.path.exists(home_path):
        try:
            home = json.load(open(home_path, encoding="utf-8"))
        except ValueError as e:
            problems.append(f"home.json: not valid JSON ({e})")
    f.write("window.HOME = " + json.dumps(home, ensure_ascii=False) + ";\n")

print(f"{len(horns)} horns built into horns.js")

# On GitHub's build machine only: stamp a version on style.css, site.js and horns.js links,
# so browsers fetch the new files after every save instead of showing an old saved copy.
version = (os.environ.get("GITHUB_SHA") or "")[:8]
if version:
    for fn in os.listdir(root):
        if fn.endswith(".html"):
            path = os.path.join(root, fn)
            html = open(path, encoding="utf-8").read()
            for asset in ("style.css", "theme.css", "site.js", "horns.js", "players.js"):
                html = html.replace(f'"{asset}"', f'"{asset}?v={version}"')
            open(path, "w", encoding="utf-8").write(html)
    print(f"Stamped version {version} on page assets")
for p in problems:
    print("SKIPPED:", p)
