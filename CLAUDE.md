# Unisverse – notes for Claude Code

Static gift website ("Unisverse ✨ A Little Universe of Happiness"). Plain HTML/CSS/JS modules, no build step.

- **Start here:** `docs/README.md` (architecture, features, design, content, security, testing, deployment, roadmap).
- **Rules and workflow:** the project skill `.claude/skills/unisverse-site/SKILL.md`. Follow it for every change.
- **Words:** `js/data/content.js` only.
- **Test:** `py tests/e2e_test.py` (must pass before every push).
- **All code in one file:** `py tools/export_project.py` → `Unisverse-full-code.md` (also copied to the Desktop).
- **Preview locally:** `py -m http.server 8000`, then http://localhost:8000
- **Ship:** push to `main` → GitHub Pages and Netlify update automatically.
- **Record:** add every change to `docs/changelog.md`, every new bug lesson to `docs/lessons-learned.md`.
- **Pending:** owner decides on 25 December 2026 what comes after Christmas (`docs/roadmap.md`);
  Netlify address still to be added (`docs/deployment.md`).
