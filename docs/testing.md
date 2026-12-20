# Testing

## Run it

From the project folder:

```
py tests/e2e_test.py
```

It starts its own local server, runs headless Chromium, prints `PASS`/`FAIL` for each check and a
total, and exits with code 1 if anything failed. Screenshots go to `tests/screenshots/` (not in git).

First time only: `pip install playwright` and `py -m playwright install chromium`.
If the Windows console shows an encoding error, run `set PYTHONIOENCODING=utf-8` first.

## What it checks (82 checks)

**Full interaction run (1366 × 860):**
- Enter Wonderland scrolls; 11 thoughts are all different; the compliment ticket prints
- Flowers open; bouquet adds 2; share panel opens with the right gift link; the name goes into link and message;
  WhatsApp link is built; Copy link copies only the link; Copy message puts the link on its own line; gifts-sent counts
- A friend opening the flower and bouquet links sees them; "Send one back" works; hostile links are ignored
- Cards carousel moves both ways; all 6 gifts open and one re-wraps; surprise opens, changes and closes
- Memory: a mismatch flips back, a full solve wins, best score saved, replay resets
- Emoji game and quiz play to the end (quiz answered perfectly), replay works; wheel lands and shows a message
- Catch stars runs 30 s and ends; pauses when switching tabs
- Letter opens and closes; site share link and Copy link are clean
- Wish: empty wish refused, real wish becomes a star, reply shown
- Countdown text; fonts loaded from the site; **no request to any other website**
- Music and sound toggles; back-to-top; nav links; keyboard arrows on game tabs

**At every screen size** (390 phone, dark 1280, 768 tablet, 375 iPhone SE, 430 Pro Max, 1920, 2560, 1280 × 720):
- No sideways scrolling, before and after interacting
- **No console errors** (this also catches Content Security Policy violations)

## Before every push

1. Run the test and get all checks passing.
2. Look at a few screenshots (hero on phone and desktop, the part you changed).
3. If you added a feature, add checks for it in `tests/e2e_test.py`.

When content is random (thoughts, wish replies), test that the shown text is one of the allowed ones,
not that it contains a particular word (see [Lessons learned](lessons-learned.md)).
