#!/usr/bin/env bash
# Renders the plate backgrounds for the phone boards (project/plate/*.png) once, from the 3D scene.
# The -lit plates have every number key lit at full level from under its glass cap; the boards fade a crop of
# each lit well in and out with the state rhythm, so the light comes from the scene, not a painted overlay.
# Needs the design-boards preview server (port 8092, repo root) and Chrome. Run from the repo root:
#   bash design/mockups/render-plates.sh
set -e
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
mkdir -p design/mockups/project/plate
for v in "narrow:layout=narrow" "wide:layout=wide" "layout:layout=wide&omit=always" "pair:layout=pair" "narrow-lit:layout=narrow&lit" "wide-lit:layout=wide&lit"; do
  n=${v%%:*}; q=${v#*:}
  out="$(cygpath -w "$PWD/design/mockups/project/plate/$n.png" 2>/dev/null || echo "$PWD/design/mockups/project/plate/$n.png")"
  "$CHROME" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars \
    --window-size=874,402 --force-device-scale-factor=2 --virtual-time-budget=15000 \
    --screenshot="$out" "http://127.0.0.1:8092/design/render/deck3d.html?plate&$q" 2>&1 | grep written
done
