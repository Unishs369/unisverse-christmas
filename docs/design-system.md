# Design system

The feeling: a cozy, dreamy Christmas wonderland. Soft pastels with Christmas red, never childish,
never crowded, never a business website.

## Colours (`css/base.css`, `:root`)

Each token has a light value and a dark (night) value, picked automatically with `light-dark()`.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--bg` | `#fffafc` snow white | `#1a1322` | Page ground |
| `--ink` | `#3a2741` plum ink | `#f8edf4` | Text |
| `--muted` | `#6b5670` | `#cdb9d2` | Secondary text |
| `--card` | `#ffffff` | `#271d33` | Cards and panels |
| `--pink` | `#fde4ec` | `#33202e` | Thoughts and letter bands |
| `--lav` | `#ece6fb` | `#231d3b` | Smile and games bands |
| `--mint` | `#dcf3e7` | `#152d27` | Garden band |
| `--cream` | `#fff6e9` | `#2a1f24` | Gifts band |
| `--red` | `#cf2f4b` Christmas red | `#ff7a8f` | Buttons, accents, active states |
| `--green` | `#2f8a66` | `#86dcb7` | Meanings, success |
| `--gold` | `#f4c14f` | same | Stars, ribbons, highlights |

The final scene is always night: pine green `#0c231e` → `#1d4d40`, pink buttons `#ff7a95`.

## Typography

| Font | Role | Where |
| --- | --- | --- |
| **Dancing Script** 600–700 | Headings, letter salutation | `--hand` |
| **Great Vibes** | Wordmark, kickers, signatures, card titles | `--script` |
| **Nunito** 400–800 | Body text, buttons, labels | `--sans` |

All three are self-hosted (`assets/fonts`) with system fallbacks. Body text is 17 px (18–20 px on big
monitors), never below 13 px. Headings use `text-wrap: balance`.

## Components

- **Button** `.btn`: red pill with a 3D bottom edge; `.big`, `.ghost` (outlined), `.text` (link style),
  `.light` (on the night scene), `.glow` (pulsing). At least 44 px tall.
- **Round button** `.round`: carousel arrows.
- **Toggle** `.tgl`: music and sound in the nav, uses `aria-pressed`.
- **Card**: white or `--card`, 22 px corners, soft pink shadow `--shadow`.
- **Band** `.band`: full-width coloured section with side gutters that respect the iPhone safe area.
- **Dialog**: `.surprise`, `.sheet` (share panel) and `.received`, using the native `<dialog>`.
- **Toast** `#toast`: short message at the bottom, announced to screen readers.

## Illustrations

All drawn in code: SVG tree, bauble, flowers (`effects/art.js`), fairy lights, CSS gift boxes,
envelope and compliment machine, and a canvas sleigh. Shapes get one light direction, a darker shadow
side and a light edge. Emoji appear only as content (game cards, emoji puzzles, the final message),
never as interface icons.

## Screen sizes (breakpoints)

| Width | What changes |
| --- | --- |
| ≤ 380 px | Very small phones: smaller headings, gifts and buttons |
| ≤ 480–600 px | One column for notes, choices and wishes; taller game area |
| ≤ 760 px | Nav links move to their own swipeable row |
| ≤ 820 px | Hero, welcome, thoughts, smile, garden and finale become single column, centred |
| ≤ 860 px | Garden shows 4 flowers per row |
| ≤ 1060 px | Toggle labels hide (icons only) |
| ≥ 1600 px | Big monitors: wider content (1400 px), larger type and art |
| ≥ 2200 px | 1440p/4K: widest content (1680 px), largest type |
| short laptops (height ≤ 760 px) | Smaller tree so the whole hero fits |

## Motion

- Gentle and slow: swaying flowers, twinkling lights, floating hearts, bouncing lids.
- Only `transform` and `opacity` are animated (smooth on phones).
- Under "reduce motion", animations and snow switch off and the wheel stops quickly.
- Snow and the games pause when the tab is hidden.
