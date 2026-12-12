---
target: vantage
total_score: 20
max_score: 32
na_heuristics: 7,10
p0_count: 1
p1_count: 3
target_identity: "file:C:\\Users\\DW\\Documents\\daylenwheeler-site\\public\\vantage.html"
target_fingerprint: "sha256:73ce2d46025ad6fc4e47fcf2d5cf6ec237db4ced55e1eb6517ee625adc3357d7"
target_path: "C:\\Users\\DW\\Documents\\daylenwheeler-site\\public\\vantage.html"
timestamp: 2026-12-10T01-55-25Z
slug: public-vantage-html
closed: true
---
Method: dual-agent (A: design review, B: detector + browser evidence; isolated subagents)

## Design Health Score
| # | Heuristic | Score | Key Issue |
|---|---|---|---|
| 1 | Visibility of System Status | 2 | No current-section state in nav; Email CTAs land on "Address to come" |
| 2 | Match System / Real World | 3 | "TSSI" unexplained in hero lead and nav |
| 3 | User Control and Freedom | 2 | Good pause/reduced motion, but "Pause ocean" unreachable by keyboard |
| 4 | Consistency and Standards | 3 | Two differently styled pause buttons; numbering stops after section 4 |
| 5 | Error Prevention | 2 | Primary CTA dead-ends |
| 6 | Recognition Rather Than Recall | 3 | Inactive TSSI tabs read as a static list |
| 7 | Flexibility and Efficiency | n/a | Linear one-page portfolio |
| 8 | Aesthetic and Minimalist Design | 2 | 9 empty frames ~25% of scroll; ocean needs halos behind text |
| 9 | Error Recovery | 3 | Graceful no-WebGL / no-script fallbacks |
| 10 | Help and Documentation | n/a | Portfolio, nothing to document |
| Total | | 20/32 | Acceptable |

## Design Specificity Verdict
Mixed: content authored (wireframe iPhone with real Dozu footage, Design>Build>Launch>Grow spine, Build table); frame is the common dark dev portfolio. Ocean is the most visible element below the fold and the least specific to Daylen.
Detector: CLI 0 findings on vantage.html (detector verified working on public/: hits only old drafts). sloplint 0 FAIL 0 WARN 2 WAIVED (68, empty slots). In-page detect.js (headless): 1 oversized-h1 at 1440 (judged acceptable, positioning headline). No overflow; no text below WCAG vs sampled grounds (min 5.68:1). 404: /favicon.ico. No user-visible overlay.

## Priority Issues
1. [P0] Contact is a dead end: "Email me"/nav Email go to "Address to come". Fix: blocked on public address; then mailto CTAs, address link at close, resume/LinkedIn. /impeccable clarify
2. [P1] Empty slots on the hiring path: Grow 100% empty, 3D/AI 80%, portrait empty. Fix: hide empty frames/sections from visitors until files land; no invented content. /impeccable distill
3. [P1] "Pause ocean" unreachable by keyboard (visibility:hidden while hero visible; tabbing back scrolls hero into view). WCAG 2.2.2. Fix: keep focusable, show on focus, later DOM position. /impeccable harden
4. [P1] Copy shows artifacts, not decisions: no goal>decision lines, no role/availability line, TSSI unexplained. Fix: one line per artifact from Daylen's reasoning; role line; "Test System Strategies (TSSI)". /impeccable clarify
5. [P2] Ocean competes with content; brightest water behind the close. Fix: dim toward close or tint .close; soften stage band edges. /impeccable quieter

## Persona Red Flags
Legion HM (30s): no role stated; Grow blank; no resume/LinkedIn; Email dead-ends; Dozu not framed as health-adjacent; Dozu story split across 4 sections.
Casey (mobile): fixed Pause ocean covers content; portrait slot a full screen before contact; App Store links 26px tall; WebGL+video battery cost.
Sam (a11y): Pause ocean unreachable; two "Pause" labels; lime dot in Build table is colour-only; tabs have correct ARIA.

## Minor Observations
favicon 404; "Your portrait, 4:5" second-person visible label; "Every screen in both apps" over six images; nav Work only targets section 1, mobile drops TSSI, Work crowds wordmark; hard black hero band under nav after reveal; mobile hero footage clipping possibly SwiftShader artefact; empty .impeccable/live/ folders left by live-server.

## Questions to Consider
Organize by project instead of discipline? What does the ocean say that the Dozu footage doesn't? Ship with no Grow section rather than four empty frames?
