# App icons

The Home Screen and install icons live at the repo root (`icon.svg`, `icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`). They are the thought-bubble icon from `bubble/` (the browser-tab `favicon.svg` too).

Saved versions:

- `bubble/` (what the root uses now): a blue thought bubble with a white check ("brain dump": out of your head, done), on the app's light tile (#ffffff to #f1f4fa), in the app's blues (#5aa0f8 to #3f78ee to #2a5fd6). The check sits on the cloud's centre of area.
- `light/`: the white icon with the blue card and check.
- `dark/`: the blue card and white check on iOS's dark tile (#1f1f1f to #0f0f0f), to sit with the other apps on a Dark Home Screen.
- `glass/`: the white card and check on a dark blue background (#1e3a8a to #0f1f52). On iOS's Clear and Tinted Home Screen styles, dark areas turn into glass and light ones into frosted white, so it matches the other glass icons; a white background turns into a solid white tile.

To switch, copy a folder's files over the ones at the root, then bump `?v=` in `index.html` and `manifest.webmanifest` and `VERSION` in `sw.js`. On iPhone, remove the app from the Home Screen and add it again to pick up a new icon.
