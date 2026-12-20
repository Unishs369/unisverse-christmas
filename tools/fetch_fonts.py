"""Download the site's fonts (latin + latin-ext) into assets/fonts and rewrite css/fonts.css.

The site hosts its own fonts so visitors' browsers never contact a third party.
Only needed if you change or add a font family. Run from the project folder:
    py tools/fetch_fonts.py
Fonts: Dancing Script, Great Vibes, Nunito (all SIL Open Font License 1.1).
"""
import pathlib, re, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CSS_URL = ("https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700"
           "&family=Great+Vibes&family=Nunito:wght@400;600;700;800&display=swap")
WEIGHTS = {"Dancing Script": "600 700", "Great Vibes": "400", "Nunito": "400 800"}  # variable ranges
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA})).read()


css = get(CSS_URL).decode()
blocks = re.findall(r"/\* ([\w-]+) \*/\s*(@font-face \{.*?\})", css, re.S)
fonts_dir = ROOT / "assets" / "fonts"
fonts_dir.mkdir(parents=True, exist_ok=True)
seen, out = set(), ["/* Fonts hosted with the site (no third-party requests). All three families are\n"
                    "   licensed under the SIL Open Font License 1.1: https://openfontlicense.org */"]
for subset, block in blocks:
    if subset not in ("latin", "latin-ext"):
        continue
    family = re.search(r"font-family: '([^']+)'", block).group(1)
    if (family, subset) in seen:
        continue  # variable fonts: one file serves every weight
    seen.add((family, subset))
    url = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
    rng = re.search(r"unicode-range: ([^;]+);", block).group(1)
    name = f"{family.replace(' ', '')}-{subset}.woff2"
    data = get(url)
    assert data[:4] == b"wOF2", f"{family} is not a woff2 file"
    (fonts_dir / name).write_bytes(data)
    out.append(f"/* {family}, {subset} */\n@font-face {{ font-family: '{family}'; font-style: normal; "
               f"font-weight: {WEIGHTS[family]}; font-display: swap; src: url('../assets/fonts/{name}') "
               f"format('woff2'); unicode-range: {rng}; }}")
    print("saved", name, len(data), "bytes")
(ROOT / "css" / "fonts.css").write_text("\n".join(out) + "\n", encoding="utf-8")
print("wrote css/fonts.css")
