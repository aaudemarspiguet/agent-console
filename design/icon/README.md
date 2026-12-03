# Pipdeck app icon

`pipdeck-icon.svg` is the app icon: the blue clay pip in front, with the orange and pink pips smaller behind it, on an off-white ground. `apps/mobile/assets/icon.png` is this SVG rendered at 1024 × 1024 with no alpha channel; `favicon.png` is the same at 48 × 48.

To make it again after the bots change:

1. Strip the blink and sleep layers from each bot SVG, because SVG renderers that ignore CSS draw the eyelids closed:
   `mkdir -p clean && for f in ../system/artifact/upload/Bots/*.svg; do python3 strip-bot.py "$f" clean/$(basename "$f"); done`
2. `node make-icon.js` writes `pipdeck-icon.svg`.
3. Render it to PNG at 1024 (resvg-js was used), drop the alpha channel, and save it as `apps/mobile/assets/icon.png`.

`concepts.html` holds the earlier deck-icon concepts.
