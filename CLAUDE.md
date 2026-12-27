# Project: Ahmed Mokhtar portfolio

Personal portfolio site showing hotel operations experience and hospitality AI systems.
See `README.md` for files, local preview and deployment.

- Repo: https://github.com/Ahmed-Mokhtar12/Ahmed-Mokhtar12.github.io
- Live: https://ahmed-mokhtar12.github.io
- Static HTML/CSS/JS, no build step. GitHub Pages serves `main` / root.

## Design rules (decided by the owner)

- Calm and minimal (decided 2026-12-27, replaces the HUD / terminal style: "too noisy and too busy"):
  no ticker, glitch, typing, scanlines, glow, badges, emojis or card boxes. Hairlines and empty space instead.
- Depth stays, quietly, in three places: the skyline (`scene.js`, WebGL2, visible only behind the hero
  and Contact), the portrait tilt and the video phone. Without WebGL2 the page has a plain background.
- All motion turns off under prefers-reduced-motion.
- One typeface: JetBrains Mono.
- One accent: gold (`#d9a463` dark, `#a3701f` light). No teal or blue.
- The blinking cursor beside the name uses the text colour, not the accent.
- Dark theme by default, with a light toggle.

## Content rules

- Title is "Hospitality Management & AI Developer". Never add "Specialist".
- The stack is described as Python and JSON, not n8n.
- Keep it concise (owner's request, 2026-12-27): one or two short sentences per item, no new sections without asking.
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
