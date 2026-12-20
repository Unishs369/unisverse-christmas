# Sharing and gift links

## The share panel (`js/core/share.js`)

Opened by **Send Some Happiness**, **Send this flower** and **Send bouquet**:

1. A preview of what the friend will see (flower or bouquet).
2. **Your name** (optional, max 30 characters, remembered on this device). Signs the message
   "With love, Name" and adds `&from=Name` to the link.
3. The message, shown exactly as it will be sent.
4. **Share…** (only on devices with a share menu, mostly phones), then WhatsApp, Telegram, Facebook, X, Email.
5. **Copy link** copies only the link, so it can be pasted into a browser's address bar.
6. **Copy message and link** copies the message, a blank line, then the link on its own line.

If the browser blocks copying, the link field is selected so it can be copied by hand.

## Gift link format

| Link | What the friend sees |
| --- | --- |
| `/?from=Sita` | The normal site, with a ribbon "A little gift from Sita ♥" |
| `/?flower=lavender&note=1&from=Sita` | A dialog with the lavender drawing and its 2nd message, "Sita sent you" |
| `/?bouquet=rose.tulip.daisy&from=Sita` | A dialog with that bouquet in a basket |

- `flower` must be one of: `rose tulip daisy sunflower cherry lavender poinsettia forget`.
- `note` is 0 or 1 (which message); anything else is clamped.
- `bouquet` is flower ids joined with `.`, max 12, unknown ids dropped.
- `from` is cleaned (control characters and `< >` removed, spaces squashed, 30 characters max) and only
  shown as text.

Links are built from the address the page is open at, without existing gift details (`baseUrl()`).
Inside a frame (such as a preview), where the browser's own address is not the real one, `SITE_URL` from
`js/config.js` is used instead.

## Link previews in chat apps

`index.html` has Open Graph tags (`og:title`, `og:description`, `og:image`, `og:url`) and a Twitter
card. The picture is `assets/og-image.png` (1200×630). Rebuild it with `py tools/make_og_image.py`
after changing the hero. **If the site address changes, update `og:url`, `og:image` and `canonical`.**

## Why it works this way

Version 1 copied "message + link" as one line, which broke when pasted into an address bar, and the
flower share was only text. Version 2 separates link and message, adds real share targets, and turns
flowers into gifts the friend can actually see.
