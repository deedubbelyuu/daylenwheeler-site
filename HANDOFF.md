# Handoff: portfolio redesign, Vantage direction (updated Dec 10, 2026)

Read this with CLAUDE.md and PRODUCT.md before touching the site. Nothing is committed or pushed yet.

## Dec 10 changes

- Daylen tried three fresh directions on a design canvas (Field Notes, Night Studio, Big Index) and turned them all down. Vantage stays the direction.
- Removed every empty slot except the email: the Grow section (4 ad slots), the 3D and AI section (4 slots) and the portrait. The TSSI 3D render moved into the TSSI section.
- Added **How I design** (`#approach`), before Write to me: three rules, each with a CSS figure that plays once on entering view (`public/js/approach.js`). Rule 1 is Daylen's (fewer steps). Rules 2 and 3 are Claude's wording and need his sign-off.
- Nav: added "How I design" (hidden under 40rem, like TSSI).
- Hallmark waivers 68 and 81 removed from the `page.css` stamp, since the empty frames are gone. Sloplint and the Impeccable critique have not been rerun.

## Decision

Daylen picked **Vantage** (Hallmark theme) as the direction. We keep working on `/vantage` only. The other drafts stay on disk until Daylen approves a cleanup plan.

Why it changed: the old page (Specimen theme, cream paper, Bodoni) put his dark screenshots on cream, cropped the hero phone and ran the rosary screenshots off the edge. Every new draft is dark so the screens sit natively, and every App Store image shows whole.

## The Vantage page

Preview: http://localhost:3000/vantage

| File | What it is |
|---|---|
| `public/vantage.html` | The page |
| `public/css/vantage/page.css` | Page styles. Lines 1 to 7 are the Hallmark stamp, critique and waivers (keep them first) |
| `public/css/vantage/tokens.css`, `base.css` | Written by Hallmark's scaffold. Don't hand-edit; re-scaffold if needed |
| `public/js/phone.js` | Hero: the wireframe iPhone (canvas) with the real video mapped onto its screen (CSS `matrix3d`) |
| `public/js/tabs.js` | TSSI converter step tabs (shared by all drafts) |
| `public/images/dozu-screen.mp4`, `dozu-screen.webp` | Hero footage and its poster frame |

Theme: Vantage, blue-black ground, Geologica (sharpened corners), steel ink, one lime signal. Shape: Narrative Workflow.

Sections in order:
1. Hero: "Designed, built and shipped by one person." Floating wireframe iPhone playing Dozu footage, with a Pause button (required: the loop runs over 5 seconds).
2. 1. Design: 3 Dozu + 3 Rosary App Store screenshots, whole.
3. 2. Build: table of the tech under each app.
4. 3. Launch: dozuapp.com and guidedrosary.app captures.
5. Inside a company: TSSI pattern converter, 4 tabbed steps, then the TSSI 3D render.
6. How I design: 01 Every step has to earn its place (steps fold to "1 screen"), 02 Design it, build it, ship it (line through Design, Build, Launch), 03 Design for the state people arrive in (jagged line settles into a wave).
7. Write to me: email (address to come), where, hours.
8. Footer letter close.

Deliberate departures from the Vantage theme, at Daylen's request: the hero is a wireframe (the theme says points only, no lines) and the video plays in full colour.

### How the hero works

- `phone.js` builds an iPhone in model units (71.5 x 147 x 7.8 mm proportions) as line loops, projects it each frame, and draws it on the canvas. Back-face lines hide while the front faces the camera.
- The `<video>` sits under the canvas. Each frame, the four projected screen corners become a homography, set as the video's `transform: matrix3d(...)`, so the footage turns with the phone.
- The Dynamic Island is filled on the canvas over the video.
- Motion: sways ±24°, bobs, tilts toward the pointer, a scan line passes every 7 s. Pauses off screen and when the tab is hidden. Reduced motion: still, video not played. No script: the video stands upright in the middle.

### Swapping the footage

Source: `material/dozu/video/dozu_preview.mp4` (App Store preview, 886x1920, 18.5 s). The app screen sits at x 62 to 821, y 321 to 1832. The Dozu logo end card starts at about 16 s. The current clip was made with:

