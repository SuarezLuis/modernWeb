# modernWeb

Source for [www.suarezluis.com](https://www.suarezluis.com): plain HTML, CSS and JavaScript with no build step, deployed by Cloudflare Pages from `master`.

## Run locally

```sh
python3 -m http.server 8798
```

The joke routes, the 404 page and the custom header come from Cloudflare (`_redirects`, `_headers`), so they only work on the live site.

## Easter eggs (spoilers)

| What | How to find it |
|---|---|
| Console message | Open the browser's developer tools on any page |
| Source comment | View the home page source |
| RC plane flyby | On the home page, type ↑ ↑ ↓ ↓ ← → ← → B A |
| robots.txt trap | Read [`/robots.txt`](https://www.suarezluis.com/robots.txt), then visit [the one place it says not to](https://www.suarezluis.com/super-secret-do-not-enter/) |
| sudo | [`/sudo`](https://www.suarezluis.com/sudo) |
| Teapot | [`/coffee`](https://www.suarezluis.com/coffee) |
| Credits | [`/humans.txt`](https://www.suarezluis.com/humans.txt) |
| Secret header | Look for `X-Hacker` in any response |
| 404 page | [Any unknown address](https://www.suarezluis.com/nope) |

## Jokes for scanners

Paths that bots commonly probe answer with a joke. Nothing in them is real. Each is a small HTML page in `bait/` that looks like a text file, and the routes are in `_redirects`.

| Pretends to be | Paths |
|---|---|
| WordPress | `/wp-login.php`, `/wp-admin`, `/xmlrpc.php` |
| Secrets | `/.env`, `/.env.production`, `/.env.backup` |
| Source code | `/.git/config`, `/.git/HEAD` |
| Keys | `/.aws/credentials`, `/.ssh/id_rsa` |
| Database tools | `/phpmyadmin/`, `/adminer.php` |
| Leftover files | `/config.json`, `/backup.zip`, `/backup.sql`, `/database.sql` |
| Admin pages | `/admin`, `/administrator`, `/login` |

## The `bait/` folder

It holds one small HTML page per joke, named for what the probing bots take. Visitors never see the folder name: `_redirects` maps each public address to a page, so `/sudo` shows `bait/sudo.html`.

To add a joke:

1. Copy an existing page in `bait/`, such as `bait/sudo.html`, and change its title and text. Keep the `console.js` script tag.
2. Add a line to `_redirects`, for example `/secrets  /bait/secrets  200` (no `.html`).
3. Keep every value obviously fake, then list the new path above.
