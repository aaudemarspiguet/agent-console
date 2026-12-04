# Key

A key: a soft cap in a well, with a fixed legend etched into it.

Each key does one action and keeps its legend, place and finish for ever. Provide only whether it is live (`legend-action`) or does nothing right now (`legend-unlit`), and whether it is pressed.

- Legends are `key-legend`, lower case, `key-pad` from the bottom and the optical side padding (13.45) from the side.
- Wide keys (Deny, Allow, Redirect, Send) carry a small stroke glyph in a legend-line-height square, `key-pad` from the corner. Single-cell keys carry the word only.
- `key-primary` (Allow) is the only coloured cap. Never tint another.
- A press moves the cap down 3 points in 30 ms and back in 90 ms, with no overshoot.
