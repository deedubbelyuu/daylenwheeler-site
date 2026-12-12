# daylenwheeler.com — portfolio site

Daylen Wheeler's portfolio site. Its job: get him hired for remote growth/design work (first target: Legion Health's part-time Growth Designer contract role). Read PRODUCT.md first. It is the source of truth for audience, positioning and evidence.

## Stack and deploy

- Static HTML/CSS/JS in `public/`. No server code runs in production.
- Hosted on Cloudflare as a Worker (`daylenwheeler-site`) that serves only static assets. The config is `wrangler.jsonc` in the repo root:
  - It serves `./public`.
  - Missing pages get `public/404.html`.
  - URLs are clean: `public/dozu.html` serves at `/dozu`.
- Cloudflare's GitHub integration watches `main` on GitHub (deedubbelyuu/daylenwheeler-site). Every push builds and deploys in about 30 seconds.
- Test address: https://daylenwheeler-site.deedubbelyuu.workers.dev
- Domain: daylenwheeler.com.
  - Registered at Namecheap. The nameservers point to Cloudflare, and Cloudflare handles the DNS.
  - www.daylenwheeler.com redirects with a 301 to the root domain.
- Email: daylen@daylenwheeler.com forwards to Daylen's iCloud through Cloudflare Email Routing.
- Windows machine. Preview locally with `npx wrangler dev`, then open http://localhost:8787.
- Ask before every `git push`: it publishes to the live site.
- Railway is retired.
  - `package.json` and `daylenwheeler-site/server.js` are leftovers from the old Express setup on Railway. Cloudflare doesn't use them.
  - Don't move hosting back to Railway or add server code without asking.

## Design skills: who does what

Two design skills are installed. Don't let both pick the visual direction.

1. **Hallmark designs and builds.** Run its full flow for each new page: ask once, shape (the anatomy job is `hire`), deal a theme, Picks block, hero first, then the page, then the `sloplint --render` sweep. Show Daylen the three dealt theme pictures and your pick before building.
2. **Impeccable reviews.** PRODUCT.md (written with impeccable's init) holds product truth. After each Hallmark build, run `/impeccable critique` and `/impeccable audit` on the result as a second, independent check. Don't run impeccable's new-work/concept-seed flow; Hallmark owns direction.

Where the two disagree on a visual rule, follow Hallmark's Floor. Where either one conflicts with PRODUCT.md on facts, PRODUCT.md wins.

## Hard rules

- Never invent numbers, testimonials, client logos or results. No Dozu/rosary app metrics are cleared yet.
- The "30% traffic" TSSI figure is unconfirmed. Don't use it anywhere: not on the site, and not in the résumé PDF.
- Never put Daylen's phone number or home address on anything public, including the site and `public/daylen-wheeler-resume.pdf`. The repo is public too.
- HighQ Semi stays on the résumé PDF but off the site.
- Label ad concepts as spec/concept work until they've actually run.
- Daylen prefers complete files over diffs, and direct, honest feedback over encouragement.

## Status (Dec 11, 2026)

Done:
- The portfolio homepage (v5) is live at https://daylenwheeler.com. Its files are in `public/`: `index.html`, `css/portfolio.css`, `js/portfolio-*.js`, `fonts/`, `images/` and `daylen-wheeler-resume.pdf`.
- Hosting moved from Railway to Cloudflare. DNS, the www redirect and email routing are set up (see Stack and deploy).
- PRODUCT.md written.

Open:
- TSSI caption says the chip is live "on the real site". Confirm the redesign actually launched.
- Unbreakable LLC has no start date in Experience.
- Confirm the TSSI name: "Test System Strategies" or "Test Systems Strategies".

Hallmark's "ask once" is half answered:
- Audience: hiring managers for growth/design roles (Legion Health, micro1).
- Action: contact Daylen (plain email link in the nav and after the work).
- Material: still needed (see below).
- Tone: still needed. Daylen picks one extreme (editorial, technical, austere, brutalist, luxury, soft, utilitarian, playful), adds a 4–8 word vibe and an optional anchor color, or says "go ahead".

## Material sources

Raw files go in `material/` (gitignored). Copy optimized images into `public/images/` only when a page uses them.

| Project | App Store (screenshots are on the listing) | Marketing site Daylen built | Other |
|---|---|---|---|
| Dozu | https://apps.apple.com/app/dozu-personalized-hypnosis/id6788900933 | https://dozuapp.com | YouTube @dozuapp, X @dozuapp, blog at dozuapp.com/blog/ |
| Guided Prayer: The Rosary | https://apps.apple.com/us/app/guided-prayer-the-rosary/id6827837080 | https://guidedrosary.app | YouTube @GuidedRosary |

To gather it:
- Save the App Store screenshots for both apps into `material/dozu/appstore/` and `material/rosary/appstore/`. Daylen owns both apps, so his own listing images are fine to use.
- Capture both marketing sites (desktop and mobile, full page) with Hallmark's `scripts/capture.mjs` into `material/dozu/site/` and `material/rosary/site/`. These count as landing-page work for Legion's portfolio requirement.
- Still needed from Daylen: TSSI site URL or screenshots (his uncle has OK'd public use), and his 5–10 best 3D renders and AI images/videos.

## Next steps

1. Gather the material above.
2. Get the tone answer, then run Hallmark's deal and show the three themes.
3. Build in this order:
   a. A Dozu ad set (Meta/TikTok sizes, including one short MiniMax video ad), labeled as concepts. This covers Legion's paid-creative requirement, the biggest remaining gap. No new Dozu landing page: dozuapp.com already is one.
   b. Portfolio homepage with the Dozu case study first (app + dozuapp.com + ad set), then the rosary app (app + guidedrosary.app), then TSSI. (Done and live Dec 11, 2026, without the ad set. Add the ad set to the Dozu case study once it's made.)
   c. About, resume, and Apps (Unbreakable LLC).
4. Impeccable critique + audit pass on each page.
5. Apply to Legion Health (target within 7–10 days of Dec 8), then micro1.
