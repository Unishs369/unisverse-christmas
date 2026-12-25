# Changelog

## 25 December 2026: New Year 2027 mode
**Asked for:** update the site to be ready for New Year 2027, with particle/firework effects.

- **Season system** (`js/core/season.js`): automatically switches between Christmas (up to Dec 25) and
  New Year (Dec 26 – Jan 10) based on the visitor's local date. Sets `data-season` on `<html>`.
- **Fireworks effect** (`js/effects/fireworks.js`): full-screen canvas fireworks with rockets, explosions
  and drifting gold sparkle rain — replaces snow in New Year mode. Same pause-on-hidden and
  reduced-motion behaviour as snow.
- **New Year content** in `content.js`: 10 New Year thoughts (mixed with the evergreen set),
  8 New Year wishes, 5 New Year surprises, 5 greeting cards with gold and midnight variants,
  a New Year letter, New Year wish replies, and New Year share messages.
- **New Year CSS** (`css/newyear.css`): gold and midnight blue accent overrides, new greeting card
  variants (`.v-gold`, `.v-midnight`), layered on the base design system via `[data-season="newyear"]`.
- **Hero**: "Happy New Year 2027" welcome, countdown to midnight Dec 31, floating star/sparkle
  particles instead of hearts.
- **Finale**: "Happy New Year 2027!" message, "Make a New Year wish" jar, gold-themed wish replies.
- **Gifts section**: New Year greeting cards, New Year surprise messages.
- **Letter**: a New Year letter with reflections and wishes for 2027.
- **Share messages**: season-aware share text for site, flower and bouquet links.
- **Footer**: shows "2026–2027" in New Year mode.
- **Evergreen sections kept unchanged**: thoughts (with NY additions), smile machine, garden, games.
- **Tests**: season-aware assertions; all 82 checks pass on all 9 screen sizes.

## 20 December 2026: documentation
- Added `docs/` (this folder), `CLAUDE.md` and the project skill `.claude/skills/unisverse-site/SKILL.md`.
- Moved the browser test into `tests/e2e_test.py` (starts its own server, exits 1 on failure).
- Added `tools/make_og_image.py`, `tools/fetch_fonts.py` and `tools/export_project.py` (whole project in one file).

## 20 December 2026: version 2, gifts, calm music and security
**Asked for:** better share messages (the one-line copy broke in the address bar), calmer Christmas music,
replacing personal data, a useful bouquet, better flower sharing; then a full security pass; then
"anything that makes people happier".

- **Share panel**: optional sender name; phone share menu; WhatsApp, Telegram, Facebook, X, Email;
  separate Copy link and Copy message buttons.
- **Gift links**: flowers and bouquets open as a gift view for the friend; `?from=` ribbon.
- **Bouquet**: flower flies into the basket; "Send bouquet"; max 12; "Start over".
- **Music**: slow celesta "Silent Night" with warm pads, soft bass, starlight shimmer, reverb, 3 s fade-in.
- **New**: Christmas countdown in the hero; make-a-wish star in the final scene.
- **Security**: self-hosted fonts (no third-party requests), Content Security Policy, Netlify `_headers`,
  safer gift-link and storage checks (`Map` lookups), unused code removed.
- **Privacy**: commit history rewritten to the GitHub no-reply email; force-pushed.
- Tests grew from 62 to 82 checks.

## 20 December 2026: link preview
- `assets/og-image.png` and Open Graph / Twitter tags, so shared links show a picture and title.

## 20 December 2026: hosting and domain decisions
- Repo made public again so GitHub Pages stays free. Netlify imported by the owner.
- `unisverse.com` turned out to be owned by someone else: not connected. `unisverse.app` chosen for later,
  if bought. Free subdomain options documented.

## 20 December 2026: version 1
- Complete site: hero, Welcome to Unisverse, thoughts, compliment machine, garden, cards, gifts, surprise,
  5 games, letter, final scene, footer. Music and sound toggles, back to top, light and dark themes.
- Structured into `css/` (base, sections, games) and `js/` (`core`, `effects`, `data`, `sections`, `games`).
- Responsive from 375 px phones to 2560 px monitors, iPhone safe areas, short laptops.
- Published to GitHub (`Unishs369/unisverse-christmas`) with GitHub Pages.
- 62 automated checks at 9 screen sizes.
