"""Turn the Expo web export plus the recorded API replies into a self-contained page with relative paths.

Usage: python3 build.py <expo web dist> <rec.json> <out dir>
"""
import json, os, re, shutil, sys

dist, rec_path, out = sys.argv[1:4]
shutil.rmtree(out, ignore_errors=True)
os.makedirs(f"{out}/js"); os.makedirs(f"{out}/a")

js_dir = f"{dist}/_expo/static/js/web"
safe = lambda n: re.sub(r"[^A-Za-z0-9._-]", "_", n)

# Every asset gets a flat, safe name under a/.
asset_map = {}
for root, _, files in os.walk(f"{dist}/assets"):
    for f in files:
        src = os.path.join(root, f)
        url = "/" + os.path.relpath(src, dist).replace(os.sep, "/")
        name = safe(f)
        if name in asset_map.values():
            name = safe(os.path.basename(root)) + "_" + name
        asset_map[url] = name
        shutil.copy(src, f"{out}/a/{name}")

js_map = {f"/_expo/static/js/web/{f}": safe(f) for f in os.listdir(js_dir)}

def rewrite(text: str) -> str:
    for url, name in js_map.items():
        # Route chunks: the loader keeps an absolute URL as it is, so give it the page's own folder.
        text = text.replace(f'"{url}"', f'(window.__demoBase+"js/{name}")')
    for url, name in asset_map.items():
        text = text.replace(f'"{url}"', f'"a/{name}"')
    return text

for f, name in js_map.items():
    src = open(f"{js_dir}/{os.path.basename(f)}", encoding="utf-8").read()
    open(f"{out}/js/{name}", "w", encoding="utf-8").write(rewrite(src))

left = []
for name in os.listdir(f"{out}/js"):
    left += re.findall(r'"/(?:_expo|assets)/[^"]*"', open(f"{out}/js/{name}", encoding="utf-8").read())
if left:
    print("absolute paths left:", sorted(set(left))[:10])

# The recorded replies, with tokens replaced by demo values.
rec = json.load(open(rec_path))
tok = rec.get("POST /v1/auth/token")
if tok:
    t = json.loads(tok["body"]); t["access"] = "demo-access"; t["refresh"] = "demo-refresh"; t["expires_in"] = 86400
    tok["body"] = json.dumps(t)
for v in rec.values():
    v.pop("req", None)
json.dump(rec, open(f"{out}/data.json", "w"))

html = open(os.path.join(os.path.dirname(__file__), "page.html"), encoding="utf-8").read()
scripts = re.findall(r'<script src="(/_expo/static/js/web/[^"]+)" defer></script>', open(f"{dist}/index.html").read())
tags = "\n".join(f'<script src="js/{js_map[s]}" defer></script>' for s in scripts)
open(f"{out}/index.html", "w", encoding="utf-8").write(html.replace("<!--APP-SCRIPTS-->", tags))
n = sum(len(fs) for _, _, fs in os.walk(out))
size = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(out) for f in fs)
print(f"{n} files, {size // 1024} KB")
