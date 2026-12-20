# Security and privacy

Unisverse is a **fully static site**. There is no server code, database, login, admin area, API,
or form that sends anything. That removes most attack surfaces completely.

## Audit (20 December 2026)

| Checked | Result |
| --- | --- |
| `.env` files, keys, tokens, passwords | None in the files or anywhere in the git history (pattern scan of every commit) |
| Admin pages, user roles, access control | None exist: every visitor sees the same public page |
| XSS | Every `innerHTML` uses only the site's own fixed content. Anything from the address or browser storage is validated and shown with `textContent` |
| Hostile gift links | `?flower=__proto__`, `?bouquet=toString.constructor`, `?from=<b>…` are ignored or shown as plain text (tested) |
| Rate limiting | Nothing to limit: no endpoints. The hosts' CDNs absorb traffic |
| CORS | Not applicable: the site makes no cross-site requests and offers no API |
| Third-party requests | None: fonts are self-hosted, no analytics, no trackers (tested) |
| Exposed files | Only public, harmless files (README, docs, `.gitignore`, `.nojekyll`) |
| Personal data in git | Commit emails rewritten to GitHub's private no-reply address |

## What protects the site

- **Content Security Policy** (in `index.html` and `_headers`): only the site's own scripts, styles,
  fonts and images can load; no plugins, frames or form submissions; `base-uri 'none'`.
  `'unsafe-inline'` is allowed for styles only, because the drawings use `style="…"` attributes.
  Scripts have no inline exception.
- **Netlify headers** (`_headers`): `frame-ancestors 'none'` and `X-Frame-Options: DENY` (no clickjacking),
  `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy`,
  `Permissions-Policy` (camera, microphone, location and others off), `Cross-Origin-Opener-Policy`.
  GitHub Pages cannot send custom headers, so there the `<meta>` policy does the work.
- **HTTPS** everywhere, enforced by both hosts.
- **Input rules**: gift links accept only known flower ids (checked with a `Map`, so object keys like
  `__proto__` never match); names are cleaned and capped at 30 characters; stored values are type-checked.
- **External links** in the share panel open with `rel="noopener"`.

## Privacy

- Wishes are never saved or sent anywhere.
- Best scores, the bouquet, counters and the optional sender name stay in the visitor's own browser.
- The site sets no cookies and shares nothing with anyone.

## Rules to keep it safe

1. Never add a script, font, image or stylesheet from another website. Host it in the project.
2. Never put text from the address bar, storage or a visitor into `innerHTML`. Use `textContent`.
3. Validate every new address parameter against a fixed list, as `received.js` does.
4. Never commit `.env` files, keys or tokens. The site needs none.
5. Keep commits on the no-reply email (`git config user.email` in this repo is already set).
6. If a new feature needs a server, discuss it first: it changes this whole page.
