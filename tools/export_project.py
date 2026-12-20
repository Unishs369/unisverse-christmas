"""Export the whole project into one readable Markdown file.

It lists every folder and file, then includes the full text of every code and docs file
(binary files such as fonts and images are listed with their size only).
Run from the project folder:
    py tools/export_project.py
Writes Unisverse-full-code.md in the project folder and a copy on the Desktop.
The export is ignored by git; run this again after any change to refresh it.
"""
import datetime, pathlib, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAME = "Unisverse-full-code.md"
SKIP_DIRS = {".git", "screenshots", "__pycache__", "node_modules"}
SKIP_FILES = {NAME}
TEXT = {".html", ".css", ".js", ".py", ".md", ".json", ".txt", ".gitignore", ".nojekyll", ""}
LANG = {".html": "html", ".css": "css", ".js": "js", ".py": "python", ".md": "markdown", ".json": "json"}
# Reading order: page first, then styles, scripts, docs, tests, tools
ORDER = ["index.html", "css/", "js/main.js", "js/config.js", "js/core/", "js/effects/", "js/data/",
         "js/sections/", "js/games/", "README.md", "CLAUDE.md", ".claude/", "docs/", "tests/", "tools/", "_headers"]


def files():
    out = []
    for p in sorted(ROOT.rglob("*")):
        rel = p.relative_to(ROOT)
        if p.is_dir() or any(part in SKIP_DIRS for part in rel.parts) or p.name in SKIP_FILES:
            continue
        if p.suffix == ".code-workspace":
            continue
        out.append(rel)
    def rank(rel):
        s = rel.as_posix()
        for i, key in enumerate(ORDER):
            if s == key or (key.endswith("/") and s.startswith(key)):
                return (i, s)
        return (len(ORDER), s)
    return sorted(out, key=rank)


def is_text(rel):
    return rel.suffix in TEXT or rel.name in {"_headers", ".gitignore", ".nojekyll"}


def tree(paths):
    lines, seen = [], set()
    for rel in sorted(paths, key=lambda r: r.as_posix()):
        for depth in range(len(rel.parts) - 1):
            d = rel.parts[: depth + 1]
            if d not in seen:
                seen.add(d)
                lines.append("    " * depth + d[-1] + "/")
        lines.append("    " * (len(rel.parts) - 1) + rel.name)
    return "\n".join(lines)


def fence(text):
    # use a fence longer than any backtick run inside the file
    n = 3
    while "`" * n in text:
        n += 1
    return "`" * n


paths = files()
text_files = [p for p in paths if is_text(p)]
binary_files = [p for p in paths if not is_text(p)]
now = datetime.datetime.now().strftime("%d %B %Y, %H:%M")
parts = [
    "# Unisverse: full project export",
    f"Generated {now} by `tools/export_project.py`. {len(text_files)} text files in full, "
    f"{len(binary_files)} binary files listed.",
    "Regenerate after changes: `py tools/export_project.py`",
    "## Contents",
    "\n".join(f"- [{p.as_posix()}](#{p.as_posix().lower().replace('/', '').replace('.', '')})"
              for p in text_files),
    "## Folder tree",
    "```\n" + tree(paths) + "\n```",
    "## Binary files (not shown)",
    "\n".join(f"- `{p.as_posix()}` ({(ROOT / p).stat().st_size:,} bytes)" for p in binary_files),
]
for p in text_files:
    body = (ROOT / p).read_text(encoding="utf-8", errors="replace").rstrip("\n")
    lines = body.count("\n") + 1 if body else 0
    f = fence(body)
    parts.append(f"## {p.as_posix()}\n\n{lines} lines\n\n{f}{LANG.get(p.suffix, '')}\n{body}\n{f}")

out = ROOT / NAME
out.write_text("\n\n".join(parts) + "\n", encoding="utf-8")
print(f"Wrote {out} ({out.stat().st_size:,} bytes, {len(text_files)} files)")
desktop = pathlib.Path.home() / "Desktop"
if desktop.is_dir():
    shutil.copyfile(out, desktop / NAME)
    print(f"Copied to {desktop / NAME}")
