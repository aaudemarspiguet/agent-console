# Pipdeck

A free iPhone deck for coding agents, with a tray agent on the Windows PC.

## Read first

1. `docs/HANDOFF.md`: "State now", then "Plan: tracked issues" (the open GitHub issues in order). Start here.
2. `product-brief.md`: the requirements. IDs such as K-2 or E-5 refer to it.
3. `docs/DUET-HANDOFF.md`: a short summary of the brief 37 redesign.
4. `design/system/tokens.json` and `design/system/README.md`: every size, colour, type style, corner and motion. Read values from here, never from memory or a picture.
5. `docs/portrait.md`: the owner's portrait spec (issue #29).

## Layout

- `apps/mobile`: the phone app (Expo SDK 58, React Native, TypeScript).
- `apps/agent`: the PC side (Node, TypeScript): the phone link, the hooks, the session list. Saved replies live in `~/.deck/replies.json` until the tray window exists.
- The deck runs on the PC link; `SOURCE` in `apps/mobile/src/island/source.ts` switches it to the demo sessions for design work (or `?demo` on the web; `?fakevoice` gives Redirect a stand-in recogniser there).
- `packages/protocol`: types shared by both.
- `design/mockups`: the design boards and their generators. The visual target for the app, except where the app on main has moved past them (see the owner's rules below).
- `spike/console-typing`: test scripts for the effort wheel's route. They type into real sessions; read the README before running anything.

## Commands

- Install: `pnpm install`
- Type check everything: `pnpm typecheck`
- PC script: `pnpm agent`
- Pipdeck's hooks in `~/.claude/settings.json`: `pnpm agent --install-hooks` or `--remove-hooks`; add `--dry-run` to see the diff only. Ask the user before writing their real file.
- A stand-in phone for testing the agent: `pnpm --filter agent watch`
- Add an Expo library: `pnpm exec expo install <package>`, run inside `apps/mobile`

## Rules

- **Use pnpm,** never npm or yarn.
- **One codebase.** React Native with Expo for iPhone and, later, Android. Do not add iOS-only libraries where a cross-platform one exists, and do not create `ios/` or `android/` folders by hand.
- **No Expo Router.** The app is a single screen. Ignore the template's advice in `apps/mobile/AGENTS.md` where it conflicts with this file.
- **Check Expo and React Native APIs against live documentation** for the installed version before using them. Do not rely on memory.
- **Never claim the app matches the design from a type check.** Look at it (see T2 in the handoff) or say it was not viewed. Take device sizes from the phone or a live source, not from memory.
- **Design rules that are settled:** each key does one action and has a fixed legend; no app icons on keys; outside the island only lights change; no on-screen keyboard. Do not add features the brief does not list.
- **Keep the brief current.** When a requirement or decision changes, update `product-brief.md` in the same piece of work.
- **The product name must not contain "Claude".**
- **Say what was and was not verified** in every report.

## The owner's rules (Amogh, 2026-12-03; these override anything above)

**Before you change anything**
- **Confirm first.** Before any design or code edit, restate what you think the owner means, what happens now and what the change would look like, and wait for the owner's OK. The owner said: "clarify with me exactly what you thought i meant and what changes would look like before you edit".
- **Keep every component's style.** Change only what the issue asks; restyle nothing unless the owner asks.
- **Skip issues labelled `needs-owner`** until the owner acts on them.

**How work ships**
- **One branch and one draft PR per issue.** Commit and push to that branch freely; never push app changes straight to `main`.
- **Merge only on the owner's OK.**
- **Cloud only.** The owner doesn't run local servers or use the laptop for builds: "Need you to build and stuff im not gonna run anything via local servers or use my laptop." Type checks can run in your session; app builds run in GitHub Actions on Expo's servers.
- **Don't publish to the phone by accident.** `.github/workflows/pipdeck-ios.yml` has no branch filter: any push touching `apps/mobile/**`, `packages/protocol/**`, `design/system/tokens.json` or `pnpm-lock.yaml`, on any branch, sends an over-the-air update to the owner's phone. So end app commits with `[skip ci]`, push them on their own (the path filter looks at the whole push), and push any stills-script commit separately. Publish only after the owner's OK, by running the workflow (`workflow_dispatch`) on the branch.
- **Stills before the phone.** Show full-screen captures from `.github/workflows/render-motion-stills.yml` (output on the `motion-stills-out` branch) before anything goes to the phone. The owner said: "I dont want zoomed in ss i want full screen caps". No zoomed crops.
- **Never ask for a token, password or any credential** in chat.
- **Ask before touching `~/.claude/settings.json`** on the owner's PC.

**Settled design (don't reopen)**
- **Main wins over the boards.** The boards in `design/mockups/project` predate these decisions; where they differ, follow the app on main.
  - The screen is fixed at 240 × 366 and changes views with a drum roll (no widening, no squash, no spring).
  - No pip in the session header; the active agent's pip rests half hidden at the screen's bottom edge.
  - The slab is the number-keycap grey.
- **No press-and-hold actions** (Redirect's hold to talk is the only hold).
- **No new lights.** The owner: "we have too many lights already".
- **No pink in the app** (the pink Allow key is only the app icon).
- **No pill or island shape by the camera.**
- **Clay pips stay the look**; they are avatars, and the focus is the keys.
