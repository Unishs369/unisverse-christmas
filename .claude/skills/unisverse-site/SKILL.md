---
name: unisverse-site
description: How to change, extend, test and ship the Unisverse website (the Christmas wonderland gift site in this repo). Use for any change to this project — content, sections, games, seasons such as New Year or birthdays, styling, sharing, security, deployment — so every update keeps the same quality, safety and look.
---

# Working on Unisverse

Unisverse is a static gift website: plain HTML, CSS and JS modules, no build step, no backend.
Read `docs/README.md` first; it links to architecture, features, design, content, security and testing.

## Non-negotiables

1. **Static only.** No server, database, login, API, analytics or form submission. If a request seems
   to need one, explain the trade-off and ask before adding it.
2. **No third-party requests.** Never load scripts, fonts, styles or images from another site.
   Self-host them (see `tools/fetch_fonts.py`). The CSP in `index.html` and `_headers` must stay strict:
   if something new is blocked, host it locally instead of loosening the policy.
3. **Untrusted text is never HTML.** Address parameters, storage and visitor input go through
   validation against fixed lists (`Map` / `Object.hasOwn`, never plain-object lookups) and are shown
   with `textContent`. Only content from `js/data/content.js` and drawings from `effects/art.js` may use `innerHTML`.
4. **All words live in `js/data/content.js`.** Warm, original, positive, inclusive, true. No sad or commercial text.
5. **Every button really works.** No placeholders, no fake features.
6. **Music stays off by default**; sound effects stay mutable; no forced pop-ups.
7. **Commits use the no-reply identity** already set in this repo's git config. Never commit secrets.
8. **Branding** stays: "Unisverse ✨ A Little Universe of Happiness. Created with love by Unish Shrestha ❤️"
   unless the owner says otherwise.

## Look and feel

Follow `docs/design-system.md`: pastel pink, mint, lavender, cream with Christmas red and gold;
Dancing Script / Great Vibes / Nunito; rounded cards, soft shadows; illustrations drawn in SVG/CSS;
emoji only as content, never as UI icons; animate only `transform`/`opacity`; respect reduced motion.
Every change must work from 375 px phones to 2560 px monitors, in light and dark, with 44 px tap targets
and keyboard access.

## Where things go

- New section: markup in `index.html`, logic in `js/sections/<name>.js` with an `init<Name>()`
  started in `js/main.js` via `safely()`, styles in `css/sections.css`, words in `content.js`.
- New game: `js/games/<name>.js` returning `{ stop() }`, a tab and panel in `index.html`, wire it in
  `js/games/index.js`, styles in `css/games.css`. Show score, best score and replay.
- Sharing: always through `openShare()` in `js/core/share.js`. New gift parameters must be validated
  in `js/sections/received.js`.
- Seasons (New Year, spring, birthdays): plan in `docs/roadmap.md`; one module decides the mode from the
  visitor's local date; keep evergreen parts unchanged.

## Definition of done

1. `py tests/e2e_test.py` passes every check (add checks for anything new).
2. Screenshots in `tests/screenshots/` look right on phone, desktop and dark mode.
3. If the hero changed: `py tools/make_og_image.py`.
4. Docs updated: `docs/changelog.md` always; plus any page the change affects; new bug lessons go in
   `docs/lessons-learned.md`.
5. Commit with a clear message, push to `main`, confirm the GitHub Pages build
   (`gh api repos/Unishs369/unisverse-christmas/pages/builds/latest`) and smoke-test the live site.
6. Tell the owner what changed in plain words, and what was not verified.

## Known traps

See `docs/lessons-learned.md`. The big ones: `[hidden]` vs `display`; SVG in inline spans;
bulk find-and-replace touching the wrong line; Windows clipboard `\r\n` in tests; random content in
assertions; never add a custom domain the owner doesn't own; the repo must stay public for free Pages.
