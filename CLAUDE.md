# daylenwheeler.com — portfolio site

Daylen Wheeler's portfolio site. Its job: get him hired for remote growth/design work (first target: Legion Health's part-time Growth Designer contract role). Read PRODUCT.md first. It is the source of truth for audience, positioning and evidence.

## Stack and deploy

- Static HTML/CSS/JS in `public/`, served by Express (`server.js`). Clean URLs: `public/dozu.html` serves at `/dozu`.
- Hosted on Railway. Pushing to `main` on GitHub (deedubbelyuu/daylenwheeler-site) auto-deploys.
- Domain daylenwheeler.com (registered at Namecheap; DNS planned through Cloudflare, records set to "DNS only").
- Windows machine. Run locally with `npm install` then `npm run dev` (http://localhost:3000).
- Ask before every `git push`: it publishes to the live site.

## Design skills: who does what

Two design skills are installed. Don't let both pick the visual direction.

1. **Hallmark designs and builds.** Run its full flow for each new page: ask once, shape (the anatomy job is `hire`), deal a theme, Picks block, hero first, then the page, then the `sloplint --render` sweep. Show Daylen the three dealt theme pictures and your pick before building.
2. **Impeccable reviews.** PRODUCT.md (written with impeccable's init) holds product truth. After each Hallmark build, run `/impeccable critique` and `/impeccable audit` on the result as a second, independent check. Don't run impeccable's new-work/concept-seed flow; Hallmark owns direction.

Where the two disagree on a visual rule, follow Hallmark's Floor. Where either one conflicts with PRODUCT.md on facts, PRODUCT.md wins.

## Hard rules

- Never invent numbers, testimonials, client logos or results. No Dozu/rosary app metrics are cleared yet. The "30% traffic" TSSI figure is unconfirmed: don't use it.
- Label ad concepts as spec/concept work until they've actually run.
- Daylen prefers complete files over diffs, and direct, honest feedback over encouragement.

## Latest (Dec 9, 2026): read HANDOFF.md first

Daylen chose the **Vantage** redesign (`public/vantage.html`, served at `/vantage`). HANDOFF.md has its files, the empty slots, the open issues (including a likely broken `server.js` location) and the next steps. The status below is from Dec 8 and is partly out of date.

## Status (Dec 8, 2026)

Done:
- Starter site live on Railway: placeholder "coming soon" page in `public/index.html`. It will be replaced. Note: its uppercase tracked "Portfolio coming soon" label breaks Hallmark's Floor rule 9.
- Domain bought. Cloudflare DNS setup may still be in progress.
- PRODUCT.md written.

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
   b. Portfolio homepage with the Dozu case study first (app + dozuapp.com + ad set), then the rosary app (app + guidedrosary.app), then TSSI.
   c. About, resume, and Apps (Unbreakable LLC).
4. Impeccable critique + audit pass on each page.
5. Apply to Legion Health (target within 7–10 days of Dec 8), then micro1.