```
ffmpeg -i material/dozu/video/dozu_preview.mp4 -t 15.6 -an -vf "crop=752:1500:66:326,scale=376:-2,fps=30" -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 28 -preset slow -movflags +faststart public/images/dozu-screen.mp4
ffmpeg -ss 1 -i material/dozu/video/dozu_preview.mp4 -frames:v 1 -vf "crop=752:1500:66:326,scale=376:-2" -q:v 80 public/images/dozu-screen.webp
```

For new footage: measure the screen area, crop to it, keep the width at 376 (the video element's `width` in the HTML must match), strip the audio. Update the caption in `vantage.html` so it says honestly where the footage came from.

## Adding new work later

The empty slots were removed. When the Dozu ad concepts or 3D/AI pieces exist, add them back as a real section with the files in place. Don't bring back empty frames. The old slot sizes were: Meta 1:1 and 4:5, TikTok and story 9:16, renders 4:5 and 1:1.

## Open issues

1. **Deploy is likely broken.** `server.js` is in `daylenwheeler-site/server.js` (tracked there), but `package.json` at the root runs `node server.js`, and the server serves `path.join(__dirname, "public")`, which doesn't exist under that folder. `npm run dev` fails. Check the live Railway site before any push. Probable fix: move `server.js` to the repo root. Ask Daylen first, since it changes the deploy.
2. **Email:** every draft shows "Address to come" (`data-fill="email"`). Daylen must supply the public address; don't use the account email.
3. **Reviews not run since Dec 10:** rerun `sloplint --render`, Hallmark's finish review and `/impeccable critique` plus `/impeccable audit` on the updated Vantage.
4. **Video loop seam:** the clip cuts from the player straight back to the Create screen. A short crossfade or a better loop point would fix it.
5. **A 404 on page load:** the browser asks for a file that isn't there, probably `/favicon.ico`. Add a favicon.
6. **Nav:** the pill has Work, TSSI and Email. There is no About page yet (CLAUDE.md step 3c).

## Other drafts on disk (not chosen)

| Page | Files |
|---|---|
| `/midnight` | `public/midnight.html`, `public/css/midnight/` |
| `/darkroom` | `public/darkroom.html`, `public/css/darkroom/` |
| `/dusk` | `public/dusk.html`, `public/css/dusk/`, `public/images/vallee-brouillard-1920.jpg` (library photo, CC BY 3.0, Thomas Bresson) |
| Older variants | `public/v-*.html`, `public/css/v-*.css`, `public/css/layout.css`, `site.css`, `scale.css`, `tokens.css`, `base.css`, `public/js/bg.js` |
| Old homepage | `public/index.html` (Specimen build) |

When Vantage is final, it should become `public/index.html`. Show Daylen a file-level plan (what moves, what gets deleted) and get approval before deleting anything.

## Tooling

- **Preview server** (until `server.js` is fixed): `node -e "const e=require('express');const a=e();a.use(e.static('public',{extensions:['html']}));a.listen(3000)"` from the repo root.
- **Lint:** there's no Chrome, so point at Edge:
  ```
  export CHROME_PATH="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
  node ~/.claude/skills/hallmark/scripts/sloplint.mjs public/vantage.html --genre modern-minimal --render --url http://localhost:3000/vantage
  ```
  Use `--url`. From `file://` the hero can't load its media, and the linter's screenshots catch the phone before the video loads, so check the hero in a real browser.
- **Hallmark log:** `.hallmark/log.json` has entries for all four drafts.
- **Image tools:** ImageMagick (`magick`) and ffmpeg are installed.

## Last lint

Dec 9 Vantage: 0 FAIL, 0 WARN, 2 WAIVED (68, 81). Not rerun after the Dec 10 changes.

## Next steps

1. Fix or confirm the `server.js` deploy problem (ask first).
2. Keep refining Vantage with Daylen.
3. Daylen to confirm or rewrite How I design rules 2 and 3. Add ad concepts and 3D/AI work as new sections once the files exist.
4. Run the Hallmark finish review and the Impeccable critique and audit.
5. Get the public email.
6. Promote Vantage to `index.html`, clean up the drafts (with approval), commit, and ask before `git push`.
7. Apply to Legion Health (target within 7 to 10 days of Dec 8), then micro1.
