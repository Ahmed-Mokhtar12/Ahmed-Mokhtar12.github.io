# Ahmed Mokhtar — Portfolio

One-page portfolio for **Ahmed Mokhtar, Hospitality Management & AI Developer**.

**Live:** https://ahmed-mokhtar12.github.io

Plain HTML, CSS and JavaScript. No framework, no build step.

## Sections

Hero · About (with 4 key numbers) · Projects (with one line of tools) · Experience · Video · Contact

## Files

| File | Contains |
| --- | --- |
| `index.html` | All content and markup |
| `styles.css` | Design tokens, layout, dark and light themes, responsive rules |
| `script.js` | Theme toggle, mobile menu, scroll-spy, reveal, footer year |
| `scene.js` | 3D hotel skyline (plain WebGL2, no library), visible only behind the hero and Contact; see `STOPS` |
| `fx.js` | Pointer tilt for the portrait and the video phone, and the video controls |
| `assets/video/` | Demo clips (720×1080 MP4) and their poster images; a clip loads only when Play is pressed |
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

- **Projects and Experience:** edit the `.row` items in `index.html`.
- **Add a video:** copy a `.video-item` block in `#videos`, and put the MP4 (H.264, 2:3) and a WebP poster in `assets/video/`.
- **Text:** edit `index.html`.
- **Accent colour:** `--accent`, `--accent-dim` and `--accent-10` at the top of
  `styles.css`, set once for dark and once for light.
- **Photo:** replace `assets/profile_photo.jpg`. Crop is controlled by `.portrait__img`
  (`object-position: 15% center`).
