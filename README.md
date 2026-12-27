# Ahmed Mokhtar — Portfolio

One-page portfolio for **Ahmed Mokhtar, Hospitality Management & AI Developer**.

**Live:** https://ahmed-mokhtar12.github.io

Plain HTML, CSS and JavaScript. No framework, no build step.

## Sections

Hero · Ticker · Stats · About · Expertise · Experience · Projects · Toolbox · Contact

The Projects section shows 10 systems; edit the `.project-card` blocks in `index.html`.

## Files

| File | Contains |
| --- | --- |
| `index.html` | All content and markup |
| `styles.css` | Design tokens, layout, dark and light themes, responsive rules |
| `script.js` | Theme toggle, mobile menu, scroll-spy, reveal, counter, hero boot typing |
| `scene.js` | 3D hotel city behind the page (plain WebGL2, no library); camera stop for each section in `STOPS` |
| `fx.css` | Futuristic layer: HUD photo frame, glow, ticker, and the 3D depth of portrait, cards and Expertise ring |
| `fx.js` | 3D portrait, Expertise ring, particle network (only without WebGL2), cursor spotlight, 3D tilt, glitch/decode text, rotating roles, scroll progress, timeline fill, Dubai clock |
| `assets/profile_photo.webp` | Compressed hero photo (17 KB), JPG kept as fallback |
| `assets/og-image.png` | 1200×630 link-preview image for LinkedIn/WhatsApp |
| `assets/profile_photo.jpg` | Hero photo |
| `assets/favicon.svg` | Browser tab icon |
| `CLAUDE.md` | Project context and rules for Claude Code |

## Run locally

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

GitHub Pages serves the root of the `main` branch. Every push to `main` publishes the site.

If the deploy step fails with "Deployment failed, try again later", push an empty
commit rather than using "Re-run jobs":

```
git commit --allow-empty -m "Retrigger Pages deployment"
git push
```

## Editing

- **Rotating roles under the name:** `data-roles` on `.hero__role` in `index.html`, separated by `|`.
- **Ticker numbers:** `.ticker__item` spans in `index.html` (the row is repeated twice for the loop).

- **Text:** edit `index.html`.
- **Accent colour:** `--accent`, `--accent-dim` and `--accent-10` at the top of
  `styles.css`, set once for dark and once for light.
- **Photo:** replace `assets/profile_photo.jpg`. Crop is controlled by `.avatar__photo`
  (`object-position: 15% center`).
