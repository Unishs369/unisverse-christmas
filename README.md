# Unisverse ✨ A Little Universe of Happiness

A Christmas wonderland made as a gift for friends. Created with love by Unish Shrestha ❤️

**Live site:** https://unishs369.github.io/unisverse-christmas/

## What's inside

| Section | What visitors can do |
| --- | --- |
| Welcome to Christmas Wonderland | Snowfall, fairy lights, a glowing tree and the Enter Wonderland button |
| Welcome to Unisverse | The Unisverse introduction and quick links to every section |
| Positive thoughts | "Give Me a Little Happiness" shows 42 uplifting thoughts, with no repeats until all have been seen |
| Compliment machine | "Make Me Smile" prints a sweet compliment from the Smile-o-matic |
| The little flower garden | 8 swaying flowers with messages, a bouquet to collect them in, and sending flowers to friends |
| Wishes and surprise gifts | Greeting cards carousel, 6 gift boxes that open, and "Open Your Christmas Surprise" |
| Fun corner | Memory, Guess the Christmas Emoji, Catch the Falling Stars, Happiness Wheel and Christmas Quiz, with scores, best scores and replay |
| A little message for you | An animated envelope that opens to a letter |
| Final Christmas surprise | Night scene, final message, "Send Some Happiness" (native share, or copy link as a fallback) |

Also: a Christmas countdown, a "make a wish" star in the final scene, gift links (a friend who opens a shared flower or bouquet link sees that flower or bouquet), music toggle (a calm music-box "Silent Night" with warm pads, off by default), sound effects mute, back-to-top button, light and dark themes, keyboard support and reduced-motion support.
All sounds and music are generated in the browser with the Web Audio API, so there are no audio files.

## Security and privacy

This is a fully static site: there is no server code, database, login, admin area, API or form submission, so there is nothing to break into and nothing to rate-limit. The host (GitHub Pages or Netlify) serves the files over HTTPS and absorbs traffic.

- **No secrets.** No `.env` files, keys or tokens exist in the project or its git history.
- **No third-party requests.** Fonts are hosted with the site (`assets/fonts`, SIL Open Font License), and there is no analytics or tracking. Visitors' browsers only talk to the site itself.
- **Content Security Policy.** Only the site's own scripts, styles, fonts and images can load (`<meta>` tag in `index.html`, and `_headers` on Netlify, which also adds anti-framing, `nosniff`, HSTS, referrer and permissions policies).
- **Gift links are treated as untrusted input.** `?flower=`, `?bouquet=` and `?note=` are only accepted when they match a real flower and message; `?from=` is trimmed to 30 plain characters and only ever shown as text, never as HTML.
- **Nothing personal is collected.** Wishes are never saved or sent. Best scores, the bouquet and the optional name for gift links stay in the visitor's own browser (`localStorage`).
- **CORS** does not apply: the site makes no cross-site requests and offers no API.

## Documentation

Full documentation is in [`docs/`](docs/README.md): architecture, features, design system, content guide, sharing and gift links, music, security, testing, deployment, changelog, lessons learned and roadmap.

## Project structure

```
index.html               Page markup for every section
css/
  fonts.css              Self-hosted fonts
  base.css               Colour tokens, reset, buttons, navigation, toasts, reduced motion
  sections.css           Hero, welcome, thoughts, smile machine, garden, cards & gifts, letter, finale, footer, screen sizes
  games.css              The five mini-games
js/
  main.js                Entry point: starts each part independently
  config.js              Public site URL and share text
  core/
    util.js              Small helpers (random bag, storage, toast, hearts burst, confetti)
    audio.js             Sound effects and the music box
    share.js             Share panel and gift links (native share, chat apps, email, copy)
  effects/
    snow.js              Snowfall canvas
    art.js               Flower drawings, fairy lights, twinkling stars, tree bulbs
  data/
    content.js           Every message, thought, compliment, wish, quiz question and the letter
  sections/              One file per section (nav, hero, thoughts, smile, garden, gifts, letter, finale)
                         plus received.js, which shows a friend the flower or bouquet they were sent
  games/                 index.js (tabs), memory.js, choice.js (emoji + quiz engine), stars.js, wheel.js
assets/
  og-image.png           Link preview picture
  fonts/                 Font files
_headers                 Security headers for Netlify
tests/e2e_test.py        Automated browser test: py tests/e2e_test.py
tools/                   make_og_image.py (link preview), fetch_fonts.py (fonts), export_project.py (all code in one file)
docs/                    Documentation
CLAUDE.md, .claude/      Notes and project skill for Claude Code
```

To change any words on the site, edit `js/data/content.js`.

## Run it locally

The site uses JavaScript modules, so open it through a small local server rather than double-clicking the file:

```
py -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy

No build step, no backend, no sign-up. Any static host works.

- **GitHub Pages** (already set up): every push to `main` updates the live site.
- **Netlify**: drag this folder onto https://app.netlify.com/drop, or connect the repository with no build command and publish directory `.`.
- **Vercel**: import the repository, choose "Other" as the framework, no build command, output directory `.`.

If you move to another address (for example a custom domain), update:
- `SITE_URL` in `js/config.js` (used when the site is shown inside another page's frame)
- the `og:url`, `og:image` and `canonical` addresses in `index.html` (used for link previews in chat apps)

`assets/og-image.png` is the 1200×630 preview picture shown when the link is shared.
