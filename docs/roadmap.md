# Roadmap

Decision expected on **25 December 2026**. The site needs no changes before then: the countdown already
switches to Christmas Day and New Year wording by itself.

## Proposed next steps

1. **New Year mode (recommended first, live before 26 December)**
   - Switches automatically from 26 December to about 10 January.
   - Fireworks and gold sparkles instead of snow, "Happy New Year" welcome, countdown to midnight on 31 December.
   - A private wish jar for the new year.
   - New-year thoughts and wishes, a New Year final message, New Year surprises and quiz.

2. **Year-round seasons** (switch automatically by date)
   | When | Look |
   | --- | --- |
   | January–February | Cozy winter; friendship and kindness theme mid-February |
   | March–May | Spring: cherry blossoms, butterflies, full garden |
   | June–August | Summer: sunshine, fireflies at night |
   | September–November | Autumn: falling leaves, warm colours |
   | December | Christmas, as now |

3. **Birthday links**: `/?birthday=Name` turns the site into that person's birthday page
   (balloons, a cake to blow out, birthday wishes). Same safe link rules as gift links.

4. **Your own festivals**: a look and greetings for each festival, on its dates. Needs the list and dates.

## Still open

- Netlify site address, so the share link and previews can use it (see [Deployment](deployment.md)).
- A custom domain such as `unisverse.app`, only if bought.

## How seasonal modes should be built

Keep the evergreen parts (thoughts, smile, garden, games, letter, gift links) and swap only:
decorations, palette accents, a few words in `content.js`, the music, and the final message.
One `season.js` decides the mode from the visitor's local date; each season gets its words in
`content.js` and its look in its own CSS file. Test each mode by faking the date.
