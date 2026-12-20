# Deployment

No build step. The host serves the project folder as it is. Every push to `main` updates the live sites.

## GitHub Pages (live now)

- Repo: `Unishs369/unisverse-christmas`, **must stay public** (free accounts can't serve Pages from private repos).
- Settings → Pages → Source: branch `main`, folder `/`. HTTPS enforced.
- Address: https://unishs369.github.io/unisverse-christmas/
- Check the latest build: `gh api repos/Unishs369/unisverse-christmas/pages/builds/latest`

## Netlify (imported)

- Add new site → Import an existing project → GitHub → `unisverse-christmas`.
- Build command: empty. Publish directory: `.`
- `_headers` is applied automatically (security headers, font caching).
- Rename the site under Site configuration → Change site name to get `name.netlify.app`.
  (`unisverse.netlify.app` is already in use behind a login, so pick another name unless that site is yours.)

## When the site address changes

Update all of these, then run the tests and push:

1. `js/config.js` → `SITE_URL`
2. `index.html` → `og:url`, `og:image` and `<link rel="canonical">`
3. `README.md` → "Live site"
4. `docs/project-overview.md` → "Where it lives"

## Custom domain (for later)

Only after you **own** the domain. Adding one you don't own makes the github.io address redirect to
a domain that doesn't point to you, which breaks the site.

- `unisverse.com` is owned by someone else (registered 2023, paid until 2028).
- `unisverse.app` and other endings looked free on 20 December 2026; confirm at a registrar.
- `.app` only works over HTTPS. The host issues the certificate automatically; until it is ready
  (often under an hour) the new address shows an error, so keep sharing the old link until then.

**GitHub Pages DNS records** (at the registrar):

| Type | Host | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | unishs369.github.io |

Then set the domain in the repo's Pages settings (this adds a `CNAME` file), wait for DNS, and turn on
**Enforce HTTPS**. Also verify the domain under GitHub account Settings → Pages so nobody else can claim it.
For Netlify, use Domain management → Add a domain and follow its DNS instructions instead.

## Free addresses checked (20 December 2026)

| Address | Status |
| --- | --- |
| unishs369.github.io/unisverse-christmas | Live |
| unisverse.netlify.app | In use, behind a login |
| unisverse.vercel.app | Looked free |
| unisverse.pages.dev | Looked free |
| unisverse.github.io | Taken (GitHub user "UniSVerse") |
