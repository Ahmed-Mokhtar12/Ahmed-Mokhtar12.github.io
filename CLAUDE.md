# Project: Ahmed Mokhtar portfolio

Personal portfolio site showing hotel operations experience and hospitality AI systems.
See `README.md` for files, local preview and deployment.

- Repo: https://github.com/Ahmed-Mokhtar12/Ahmed-Mokhtar12.github.io
- Live: https://ahmed-mokhtar12.github.io
- Static HTML/CSS/JS, no build step. GitHub Pages serves `main` / root.

## Design rules (decided by the owner)

- Calm version of the futuristic look (decided 2026-12-27: "less busy and less noisy", but keep the
  layout, sections, cards and 3D city; a fully stripped minimal version was shown and rejected).
- At most one or two things move by themselves per screen. No looping decoration, glow, glitch,
  scanlines, ticker, emojis or badge boxes. Icons are one line-icon set (`<symbol>`s in `index.html`).
- 3D depth: `scene.js` draws a night city around one hotel tower in plain WebGL2 (no library), with a
  camera stop per section (`STOPS`). `veil` keeps it dim behind text. The portrait, cards, Expertise ring
  and video phone are CSS 3D in `fx.css` + `fx.js`. The ring turns only when the visitor asks.
- All motion turns off under prefers-reduced-motion (still city, plain Expertise grid).
- Hero: name on the left, photo on the right, centres level, on every screen size including phones
  (owner's request, 2026-12-27). Never stack the photo above the name.
- One typeface: JetBrains Mono.
- One accent: gold (`#d9a463` dark, `#a3701f` light). No teal or blue.
- The blinking cursor beside the name uses the text colour, not the accent.
- Dark theme by default, with a light toggle.

## Content rules

- Title is "Hospitality Management & AI Developer". Never add "Specialist".
- The stack is described as Python and JSON, not n8n.
- Keep it concise (owner's request, 2026-12-27): one or two short sentences per card, no new sections without asking.
- Do not show DigitLab as the owner's company. Demo clips in `assets/video/` are trimmed so its logo and end card are not visible.
- Keep the "65 active systems" framing and the "Sera" product naming.

## Working rules

- Show changes on localhost and wait for approval before pushing. Pushing publishes the site.
- Leave the preview server running after checking it.

## Local-only files

`.claude/` (preview config `launch.json`, port 8000) and `docs/` are gitignored.
The spec in `docs/` describes the first design and is out of date.

## Known deploy issue

The Pages deploy step sometimes fails with "try again later" and re-runs can stay
"Queued". Push an empty commit instead. Old queued runs in the Actions tab are harmless.
