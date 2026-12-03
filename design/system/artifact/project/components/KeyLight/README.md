# KeyLight

A number key's light: the session's bot colour, shown under the glass, its rhythm the session's state.

Provide the key's session (its `bot-body-*` colour) and state. The colour says which session; the rhythm says what it is doing, so no state depends on telling hues apart.

| State | Rhythm |
|---|---|
| Asleep | steady at 0.12 |
| Thinking | breathes 0.25 to 0.85 over 2.6 s |
| Running | shimmers 0.62 to 0.92 over 0.9 s |
| Waiting | blinks on and nearly off every 0.8 s |
| Finished | steady at 0.95 |
| Error | steady at 0.9 with a double flicker every 2.2 s |

The light is rendered under the cap (a lit frame faded in by opacity), never painted over it. Respect reduced motion: hold each state at its steady level.
