# App icons

The Home Screen and install icons live at the repo root (`icon.svg`, `icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`). They are the glass-friendly icon from `glass/`.

Saved versions:

- `light/`: the white icon with the blue card and check.
- `glass/` (what the root uses now): the white card and check on a dark blue background (#1e3a8a to #0f1f52). On iOS's Clear and Tinted Home Screen styles, dark areas turn into glass and light ones into frosted white, so it matches the other glass icons; a white background turns into a solid white tile.

To switch, copy a folder's files over the ones at the root, then bump `?v=` in `index.html` and `manifest.webmanifest` and `VERSION` in `sw.js`. On iPhone, remove the app from the Home Screen and add it again to pick up a new icon.
