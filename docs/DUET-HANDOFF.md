# Pipdeck: handoff for Claude Duet

Written 2026-12-03. Read this first, then `CLAUDE.md`, `docs/HANDOFF.md` (full history and task list) and `product-brief.md` (the requirements; IDs such as K-7 refer to it).

## What Pipdeck is

A free iPhone app that turns the phone, lying landscape beside the keyboard, into a deck for coding agents (Claude Code first). One screen: a black island beside the camera that shows sessions, requests and results, and twenty physical-looking keys (Allow, Deny, Redirect, Send, six number keys for sessions, saved replies, an effort strip). A tray agent on the Windows PC links the phone to the agents through their hooks. The product name must never contain "Claude".

## Where things are

| What | Where |
|---|---|
| Phone app (Expo SDK 58, React Native, TypeScript) | `apps/mobile`; the island is `apps/mobile/src/island` |
| PC agent (Node, TypeScript) | `apps/agent` |
| Shared types | `packages/protocol` |
| Requirements (version 37) | `product-brief.md` |
| Design tokens: every size, colour, type style and motion | `design/system/tokens.json` |
| Board generator: the visual target for the app | `design/mockups/gen-boards.mjs` (writes `design/mockups/project/*.dc.html`) |
| Plates (the deck rendered from 3D) | `design/render/deck3d.html`, rendered by `design/mockups/render-plates.sh` into `design/mockups/project/plate/` |
| Design system builder | `design/system/gen-ds.mjs` (writes `design/system/artifact/project/`) |
| Design canvas (published, private to the owner) | https://claude.ai/artifact/13hkDcihBpCLtnBrE9AEk8 |
| Design system (published, private to the owner) | https://claude.ai/artifact/Df3usWgSJqmvf5i6boUwJR |

The two claude.ai links only open for the owner's account. The source files in `design/` hold everything they show.

## Commands

```
pnpm install
pnpm typecheck
pnpm --filter mobile go          # phone app in Expo Go
pnpm agent                       # PC agent
node design/mockups/gen-boards.mjs                                   # regenerate the boards
DS_CREATED_AT=2026-12-03T12:00:00Z node design/system/gen-ds.mjs    # rebuild the design system files
```

To view the boards, serve `design/mockups` (`.claude/launch.json` has a `mockups` config, port 8091) and open `project/<Board>.dc.html`.

## State now

Most of brief 37 is now in the app on main (2026-12-04): full-height results, the effort list, row text, Allo with mono, the session box with tool calls. Still missing: the Settings page (#13), layout mode (#14) and removing the hint lines (#12). The open/close widening below was replaced by the fixed screen with a drum roll (T20 in `docs/HANDOFF.md`). The full plan is in `docs/HANDOFF.md`, "Plan: tracked issues".

What changed in the design (all decided by the owner on 2026-12-03):

1. **Always full height.** No half-height card. A result (Allowed, Finished, Follow-up queued, Started on key 6, effort set or not) replaces the content in place, as a coloured line under the session's header with the box that was answered, then the list returns after about two seconds. Effort shows its five levels as a list (Effort1 to Effort3). (K-7, E-2)
2. **Opening a session is one movement** (`motion.open` in tokens): the screen widens over 0.52 s like a resized window, content keeping its place; in the same movement the other rows and the title fade out by halfway, the chosen row slides up to the title row, and its box slides up from under the bottom edge at its final size. Closing plays it backwards; the screen narrows only once the list is back. Boards: Open1 (halfway), Open2 (end). (K-7)
3. **Rows say what is happening:** running, the current step ("Editing nightly.ts"); thinking, "Thinking"; waiting, "Asking to <action>"; at rest, only "Idle", "Finished" or "Errored". The title shows in the session's header. (A-2)
4. **List spacing:** the list title is 17-point semibold and the corner marks 26 points (both back from a short try at 15 and 20); the marks sit 16 points from the top edge and under the centre of the screen's top-right corner (35 from the right edge); the page dots are centred and sit 6 points off the bottom edge, so the rows have room above them. (K-7)
5. **Settings is the list's last page:** Keys (opens layout mode) and PC (opens pairing). (K-5, C-1)
6. **Layout mode:** under the "Layout" title and an "Add a Key" heading, the island holds the keys not on the deck, drawn exactly as the real keys (the rendered cap, etched legend, glyph places). A key is dragged from the island into an empty well; a key dragged off the deck goes back. No Add buttons and no Add a Key sheet. Done closes it. (K-6)
7. **No hint lines.** Nothing tells the user how to use the screen or a key ("Tap to hide", "Let go of the key when you finish", "Back to the list in two seconds"). A line under a box only states a fact the screen does not otherwise show. (K-7)
8. **Type:** Allo everywhere, phone and PC. Monospace only for commands and what the agent wrote (its last message, a finished turn, tool calls). (K-7; `type.island.body` is mono 13/20)
9. **A session view's box holds everything the agent produced this turn:** the last reply, then under a hairline the turn's tool-call count and the call it is on. (A-14)
10. **Controls and corners are derived, never typed in:** a control is a text style plus half an M of vertical padding; side padding, height, icon size and corner are computed (README "Padding is optical"); nested corners follow the concentric rule (`design/system/README.md`).

## Suggested next task: bring the phone app up to brief 37

Work in `apps/mobile/src/island` (`Island.tsx`, `views.tsx`, `parts.tsx`, `store.ts`, `scenes.ts`) and `apps/mobile/src/Deck.tsx` / `Key.tsx` for layout mode. Read sizes from `design/system/tokens.json`, not from memory. In order:

1. Remove the half-height state from `Island.tsx`; show results in place at full height. (Done.)
2. Effort view as the five-level list. (Done.)
3. Row text per item 3 above; list spacing per item 4. (Done.)
4. The open/close movement. (Superseded: the screen is fixed and changes views with the drum roll, T20; docs in #24.)
5. Settings as the list's last page; pairing reached from it. (#13)
6. Layout mode drag and drop with the real key look; remove the Add a Key sheet. (#14)
7. Remove hint lines (#12); Allo everywhere with mono for agent output and tool calls inside the session box (done).

The full list of open work, in order, is the plan in `docs/HANDOFF.md` ("Plan: tracked issues"), one GitHub issue each.

Check each against the matching board in a browser before saying it matches (see T2 in `docs/HANDOFF.md`).

## Rules that bite (from CLAUDE.md and the owner)

- pnpm only. No Expo Router. No `ios/` or `android/` folders by hand. Check Expo and React Native APIs against live docs for the installed version.
- Each key does one action with a fixed legend; no app icons on keys; outside the island only lights change; no on-screen keyboard. Do not add features the brief does not list.
- Every size comes from a rule or a token; never hard-code one.
- When a requirement changes, update `product-brief.md` in the same piece of work.
- Never claim the app matches the design from a type check: view it, or say it was not viewed.
- Ask before writing the owner's real `~/.claude/settings.json`. Commit only when asked.
- In every report, say what was and was not verified.

## Not verified

- The published canvas and design system pages were not viewed (the browser used was not signed in to claude.ai); the boards and design-system previews were viewed locally.
- Session views keep their 22-point top padding and have not been checked against the new list-spacing rule.
- Spawn1's empty prompt box still shows "Hold Redirect and say what to do." as placeholder text; the owner has not ruled on it.
