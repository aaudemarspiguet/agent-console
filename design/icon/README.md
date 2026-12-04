# Pipdeck app icon

`pipdeck-icon.svg` is the app icon: the whole icon is the Allow key, in pink, with its check mark top right and the word "allow" bottom right, where the real Allow key has them (the owner's pick, 2026-12-03). `apps/mobile/assets/icon.png` is this SVG rendered at 1024 × 1024 with no alpha channel; `favicon.png` is the same at 48 × 48.

To make it again:

1. `node make-icon.js` writes `pipdeck-icon.svg`.
2. Make a static Allo SemiBold for the renderer, which cannot read woff2 or variable fonts: with fontTools, instance `allo-font/fonts/webfonts/AlloVariable.woff2` at `wght` 600, `opsz` 32, `ROND` 0 and save it as a TTF.
3. Render the SVG at 1024 with that font (resvg-js was used), drop the alpha channel, and save it as `apps/mobile/assets/icon.png`.

The clay-pip version that came before it (L2) is in this folder's git history. `concepts.html` holds the earlier deck-icon concepts.
