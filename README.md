# Pipdeck

An iPhone deck for coding agents, with a small agent on your Windows PC.

Put your phone beside your keyboard, camera side out, and it shows every agent session as its own pip: which one is working, which one is waiting, and the exact command it wants to run. Press **Allow**, **Deny** or **Always Allow** without switching windows, hold **Redirect** to answer by voice, or send a saved reply. Each session has a number key that glows in its pip's colour, with a rhythm for its state.

> In active development, not yet released. Requirements live in `product-brief.md`; open work is tracked as GitHub issues and planned in `docs/HANDOFF.md` ("Plan: tracked issues").

## How it works

```
 iPhone (Expo app)  <-- encrypted WebSocket, local Wi-Fi -->  PC agent (Node)  <-- hooks -->  Claude Code
```

- **Phone app** (`apps/mobile`): Expo SDK 58, React Native, TypeScript. One landscape screen drawn from a 3D render of the deck (`design/render/deck3d.html`): a grey anodised slab with soft keycaps and etched legends, the effort strip on its edge, and a fixed screen beside the camera that lists the sessions, shows requests, transcripts and results, and changes views with a drum roll.
- **PC agent** (`apps/agent`): Node and TypeScript. Pairs with the phone through a QR code, installs its own Claude Code hooks beside any you have, tracks sessions, and answers permission requests with what you pressed.
- **Protocol** (`packages/protocol`): the messages both sides share, and the encrypted channel (XChaCha20-Poly1305, keyed by the secret in the pairing QR code).
- **Design** (`design/`): the design tokens (`design/system/tokens.json`), the design system, the boards and the scripts that generate them.

No relay server and no account: the phone talks to your PC directly over your own network. Speech is transcribed on the phone.

## Status

| Part | State |
|---|---|
| Pairing, encrypted link, session list, answer keys, saved replies, follow-ups | Working with Claude Code |
| Voice replies (Redirect), on-device recognition | Working on the phone |
| 3D deck look, fixed screen with drum roll, clay pips | Built, on the preview channel |
| Live effort change, usage ring, layout mode, Settings page, New session | Planned (see issues) |
| Codex, Cursor, Antigravity | Later, each behind its own adapter |

## Builds

The app builds in the cloud: `.github/workflows/pipdeck-ios.yml` runs on Expo's servers for any push that touches the app, and sends an over-the-air update to the preview channel when the native code hasn't changed (otherwise it makes a new build). Nothing needs to run on a laptop.

## Commands

```
pnpm install
pnpm typecheck
pnpm agent                                  # PC agent
node design/mockups/gen-boards.mjs          # regenerate the boards
```

More in `docs/DUET-HANDOFF.md` and `docs/HANDOFF.md`.
