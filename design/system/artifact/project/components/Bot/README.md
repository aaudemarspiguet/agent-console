# Bot

A bot: the clay character that stands for one session.

Provide the session's character (assigned when it starts: a body colour, a head, one hair or hat, parts) and its state. The character never changes for that session; the face shows the state. Draw every bot at `bot` (32) in rows, headers and cards.

- No two running bots share a body colour, or a hair or hat.
- Bots pop in over 280 ms with a 1.08 overshoot, and pop out over 200 ms to 0.6 and transparent before their row leaves.
- The six SVGs per character in Assets / Bots are the reference drawings.
