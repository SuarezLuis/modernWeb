# Context for agents

Personal site of Luis Suarez (spelled "Suarez", no accent, never "L. Suarez"), live at https://www.suarezluis.com. `README.md` lists the easter eggs and how to add a joke.

**This repository is public and every file in it is also served by the website.** Never add private information, secrets or unapproved employer details here.

## Stack and hosting

- Plain HTML, CSS and vanilla JS. No build step, no framework, self-hosted fonts.
- Cloudflare Pages, project `modernweb` (`modernweb-3cc.pages.dev`). Merging to `master` publishes within a minute or two.
- The domain sends no email: SPF, DKIM and DMARC records on Cloudflare reject everything. Change them before ever sending from it.
- Domain registered at Namecheap, DNS on Cloudflare. A Cloudflare redirect rule sends `suarezluis.com` to `www`.
- Moved off GitHub Pages on 2026-12-30 because its deploys stayed queued with no runner. `CNAME` and `.nojekyll` are leftovers from it.

## Layout

- `index.html` is the whole site: hero, AI systems, platform, results, independent projects, career, about.
- `assets/css/portfolio.css`, `assets/javascript/portfolio.js`, `assets/javascript/console.js` (console message on every HTML page).
- `about.html`, `work.html`: redirects for old URLs.
- `404.html`, `bait/`, `_redirects`, `_headers`, `humans.txt`, `robots.txt`: not-found page and jokes.

## Design and content

- Editorial look: ivory `#F5F1E8`, ink `#17242A`, burnt orange `#B84224`, slate `#55626a`; Newsreader and Instrument Sans.
- Content must be visible without JavaScript; respect `prefers-reduced-motion`; keep keyboard focus and 44px touch targets; no horizontal overflow from 320px up.
- Claims must be accurate. Never invent metrics, achievements or decision reasons.
- Contact is LinkedIn and GitHub only: no contact form, email link or résumé download.
- Diagrams and examples of employer work are conceptual with fictional data. Ask the owner before adding or widening anything about the employer.

## Working here

- Branch, open a PR, and merge only when the owner asks, since merging publishes.
- Preview with `python3 -m http.server 8798`. `_redirects`, `_headers` and the 404 page only work on the live site.
- After a merge, check the live page: a deploy takes a little while to reach every edge.

## Open items (2026-12-30)

- Waiting on hpcalc.org to move the owner's author account to a current email.
- GitHub Pages is still enabled on the repo and can be turned off; a support ticket about the stuck deploys is open.
