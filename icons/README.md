# App icons

The Home Screen and install icons live at the repo root (`icon.svg`, `icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`). They are dark blue (#1e3a8a to #0f1f52) with a white card: on iOS's Clear and Tinted Home Screen styles, dark and coloured areas turn into glass and light ones into frosted white, so the icon matches the other glass icons.

`light/` keeps the earlier white icon. To switch back, copy its files over the ones at the root, then bump `?v=` in `index.html` and `manifest.webmanifest` and `VERSION` in `sw.js`. On iPhone, remove the app from the Home Screen and add it again to pick up a new icon.
