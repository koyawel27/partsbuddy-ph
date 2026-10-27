# Meron brand exploration

Exploration only — nothing here is wired into the app. Open `index.html` in a browser.

- `index.html` — presentation (Inter loads from Google Fonts; falls back to system sans offline)
- `svg/` — standalone artwork per direction (strokes are live, not outlined; the "promise" lockups use live Inter text)
- `build.mjs`, `directions.mjs`, `lib.mjs`, `copy.mjs` — generator. Regenerate with `bun build.mjs`
- `vendor/` — Young Serif (OFL) + opentype.js, used only to outline the 03 wordmark

Delete the whole folder to remove it; it is untracked.
