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

Also: music toggle (a soft music-box "Silent Night", off by default), sound effects mute, back-to-top button, light and dark themes, keyboard support and reduced-motion support.
All sounds and music are generated in the browser with the Web Audio API, so there are no audio files.

## Project structure

```
index.html               Page markup for every section
css/
  base.css               Colour tokens, reset, buttons, navigation, toasts, reduced motion
  sections.css           Hero, welcome, thoughts, smile machine, garden, cards & gifts, letter, finale, footer, screen sizes
  games.css              The five mini-games
js/
  main.js                Entry point: starts each part independently
  config.js              Public site URL and share text
  core/
    util.js              Small helpers (random bag, storage, toast, hearts burst, confetti)
    audio.js             Sound effects and the music box
    share.js             Native share with copy-to-clipboard fallback
  effects/
    snow.js              Snowfall canvas
    art.js               Flower drawings, fairy lights, twinkling stars, tree bulbs
  data/
    content.js           Every message, thought, compliment, wish, quiz question and the letter
  sections/              One file per section (nav, hero, thoughts, smile, garden, gifts, letter, finale)
  games/                 index.js (tabs), memory.js, choice.js (emoji + quiz engine), stars.js, wheel.js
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
