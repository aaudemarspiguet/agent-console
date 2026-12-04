# Design mockups

The design boards for the phone deck and the PC agent's window. They are the visual target for `apps/mobile`.

## Files

- `project/canvas.json`: the canvas. It lists every board with its position and title.
- `project/Island*.dc.html`, `Effort*.dc.html`, `Reply*.dc.html`: phone boards. **Generated; do not edit by hand.**
- `project/plate/*.png`: the plate (slab, wells, caps, strip), rendered once from `design/render/deck3d.html?plate` at 2x, one per layout: `narrow` (at rest), `wide` (something to read), `layout` (layout mode, Always Allow taken off), `pair` (one big well for the camera view).
- `project/fonts/AlloVariable.woff2`: the Allo typeface (SIL Open Font License, `OFL.txt` beside it).
- `project/Desktop*.dc.html`: PC boards. Written by hand; edit them directly. Not yet in the new look.
- `gen-boards.mjs`: generates every phone board: the plate image with the island, legends, key lights, strip glow and clay bots drawn over it in HTML. Values come from `design/system/tokens.json`; bots from `design/brand/clay.js`.
- `render-plates.sh`: renders the plate images. Needs the `design-boards` preview server (port 8092) and Chrome.

## Regenerate the phone boards

```bash
bash design/mockups/render-plates.sh   # only when the 3D scene or the grid changes
node design/mockups/gen-boards.mjs
```

The last line must say `with leftovers: none`.

## Rules for the boards

- **The plate is an image; everything that changes is HTML.** Keys, wells and the strip are baked into `plate/*.png`; legends, lights, the island, press rings and layout-mode badges are drawn over them at the positions `tokens.json` gives. Change the 3D scene, then re-render the plates.
- **Key lights:** each number key glows in its session's bot colour; the rhythm (CSS animation `lt-<state>`) is the state (brief A-3).
- **Files are UTF-8; keep the output ASCII** (the generator reports any non-ASCII board).
- **Board size is 874 by 402 points,** the iPhone 17 in landscape as measured in T1 (`docs/HANDOFF.md`).

## Geometry in use

- Key grid: five columns by four rows, 10-point gaps, from 18 to 384 points high (the screen's margins), from 268 (narrow) or 348 (wide) to 812 points from the camera edge (brief K-11, version 36).
- Screen: fixed open (chosen 2026-11-14), never a closed pill. Full height 320 by 366, 18 points from top and bottom, corner 48, derived from the iPhone 17's reported 62-point display corner by the corner rule (62 - 14) (the concentric rule in design/system/README.md; the generator computes it, so never type a radius in). The canvas frames use the 62-point display corner. The app draws corners as Apple's continuous curve, the boards as circular arcs. It is always full height (brief 37): results and the effort view show in place, and opening a session widens it while the other rows fade, the chosen row rises to the top and its box rises from below (Open1 is the halfway frame, Open2 the end). The list's second page is Settings (IslandSettings). In layout mode the island holds the keys not on the deck under "Add a Key", dragged into an empty well (IslandLayout1). No hint lines; Allo everywhere, mono for commands and the agent's words, the turn's tool calls inside the session's box. It starts 14 points from the camera edge, so its black margin covers the cutout (37 by 125 at y 139). At rest it shows the session list.
- Camera dot: centred on the cutout's centre, x 32, y 201.
- Effort strip: 22 wide, centred 843 points from the camera edge, as tall as the Allow cap (K-9).

## Publish to the canvas

The canvas is the artifact at https://claude.ai/artifact/13hkDcihBpCLtnBrE9AEk8. Publish with the Artifact tool, passing:

- `url`: the address above.
- `root`: this folder (`design/mockups`).
- `file_path`: `project/canvas.json`.
- `files`: a map of each changed board to itself, for example `"project/Island1.dc.html": "project/Island1.dc.html"`.

If a publish is refused because a file was not read first, read that file from the artifact and publish again. The canvas type's own rule is that a session does not open the render unless the user asks, so say plainly in the reply whether the render was viewed.

## Comparing a board with the app

`make-compare.ps1` writes every phone board as a plain page to `compare/` (ignored by git) and a page that shows one board above the running app. See T2 in `docs/HANDOFF.md`.

## Checking a board without the canvas

The canvas needs a sign-in the built-in browser may not have. To check boards locally, copy each board's `<style>` block and the markup between `</helmet>` and `</x-dc>` into one plain HTML page and serve it from a local server. Agent icons will not load there; everything else renders.
