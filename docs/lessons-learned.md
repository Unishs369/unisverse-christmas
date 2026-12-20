# Lessons learned

Every real bug we hit, what caused it, and the rule that keeps it from coming back.

| What went wrong | Why | Rule now |
| --- | --- | --- |
| A hidden copy box and the hidden "Next" buttons still showed | `display: grid/flex` on a class beats the `hidden` attribute | `[hidden] { display: none !important; }` in `base.css`. Always test hidden states |
| Bouquet flowers rendered tiny | An SVG with `max-width: 100%` inside an inline `<span>` shrinks to nothing | Give the wrapper `display: inline-block` and the SVG `max-width: none` |
| Fairy lights looked squashed on phones | SVG drawn at a fixed width with `preserveAspectRatio="none"` | Draw lights at the container's real width and redraw on resize |
| Nav highlighting could stop smooth scrolling | `scrollIntoView` on a nav link cancels the page's smooth scroll in Chrome | Scroll the nav row with `row.scrollTo()` instead |
| A burst of notes after returning to the tab | Background tabs throttle timers, so the scheduler fell behind | If behind, skip ahead instead of catching up |
| Share counter stuck at 0 | A find-and-replace also rewrote the helper's own body, so it called itself | Review every bulk edit; tests caught it |
| `?bouquet=toString` passed the flower check | Plain-object lookups also match built-in keys (`toString`, `__proto__`) | Use a `Map` or `Object.hasOwn` for lookups of untrusted keys |
| One-line "message + link" broke when pasted into the address bar | Text and link were copied together | Separate **Copy link** and **Copy message**; link on its own line |
| Test failed on Windows only | The clipboard turns `\n` into `\r\n` | Normalise line endings in tests |
| Test failed randomly | It expected the word "star" in a randomly chosen reply | For random content, check the text is one of the allowed values |
| Test output crashed | The Windows console can't print emoji | `PYTHONIOENCODING=utf-8` |
| Removing one test line broke the file | Python indentation | Rewrite whole blocks, then run them |
| Web Share and downloads fail in the claude.ai preview | The preview runs in a sandboxed frame | Always offer copy fallbacks; use `SITE_URL` inside frames |
| Private repo would take the site down | Free GitHub accounts only serve Pages from public repos | Keep the repo public, or host on Netlify |
| A custom domain nearly got connected without being owned | That would redirect the working address to a dead domain | Confirm ownership and DNS before adding any domain |
| Personal email was public in commits | Git used the personal email by default | Repo uses the GitHub no-reply email; history was rewritten |

## Habits that made the best version

- Test at every screen size and in dark mode, not just one desktop.
- Click every button in the test, including replay, close and "again".
- Look at screenshots, not just pass/fail; several layout bugs were only visible that way.
- Keep all words in one file, so content changes never touch code.
- Start each part separately (`safely()`), so one error never blanks the page.
