# Architecture

Plain HTML, CSS and JavaScript modules. **No build step, no framework, no dependencies.**
What is in the folder is exactly what the browser gets, so any static host can serve it.

## Folder map

```
unisverse-christmas/
├── index.html                 All page markup: nav, 9 sections, footer, 3 dialogs
├── _headers                   Security + caching headers (Netlify only)
├── .nojekyll                  Tells GitHub Pages to serve files as they are
├── CLAUDE.md                  Short guide for Claude Code sessions
├── README.md                  Front page of the repo
│
├── css/
│   ├── fonts.css              @font-face rules for the self-hosted fonts
│   ├── base.css               Design tokens, reset, buttons, navigation, toasts, floating bits, reduced motion
│   ├── sections.css           Hero → footer, share panel, gift view, countdown, wishes, screen sizes
│   ├── games.css              The five mini-games
│   └── newyear.css            New Year 2027 accent overrides (gold/midnight, card variants)
│
├── js/
│   ├── main.js                Entry point: starts every part on its own (one failure can't stop the rest)
│   ├── config.js              SITE_URL (used only inside frames) and SHARE_TEXT
│   ├── core/
│   │   ├── util.js            $, $$, shuffle, bag (no-repeat random), store (localStorage), toast, burst, confetti
│   │   ├── audio.js           Sound effects + calm music (Web Audio API, no files)
│   │   ├── share.js           Share panel, gift-link building, baseUrl(), cleanName()
│   │   └── season.js          Decides the season (christmas or newyear) from the visitor's local date
│   ├── effects/
│   │   ├── snow.js            Full-screen snowfall canvas (Christmas mode)
│   │   ├── fireworks.js       Full-screen fireworks + gold sparkle canvas (New Year mode)
│   │   └── art.js             Flower drawings (SVG), fairy lights, twinkling stars, tree bulbs
│   ├── data/
│   │   └── content.js         Every word: thoughts, compliments, flowers, gifts, wishes, quiz, letter, share texts + New Year variants
│   ├── sections/              One file per section
│   │   ├── nav.js             Active link, music/sound toggles, back-to-top
│   │   ├── hero.js            Enter Wonderland, floating hearts, Christmas countdown
│   │   ├── thoughts.js        Positive thoughts
│   │   ├── smile.js           Smile-o-matic compliment machine
│   │   ├── garden.js          Flower garden, bouquet, sending flowers
│   │   ├── gifts.js           Greeting cards, gift boxes, the big surprise
│   │   ├── letter.js          Envelope and letter
│   │   ├── finale.js          Final scene, share, copy link, make a wish
│   │   └── received.js        What a friend sees when they open a gift link
│   └── games/
│       ├── index.js           Tabs (keyboard arrows, Home, End) and game setup
│       ├── memory.js          Christmas memory
│       ├── choice.js          Shared engine for Emoji guess and the Quiz
│       ├── stars.js           Catch the falling stars (canvas)
│       └── wheel.js           Happiness wheel (SVG)
│
├── assets/
│   ├── og-image.png           1200×630 link preview picture
│   └── fonts/                 6 woff2 files (Dancing Script, Great Vibes, Nunito; latin + latin-ext)
│
├── tests/
│   └── e2e_test.py            Automated browser test (see testing.md)
├── tools/
│   ├── make_og_image.py       Rebuilds assets/og-image.png from the hero
│   ├── fetch_fonts.py         Re-downloads fonts and rewrites css/fonts.css
│   └── export_project.py      Writes Unisverse-full-code.md: every file in one readable document
└── docs/                      This documentation
```

## How the page starts

1. `index.html` loads the four stylesheets and one module script, `js/main.js`.
2. `main.js` imports every part and calls each `init…()` inside `safely()`, a try/catch that logs
   `[Unisverse] <part> failed` instead of letting one error blank the whole page.
3. Order: snow → artwork (lights, stars, tree bulbs) → nav → hero → thoughts → smile → garden → gifts
   → games → letter → finale → share panel → received gift.
4. `received.js` runs last: if the address has gift details, it opens the gift view.

## How the parts connect

- **Words** live only in `js/data/content.js`. Sections import what they need.
- **Sound** goes through `sfx(name)` in `core/audio.js`, which respects the mute toggle.
- **Sharing** goes through `openShare({ title, heading, preview, gift, onShared })` in `core/share.js`.
  Garden and finale both use it, so all sharing behaves the same.
- **Saved data** goes through `store.get/set` in `core/util.js` (keys are prefixed `unisverse:`, and
  every call survives a browser that blocks storage).
- **Flower drawings** come from `flowerSVG(id)` in `effects/art.js`, used by the garden, the bouquet,
  the share preview and the gift view.

## Browser storage keys

All in the visitor's own browser only (`localStorage`, prefix `unisverse:`):

| Key | Holds |
| --- | --- |
| `sfx` | Sound effects on or off |
| `smiles` | How many compliments were printed |
| `bouquet` | Flower ids in the bouquet (max 12) |
| `sent` | How many gifts were shared |
| `fromName` | Optional sender name for gift links |
| `memoryBest`, `emojiBest`, `quizBest`, `starsBest` | Best scores |

Every stored value is checked when read (right type, real flower ids, non-negative numbers).
