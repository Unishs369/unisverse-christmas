# Music and sound (`js/core/audio.js`)

Everything is synthesised live with the Web Audio API, so there are no audio files to download, license
or host. Browsers only allow sound after a visitor taps something, which is why nothing plays on load.

## Calm music

"Silent Night" (Franz Xaver Gruber, 1818, public domain), arranged to feel calm and Christmassy:

| Layer | What it is |
| --- | --- |
| Melody | Celesta-like music box: soft attack, long gentle ring |
| Pads | Warm chords per bar, two slightly detuned voices that swell in and fade out |
| Bass | One soft low note per bar |
| Shimmer | Now and then, a very quiet high note from the C major pentatonic, like starlight |
| Room | Soft low-pass filter and a 3.6 s reverb made from decaying noise |

- Tempo: one eighth note = 0.46 s (slow). One loop is 24 bars of song plus 2 quiet bars.
- Fades in over 3 s and out over 1.2 s. Off by default; the toggle is in the nav.
- If the tab sleeps, the scheduler skips ahead instead of playing a burst of late notes.

To change the tune, replace `MELODY` (midi note, length in eighths) and `CHORDS` (one per bar,
from `VOICING`). Use only public-domain melodies.

## Sound effects

`sfx(name)` with: `chime`, `sparkle`, `pop`, `flip`, `match`, `win`, `soft`, `tick`, `catch`.
All short, soft bell-like sounds. Muting is remembered (`unisverse:sfx`).
