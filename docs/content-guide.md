# Content guide

Every message on the site lives in **`js/data/content.js`**. Change words there, save, push, and the
live site updates. No other file needs touching for text changes, except the fixed headings in `index.html`.

## What is in `content.js`

| Export | Count | Shown in |
| --- | --- | --- |
| `thoughts` | 42 (`{ t: text, c: theme }`) | Positive thoughts, Happiness wheel |
| `compliments` | 29 | Smile-o-matic, Happiness wheel |
| `flowers` | 8 (id, name, meaning, 2 messages each) | Garden, gift links |
| `giftMessages` | 12 | Gift boxes |
| `wishes` | 10 | Surprise dialog, Happiness wheel |
| `littleJoys` | 8 | Happiness wheel |
| `surprises` | 6 | Open Your Christmas Surprise |
| `greetingCards` | 5 (title, text, colour `red/mint/lav/pink/cream`) | Card carousel |
| `emojiPuzzles` | 16 (8 per game) | Emoji guess |
| `quiz` | 12 (8 per game; question, options, answer index, fact) | Christmas quiz |
| `letter` | 6 paragraphs | The letter |
| `wishReplies` | 5 | Make a wish |
| `shareTexts` | site, flower, bouquet | Share panel messages |
| `received` | titles and lines | Gift view |

## Writing rules

- Original, warm, positive and meaningful. No sad messages, no negativity, no commercial content.
- Welcoming to everyone, whatever their beliefs or background.
- Avoid repeating the same idea twice in one list.
- Keep thoughts and compliments to one or two short sentences, so they fit on a phone.
- Quiz facts must be true. Check each one before adding it.
- Words are inserted as plain text or from this file only. Never put HTML tags in messages.

## How to add things

- **A thought**: add `{ t: 'Your thought.', c: 'Hope' }` to `thoughts`. The counter updates itself.
- **A flower**: add an entry to `flowers` **and** a drawing with the same id in `HEADS` in
  `js/effects/art.js`. The garden grid expects 8; with more, check the layout on a phone.
- **A quiz question**: add `{ q, o: [4 options], a: indexOfCorrect, f: 'fun fact' }`. Options are shuffled.
- **An emoji puzzle**: add `{ e: '🎄🎁', a: 'Answer' }`. Answers must all be different.
- **A greeting card**: add `{ title, text, v: 'red' | 'mint' | 'lav' | 'pink' | 'cream' }`.

After any change run the tests (see [Testing](testing.md)).

## Branding lines (fixed, from the brief)

- Tagline: "Unisverse ✨ A Little Universe of Happiness. Created with love by Unish Shrestha ❤️"
- Welcome: "Welcome to Unisverse ✨ A little universe created with love, where happiness blooms, flowers speak,
  positive thoughts shine, and every little moment brings a smile."
- Final: "May your days be filled with beautiful moments, your heart with endless happiness, and your life
  with countless reasons to smile. Merry Christmas! ❤️🎄"
- Footer: "Made with ❤️ by Unish Shrestha (Unisverse). Spreading little moments of happiness, one smile at a time."
  and "A little world of happiness, created by Unish Shrestha".
