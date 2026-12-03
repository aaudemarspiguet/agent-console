# Product brief: phone deck for coding agents

Version 34, 2026-12-03. Replaces version 33: the app draws the clay bots; they must stay cheap to show, drawn once per state and only moved after that (A-11, the user). Version 33, 2026-12-03, replacing version 32: bots get a head shape; the brow ridge presses into the eye socket and the eyes sit over hair; Error's eyes are lidded and look down instead of wide with small pupils, which read as frightened; Asleep is greyer (A-11, the user). Version 32, 2026-12-03, replacing version 31: a bot is also dealt a random hair colour and its own proportions; the clay is lumpy and hand-pressed; Idle is asleep with drifting Zs and greyed down; only Needs approval moves much, so the island stays calm (A-11, the user). Version 31, 2026-12-03, replacing version 30: the session bots are clay characters; a session's colour and parts say which session it is, and its eyes and brows say the state (A-11; chosen by the user, 2026-12-03, over silhouettes, dice faces, pixel sprites and origami). Version 30, 2026-12-03, replacing version 29: every running session is its own bot with its own silhouette, and its face alone shows the state; the provider is not shown, and rows lose their status glyphs and colours, which only the number keys' lights keep (A-11, A-3, K-7, A-8; the user: one property for each job, and identity by session, not by provider); Compact and Clear keys move in from stretch goal S1-3 (SC-1 to SC-4). Version 29, 2026-12-03, replacing version 28: usage limits are shown in the island, not as gauges on the plate, because they belong to each agent's account and differ by provider, so a fixed piece of hardware could show only one of them (K-13, the user, 2026-12-03). Version 28, 2026-12-03, replacing version 27: the session rows show Deck's own agent mark, Pip, a small face whose eyes show the session's state, instead of the agents' real logos (A-11; chosen by the user for now, to be redesigned later). Version 27, 2026-12-03, replacing version 26: the effort wheel is now a flush crystal strip in a steel ring, like the iPhone's Camera Control, with the same drag and steps, because a ribbed drum looked odd on a flat device (K-9, E-1); the Link and Request lights are removed, because the island and the keys already show both and the lights were not understood (A-8); in their places are two usage gauges, rings of lights for the five-hour and weekly limits, read from Claude Code's status line (K-13, U-1 to U-3), so usage moves in from "Considered and left out" (all the user, 2026-12-03, from the 3D render in design/render/deck3d.html). Version 26, 2026-12-03: a session's view shows what the agent last wrote and a count of the turn's tool calls instead of raw commands, all cut to fit (A-14); a second spoken follow-up in a turn is added to the first instead of replacing it (V-4); a session's row is labelled with its thread's title, read from its transcript (the name given in the app or with /rename, else Claude Code's own title), and with its project folder until it has one (A-2), because sessions in one project looked alike (the user, 2026-12-03). Version 25, 2026-11-15: Redirect listens (handoff T16). Holding it transcribes on the phone with Apple's on-device recogniser only, never a server (V-1); the PC sends each session's hint phrases, from the project's name, the names in its folder and the files it has touched (V-7). Tested on the phone: a spoken reply went with a denial and a spoken follow-up was handed over at the end of the turn; accuracy on technical words not yet tested. Version 24, 2026-11-15: Always Allow now also covers the files a Bash command writes with `>` or `>>` (A-4). Version 23, 2026-11-14: the deck runs on the PC link (handoff T15). It pairs from the island's pairing view and keeps the pairing in the phone's keychain (C-1); the island shows the PC's real sessions and requests; the answer keys, the saved replies and Cancel on a queued follow-up reach the PC (A-4, R-3, V-4); opening a finished session tells the PC it was seen (A-3); until the tray agent's window exists, the saved replies are written in `~/.deck/replies.json` on the PC (R-1). Voice (V-1) and the live effort wheel (E-3) are not wired yet. Version 22: the PC agent tracks sessions from their hooks and installs its own hooks (handoff T14); a session's place on the deck is the first free key; an interrupt is detected from the session's transcript, and a session whose process has exited leaves the list (A-1 to A-3, A-14). Version 21: the screen rests narrow (240 points) on a compact session list and widens to 320 when there is something to read, with the keys sliding aside, so its widening is the alert (K-7); its full-height corners run parallel to the display's. Version 20: the island inside the app is a screen fixed open over the camera, never a closed pill; it rests on the session list, only its height changes, the keys no longer slide, and a key that does nothing jitters it toward the camera so the real island stays covered (K-5, K-7, A-8). Version 19: the deck also has a real Live Activity for the Dynamic Island and Lock Screen while it is not on screen (K-12); the island inside the app stays app-drawn, because iOS hides an app's own Live Activity while the app is open (K-1); a press on the closed island swells it and springs back (K-5). Version 18: the closed pill reaches past the camera cutout at both ends, like iOS's Live Activities, so its glyph and count can be seen (K-7). Version 17: the island's open states are built on demo data (handoff T13); the answer keys light 0.6 s after a request shows (A-5); rows show the agents' real icons (A-11); an empty number key has a placeholder row (A-2); a queued follow-up is cancelled with Cancel from its session's view (V-4). Version 16: the effort wheel's feel is chosen (a long throw of 34 points a level, a firm groove, a Medium tick and a Heavy end stop) and its look is a lit, knurled cylinder (E-1, K-9). Version 15, 2026-11-13:  the key sound is chosen (Rainy 75, recorded), it lands with the movement and haptic, and quick repeated presses are lighter (K-4). Version 14: the Apple account is active and the first development build runs on the iPhone; the bundle identifier is `dev.amoghmade.agentconsole` (open decision 3). Version 13: the rest of the effort-wheel test has run (G0-5), and E-5 to E-7 now say how the change must be typed so that it neither saves a new default nor corrupts the user's typing. Version 12: the Gate 0 connection spike has run on this PC and the iPhone, and its results are recorded under feasibility (G0-1 to G0-3 done). Version 11: the keys other than the session keys, Allow included, are matte like a Mac keyboard's (N-5). Version 10: legends are words at 13 points, with a small plain glyph only on the wide keys, and Redirect keeps a "hold to talk" hint (K-2). Version 9: sessions show six states, each with its own colour (A-3), and the deck's press feel, key sound and effort wheel feel are described (K-4, E-1). Version 8: the keys are drawn in Apple's Liquid Glass, "clear" style tinted 25% black (N-5), chosen from samples on the iPhone 17. Version 7: the deck has six number keys (K-10), two saved-reply keys (R-1 to R-5), and a five-by-four key grid that keeps keys square-ish (K-11). Version 6 made the effort wheel a requirement (E-1 to E-7), delivered by typing into the session's console, a route tested the same day. Version 5 moved the screen into an island beside the camera. Working title only; the final name must not contain "Claude".

## The idea

A free iPhone app that turns the phone beside your keyboard into a deck for your coding agents: it shows every session, lets you approve or deny a request with one press, and answers by voice.

- **Use case:** Your phone sits beside your keyboard and shows which agent is working, which is waiting, and exactly what it wants to run; you tap Allow, or hold a button and tell it what to do instead.
- **Who it's for:** Windows developers who run coding-agent sessions all day (Claude Code, Codex, Cursor, Gemini) and already keep a phone on the desk.
- **What it solves:** Agents sit blocked on a permission prompt in a window you aren't looking at; this puts every agent's prompt on one surface that is always visible, whichever vendor's agent it is.

## What changed since version 2

| Topic | Version 2 | Now |
|---|---|---|
| Touchpad | Release 1, the main screen | Cut from the core product. At the desk the real mouse is in reach, and away from the screen a pointer is useless. Parked as stretch goal S4 |
| Text input | Phone keyboard for typing | No keyboard anywhere. Voice is the only input besides taps |
| Phone role | Controls only | Controls plus a spoken reply to an agent |
| Agents | Claude Code first, others through HAPI | Agent-agnostic across Claude Code, Codex, Cursor, Gemini |
| Differentiation | Touchpad and deck on one screen | One free deck for every agent, with voice replies |
| Look | Unstated | Liquid Glass on a dark blue base, following Apple's guidelines |

## Use cases

1. **Blocked agent.** You are writing in one window while an agent runs in another. The island opens with the exact command and the answer keys light up. You press Allow without switching windows.
2. **Wrong proposal.** The agent asks to run something you don't want. You hold the voice button, say "use the staging database instead", check the transcript, and send it with the denial.
3. **Several agents.** Claude Code, Codex, and Cursor sessions are running. One screen lists all of them; pressing a session's number key brings that window to the front.
4. **Other machines (stretch, through HAPI).** An agent on a dev box shows up on the same strip.

## Where it is different

Compared with the products researched in [competitor-research.md](competitor-research.md). "Not found" means not on any page opened, not a guarantee.

- **One deck for every agent.** The Stream Deck plugins found were each built for Claude Code, with Codex in a separate Elgato plugin.
- **Voice reply attached to a denial.** Not found in any Stream Deck plugin. Happy offers voice as a paid feature inside a full client.
- **Free with no key limit.** Stream Deck Mobile's free tier is 6 keys and the plugins cost $2.20 to $7.99.
- **One install on each side,** and sessions that appear with no layout work.

Not different: approving from a phone and live session status. Others do both well. App launching, which they also do, is cut from this product. This product now competes with them directly, which makes Gate 1 more important.

## Trade-offs decided

| Decision | Chosen | Given up | Why |
|---|---|---|---|
| Build or adopt | Build | Stream Deck Mobile plus a plugin covers Claude Code approvals today | Free, single app, every agent in one place |
| Pointer | None | Use as a remote mouse | The mouse is already in reach at the desk |
| Text input | Voice only | Typing on the phone | Landscape phone keyboards are poor, the real keyboard is in front of you, and one input method keeps the app simple |
| Connection | Local Wi-Fi only, direct | Use away from home | No relay means no running cost and no third party in the path |
| Phone tech | React Native with Expo | Lock-screen widgets and other Swift-only features | Buildable on Windows |
| Approval mechanism | Each agent's own hooks or interface | Agents that offer none | Documented by each vendor, and works when the terminal is elevated. Typing into the console is used only where no hook exists (the effort wheel) |
| Effort control | A wheel that types `/effort` into the session's console (decided 2026-11-13) | Waiting for a supported interface; an Effort key that cycles | Effort is an ordered scale, which suits a wheel. No hook or settings file can change it on a running session, and the console route was tested and works without window focus. It is unsupported and may break on an update |
| Agent privileges | Normal user | Nothing the core product needs | A network-listening program with admin rights is a larger risk |
| Launcher keys | Cut (2026-11-12) | Opening apps and sending hotkeys from the phone | A general Stream Deck feature, not part of answering agents; every key should do one agent action |
| Custom keys | Saved-reply keys only, at most two (decided 2026-11-13) | Macro, hotkey, and launcher keys | A saved reply is an agent action and reuses the route the spoken reply already has; it needs nothing new on the PC |
| Controls | Keys with fixed legends, plus one screen that lives in an island beside the camera | Controls that relabel themselves; keys that never move | The phone should feel like a device: a key clicks and the island changes. The island is closed most of the time, so the keys get the width |
| Keys and the island | Keys slide and narrow when the island opens (decided 2026-11-13) | Keys that stay in one place at all times | Wider keys at rest are worth more than fixed positions; the order and legends of keys never change |
| Agent scope | Claude Code, Codex, Cursor, Gemini, each behind an adapter, built in that order | Open-source and self-hosted agents | The deck must not be tied to one vendor |
| Conversation | Not shown, apart from the names of recent tool calls | Reading the agent's output on the phone | Your monitor is right there; Happy and HAPI already do this. Tool names already reach the deck through hooks |
| Other machines | Connect to HAPI, optional | A self-contained remote app | Away from the PC you need the conversation, which is a different product |

## What it does not do (by choice)

- **Move the pointer or act as a touchpad.**
- **Show a keyboard.** No typing on the phone at all.
- **Show your PC screen or the agent's conversation.** The island shows each session's status, its last few tool calls by name, and, for a request, the tool and command. It never shows what the agent wrote. The only text you compose is your own spoken reply.
- **Work over the internet in the main releases.** No relay, no cloud, no account.
- **Send notifications to a locked phone.** The app must be open.
- **Run agents, store transcripts, or act on its own.**
- **Support open-source agents, Mac or Linux PCs, or Android phones** in the releases below.

## What it cannot do (technical limits)

- **Be used silently for replies.** In a quiet office or a meeting, the only way to give an agent a custom answer is the PC keyboard.
- **Transcribe perfectly.** File names, flags, and code terms are often misheard, which is why nothing is sent before you see the transcript.
- **Send a new instruction to a session at any moment.** No agent documents a way for an outside program to message a session the person started in their own terminal or editor. The supported routes only reach sessions the outside program started itself. What does work is described under V-4.
- **Stop a running session from outside.** Not documented for any of the four agents' interactive sessions. A denial can stop Claude Code, but only at a permission prompt.
- **Change effort in the middle of a turn, or promise the wheel keeps working.** A new effort level applies to the next message. The wheel types into the session's console, which neither Microsoft nor Anthropic supports for this purpose, so an update to Claude Code can break it. It cannot reach a session with no console, such as one in the desktop app.
- **Behave identically across agents.** Claude Code and Codex ask the deck only when a permission prompt would appear. Cursor and Antigravity call the hook before every shell or tool call and expect it to decide, so the deck needs its own rule for what to pass silently.
- **Offer voice at no cost.** Every hold-to-talk option needs a development build, and installing one on an iPhone from Windows needs the paid Apple Developer account.
- **Guarantee an approval arrives.** If the hook connection times out, the request falls back to the normal prompt in the terminal.
- **Stay connected in the background.** iOS suspends the app when it is not on screen, so the phone stays awake and open while in use.
- **Work on networks that isolate devices,** such as many office, guest, and hotel Wi-Fi networks.
- **Be installed by other people at no cost to you.** Distribution beyond your own phone needs an Apple Developer account at $99 a year.

## Feasibility research (2026-11-12)

Read from each vendor's live documentation by research agents, with Perplexity as a cross-check. "Documented" means the vendor's page says it; nothing in this table has been tested yet.

| | Claude Code | Codex | Cursor | Gemini (now Antigravity) |
|---|---|---|---|---|
| Hooks for session status | Yes | Yes | Yes | Yes |
| Outside program can allow or deny | Yes, `PermissionRequest` hook | Yes, `PermissionRequest` hook, same shape as Claude Code | Yes, but the hook runs before every shell or MCP call, not when a prompt appears | Yes, `PreToolUse` hook, before every tool call |
| Denial carries a reason to the agent | Yes, `message` | Yes, `message` | Yes, `agent_message` | Yes, `reason` |
| Always Allow for the session | Yes, documented | Not confirmed | Not confirmed | `auto_approve` exists; scope not confirmed |
| Message a running session | Only as a follow-up when the turn ends (Stop hook) | Not confirmed for sessions the person started | Follow-up when the turn ends (`followup_message`), up to 5 in a row | Not for third-party programs |
| Native Windows | Yes | Yes | Yes | Likely, not stated on the hooks page |

Other findings that shape the design:

- **Hooks can call a local web address directly** in Claude Code (`type: "http"`), so no helper script is needed there. The default wait is 600 seconds. What happens to a permission request when the wait runs out is not documented, so A-6 must be tested.
- **Codex makes the person trust new hooks** with its `/hooks` command before they run, so connecting it cannot be fully one-click.
- **Cursor's hooks let the action through if the hook crashes or times out,** unless set to fail closed.
- **Google replaced Gemini CLI with Antigravity CLI** for unpaid and Google One users on 2026-06-18. The Gemini adapter should target Antigravity. Perplexity's answer that Gemini cannot grant a permission refers to the old CLI's notification hook; Antigravity's own hook can allow.
- **Voice:** `expo-speech-recognition` wraps Apple's recogniser, can be forced on-device, and accepts up to 100 hint phrases for technical words. Apple says on-device results are less accurate, and to plan for about one minute of audio. It does not run in Expo Go.
- **The only no-cost voice route is the iPhone keyboard's dictation key,** which needs a text field with the keyboard showing. That contradicts V-5.

### Tested on this PC (2026-11-13): typing into a session's console

Unlike the table above, this was run, not only read.

- **Method:** a background process attaches to the console of the session's process (`AttachConsole`) and writes key events into its input queue (`WriteConsoleInput`). Nothing passes through the keyboard or the focused window.
- **Result in a real session:** against Claude Code 2.1.323 in a minimized classic console, the process typed `/effort` and Enter, the effort slider opened, and a right-arrow followed by `s` gave "Set effort level to xhigh (this session only)". The user settings file was not changed.
- **Windows Terminal, VS Code, and Cursor terminals:** the same change worked in a real Claude Code session in each of the three, with the window minimized or unfocused.
- **Arrow keys must be sent as key records.** Sent as an escape sequence, the arrow worked in the classic console and Windows Terminal, but in VS Code's terminal it was read as Escape: the slider was cancelled and the next letter landed in the prompt box. Sent as a real arrow-key record it worked in VS Code and Cursor.
- **During a turn:** effort was changed while Claude Code ran a 40-second command. The slider opened over the running turn, the level changed, the turn finished normally, and `/effort` did not reach the model as text.
- **A draft in the prompt box:** typing `/effort` over a draft appends to it ("fix the login bug in/effort"). Sending Ctrl+S first stashes the draft; after the effort change Claude Code restored it by itself ("Draft restored"). Ctrl+S on an empty box with a stash brings the stash back, so the agent must know which state it is in.
- **Reading the screen back works:** the same attachment can read the console's visible text, which is how each result above was confirmed. A suggested prompt shown in an empty box reads the same as typed text.
- **Desktop-app sessions cannot be reached:** attaching to 15 Claude desktop-app processes failed with "no console" in every case.
- **Codex (0.169.0):** typed text reaches its prompt, `/model` opens "Select Model and Effort", and Escape closes it. Effort there is a second step after choosing a model; that step was not completed. A digit typed at Codex's update prompt started the update when the screen showed "Skip" as that digit, so Codex's key handling is not understood yet.
- **Documented timing:** the Claude Code documentation says `/effort` runs as soon as it is sent, even during a turn, and applies to the next message.
- **Why not a file or a hook:** the settings page lists `effortLevel` among the keys read once at session start, and no hook output sets effort.
- **Others use the same method:** `codex_stream_deck` and `claude_console` (open source, Windows) describe it in their READMEs; not run here.
- **Not supported by anyone:** Microsoft's page calls `WriteConsoleInput` not recommended, and an Anthropic collaborator wrote that no local interface exists for control commands (issue 85289).
- **Second round (2026-11-13, Claude Code 2.1.325, handoff T9):** run in a classic console session started for the test, plus one elevated session the user approved.
  - **Two ways of setting effort save a new default.** Confirming the slider with Enter, or typing `/effort low` with the level as an argument, says "saved as your default for new sessions" and writes `~/.claude/settings.json`. Only `s` on the slider says "this session only" and leaves the file alone.
  - **Finding the session's process from its hooks:** the agent can read which process opened the HTTP hook's connection (the owning process of the TCP connection, `GetExtendedTcpTable`, here through `Get-NetTCPConnection`). It was the `claude.exe` whose console the agent attaches to, for headless, interactive and elevated sessions alike.
  - **Hooks report the current effort.** The hook input carries `effort.level` on PreToolUse, PostToolUse and Stop, and it followed a session-only change. UserPromptSubmit and Notification carried none. A SessionStart HTTP hook never fired. The level is also on screen, on the line above the prompt box ("medium  /effort"). The hooks page also lists a `CLAUDE_EFFORT` variable for command hooks; not tried.
  - **Elevated terminal:** a normal process cannot attach to it (`AttachConsole` error 5, access denied), so it can neither read the screen nor type. Its hooks still reach the agent, so the session can be shown with the wheel unlit (E-6).
  - **The user typing at the same moment:** with stash, `/effort` and Enter sent as separate writes about 2 seconds apart, the user's keys landed between them in three steps out of three, and Enter sent fragments such as "aude /effort" to the model as prompts. With stash, `/effort` and Enter as one write, none did, and the draft came back each time. But keys typed while the slider is open are swallowed (the user lost a few words each time), and one change in three did not happen, most likely because a typed `s` confirmed the slider early. Arrow keys sent before the slider is drawn are lost too.
  - **The prompt box's state:** the stash holds one draft (stashing a second lost the first). A "stashed" marker shows above the box while a stash exists. The cursor column tells a draft from an empty box showing a suggestion, except when the user has moved the cursor to the start of the draft. Text colours could not help: every cell read as plain grey (attribute 07).
- **Not tested:** Ctrl+S on an empty box with no stash; a multi-line draft; the agent's own timing (the spike's scripts take about a second for each write, the product should take milliseconds); a session over SSH or in WSL; completing an effort change in Codex; Cursor's own agent and Antigravity.

Sources: [Claude Code model configuration](https://code.claude.com/docs/en/model-config), [Claude Code settings](https://code.claude.com/docs/en/settings), [Claude Code interactive mode](https://code.claude.com/docs/en/interactive-mode), [AttachConsole](https://learn.microsoft.com/en-us/windows/console/attachconsole), [WriteConsoleInput](https://learn.microsoft.com/en-us/windows/console/writeconsoleinput), [codex_stream_deck](https://github.com/neusse/codex_stream_deck), [claude_console](https://github.com/griffinbeels/claude_console), [Claude Code issue 85289](https://github.com/anthropics/claude-code/issues/85289).

Sources for the table: [Claude Code hooks](https://code.claude.com/docs/en/hooks.md), [Codex hooks](https://learn.chatgpt.com/docs/hooks), [Codex app-server](https://learn.chatgpt.com/docs/app-server), [Cursor hooks](https://cursor.com/docs/agent/hooks), [Antigravity hooks](https://antigravity.google/docs/hooks), [Gemini CLI hooks](https://geminicli.com/docs/hooks/reference/), [expo-speech-recognition](https://github.com/jamsch/expo-speech-recognition), [Expo development builds](https://docs.expo.dev/develop/development-builds/create-a-build/), [Apple on-device recognition](https://developer.apple.com/documentation/speech/sfspeechrecognitionrequest/requiresondevicerecognition).

### Tested on this PC (2026-11-13): the connection

This was run, not only read (handoff T8; code in `apps/agent`, `packages/protocol`, `apps/mobile/src/link`; how it works in `spike/connection/README.md`). First the phone was played by the app's web build in a browser on the same PC; then the user ran it on the iPhone 17.

- **Pairing and encryption (G0-1):** the agent shows a QR code holding its addresses, port and a 32-byte secret. Each connection derives its own key from the secret and two fresh nonces. Every frame after the two hellos is encrypted (XChaCha20-Poly1305) and numbered. A check against the running agent linked with the right secret, and dropped a wrong secret, a replayed frame and a different PC's id. After the agent restarted, the browser reconnected by itself without rescanning.
- **A real request, both ways (G0-2):** in a real Claude Code 2.1.323 session run headless (`claude -p`, Haiku), a `type: "http"` PermissionRequest hook reached the agent and appeared on the test screen.
  - Allow from the screen let the command run (the file it wrote was there).
  - Deny stopped it.
  - Claude Code logs the hook's answer as a `hook_permission_decision` entry in the transcript.
- **A denial with a message (G0-3):** the `message` reached Claude word for word as the tool's result, and it changed what Claude did next. Told to "list the files with dir instead", it ran `dir` and left the file alone.
- **A queued follow-up (G0-3):** a Stop hook can hand a session one more instruction when its turn ends, and Claude acted on it in the same run. Two documented ways both worked:
  - `decision: "block"` with a `reason` reached Claude labelled "Stop hook blocking error".
  - `hookSpecificOutput.additionalContext` reached it as hook context, and the session recorded no hook error. The agent uses this one.
  - In both cases the Stop hook then fired again with `stop_hook_active` true, and the agent let the turn end.
- **When the hook's wait runs out (G0-3), headless only:** with the hook's `timeout` at 15 seconds and no answer, Claude Code dropped the HTTP request at 15.0 seconds and the tool call was denied, as the docs say for sessions that can't show a prompt. The agent saw the request close and told the screen it was gone.
- **No phone linked:** the agent returns an empty 200, which the docs define as no decision. Confirmed with the user in an interactive session: with the app closed, the terminal asked at once.
- **On the iPhone 17 in Expo Go (same day, with the user):** the phone scanned the agent's QR code and linked over Wi-Fi from its own address. In an interactive Claude Code session in a terminal (manual mode), a request appeared on the phone. Allow there ran the command, and the terminal marked it "Allowed by PermissionRequest hook". A follow-up queued on the phone reached the session when its turn ended, shown in the terminal as "Stop hook feedback".
- **When the wait runs out in an interactive session:** with the hook's `timeout` at 60 seconds and no answer, Claude Code dropped the request at 60.0 seconds and the phone cleared it. The hook made no decision. The request fell back to the terminal: the user approved it there, and the command ran about 45 seconds after the timeout, with no hook decision in the transcript. So a request the phone never answers is neither allowed nor denied; it waits for the person at the PC, which is what the brief's "guarantee an approval arrives" trade-off assumed. The terminal's own Yes/No prompt was already showing during the 60-second wait, alongside the phone (the user, 2026-11-13). So the phone and the terminal race: whichever answers first decides, and a person at the PC is never made to wait for the hook to time out.
- **No permission prompts on first link:** neither Windows Firewall nor the iPhone asked. Likely because Node is already allowed through the firewall for Expo's own server, and Expo Go already has Local Network access from loading the app over Wi-Fi; a fresh PC or a standalone build may still ask.
- **Answering in the terminal first does not end the hook (the user, on the iPhone):** Claude Code applied the terminal's answer, but kept the hook's HTTP request open until the hook's own timeout (60.0 seconds in the playground; 600 by default), so the phone kept showing a request that was already answered. Fixed, and confirmed on the iPhone the same day (the request cleared from the phone within a second of the terminal's Yes, through PostToolUse): the playground also sends PostToolUse, PostToolUseFailure, UserPromptSubmit and StopFailure to the agent, and any later hook from the same session clears that session's waiting request (PostToolUse clears only the matching call). A denial in the terminal fires no tool hook, so it clears only when the turn ends or the next prompt is sent.
- **Other routes into a running session, read from the docs (2026-11-13; not tried):**
  - **Remote Control** (`/remote-control`, `claude --rc`) drives a running session from claude.ai or Anthropic's Claude app, through Anthropic's servers. No client protocol is documented for other apps, so the deck cannot use it.
  - **Channels** (research preview) are MCP servers that Claude Code starts with the session. A channel can push a message into a running session at any time, not just when a turn ends, and can relay permission prompts: the terminal dialog stays open and whichever answer comes first applies, as with the hook. Limits: the session must be started with `--channels`, and a channel of our own also needs `--dangerously-load-development-channels`; Team and Enterprise organisations must turn channels on; Windows is not mentioned; the channel runs on the PC, so the agent would still relay to the phone. Sources: [Remote Control](https://code.claude.com/docs/en/remote-control), [Channels](https://code.claude.com/docs/en/channels), [Channels reference](https://code.claude.com/docs/en/channels-reference).
- **Pairing is kept (T15):** the phone stores the pairing in the keychain with expo-secure-store and links again at launch without a rescan. A build without that library's native code (any before T15's build) keeps it only until the app closes.
- **Not built yet:** revoking a pairing (C-3); pairing again from the deck (layout mode); the tray (C-5).

## Functional requirements

Each release is usable on its own.

### Gate 0: spike before development

- **G0-1** A blank Expo app pairs with a script on the PC over the local network and exchanges encrypted messages. Done on 2026-11-13, in the web build and then on the iPhone 17 in Expo Go over Wi-Fi (see "Tested on this PC: the connection").
- **G0-2** One Claude Code permission request travels to the phone and an Allow or Deny travels back through the hook. Done on 2026-11-13: headless with the web build, and on the iPhone with an interactive terminal session.
- **G0-3** Test what the documentation says: a denial with a `message` reaches Claude Code and changes what it does next, and a Stop hook can hand it a queued follow-up. Also record what happens when the hook's wait runs out. Done on 2026-11-13 for headless sessions: the message changes what Claude does next, a Stop hook can hand over a follow-up, and a timed-out request is denied when headless and falls back to the terminal prompt when interactive.
- **G0-4** Answered by research: on-device speech needs a development build and the paid Apple account. Releases 1 and 2 need neither. Test recognition accuracy on technical words once the account exists. The account and a development build now exist (2026-11-13); the accuracy test has not run.
- **G0-5** Finish the console-typing test for the effort wheel. Done on 2026-11-13: Windows Terminal, VS Code, and Cursor terminals; a change during a turn; a draft in the prompt box; an elevated terminal (cannot be reached); the user typing at the same moment (unsafe unless the agent waits, see E-7); finding the session's process from its hooks; the current level from hooks; the stash state. Results under "Tested on this PC".

### Release 1: connection and the device

Connection
- **C-1** Pair by scanning a QR code shown by the PC agent; the phone stores the pairing and reconnects without rescanning.
- **C-2** All traffic is encrypted with a key established at pairing.
- **C-3** The agent accepts input only from paired phones, and pairings can be revoked on the PC.
- **C-4** The phone shows connection state and reconnects automatically after sleep or a network drop.
- **C-5** The agent runs as a normal user, starts with Windows, and lives in the system tray.

Device (replaces the launcher requirements D-1 to D-5, which are cut)
- **K-1** The phone shows a set of keys and one island: a black area the app draws around the camera cutout. Everything that changes (sessions, requests, transcripts, results) appears only in the island. It is drawn by the app, not by iOS: only a Live Activity can draw in the real Dynamic Island, and iOS hides an app's own Live Activity while that app is open (researched 2026-11-14, handoff). Apple's design guidance says not to draw attention to the Dynamic Island, and App Review rule 5.2.5 rejects apps that look confusingly like Apple's interface; no rejection naming the island was found, but this is a risk to weigh before release.
- **K-2** Each key does one action and carries a fixed legend: a word at 13 points. The wide keys (Deny, Allow, Redirect, Send) also carry a small plain glyph above the word, as on a Mac keyboard; single-cell keys (Always Allow, Cancel, the saved replies) show the word only, because a glyph and a word crowd them (decided 2026-11-13). Redirect carries a small "hold to talk" hint opposite its glyph, since the gesture can't be guessed; Always Allow has no "session" hint, and its spoken label still says "for this session". No key shows an app icon or logo, and no key changes its legend or its place in the order during use. Keys do slide and change width together when the island opens or closes (K-7).
- **K-3** A key that does nothing in the current state is unlit. Outside the island, only lights change.
- **K-4** A press is confirmed with a haptic and a visible press movement. It should feel deep and heavy, like a glass key that goes down firmly and comes back slowly, not a light click (the user, 2026-11-13; handoff T6b). Chosen by feel on the phone from four variants and then tuned (2026-11-13): a heavy haptic and the press sound the instant the finger lands, as the key drops 3 points in 30 ms; on release the key springs back to the top in about 90 ms, where a soft haptic and the return sound come, then settles with one small overshoot. A press also makes a "creamy" sound: smooth, cushioned, deep and slightly thuddy (the user, 2026-11-13). Chosen by ear on the phone from four recorded packs (2026-11-13): **Rainy 75**, a CC0 recording of an aluminium, gasket-mounted keyboard, with six takes of press and release played at random so no two presses sound the same. During rapid presses sounds do not pile up: each new sound replaces the one before (the user, 2026-11-13). Sound, haptic and movement happen together, with no lag: nothing plays after the user stops pressing, and a key pressed again before it is back at the top makes no return sound. Pressing a key rapidly shows it jittering up and down, with a sound on every press (the user, 2026-11-13). Quick repeated presses look, feel and sound lighter than a single firm press: the screen cannot sense force, so strength comes from how soon the key is pressed again, and a lighter press goes less deep, gives a lighter haptic and sounds quieter and slightly higher (the user, 2026-11-13). The sound behaves like the iPhone's own keyboard clicks: it follows the ringer volume, not the media volume; its loudness was set by ear against the keyboard click, a little louder than it (the user's choice); it is silent with the ringer on silent, and it plays over music without lowering it (the user, 2026-11-13). Whether there is also an in-app setting to turn it off is not decided.
- **K-5** The screen responds to touch: tap a row to open that session, tap a result to move on, tap a request to hide it, tap a session view (or the plate outside the keys) to go back to the list, swipe the list to change page, and scroll a long command. A request is never answered by touching the screen; only keys answer.
- **K-6** A layout mode on the phone lets the user choose which keys exist and where they sit, on a grid. Keys are added, removed, or reordered only in this mode. Allow and Deny cannot be removed. Redirect, Cancel, and Send form one group that is added and removed together. Number keys (K-10) and the saved-reply keys (R-1) are added and removed here. The mode opens with a touch and hold on the plate and closes with Done; a removed key can be put back from an Add a Key list. The island has a fixed size and is not part of the layout.
- **K-7** The island is a screen beside the camera that never collapses to a pill (the user, 2026-11-14): it starts 14 points from the camera edge and is 378 points tall, so its black margin always covers the real Dynamic Island, which reads as hidden behind it. A pill drawn round the camera cannot behave like the real island (a press on the camera itself goes to iOS, which bounces only its cutout), so there is none. At rest the screen is 240 points wide and shows a compact session list: number, the session's bot (A-11) and its title, without a status glyph or status words; the bot's face shows the state. When there is something to read it widens to 320 and the keys slide aside and narrow, and when it is done it narrows and the keys return, so the widening is the alert and the keys making room show what took over (chosen by the user, 2026-11-14, from mockups). A request, listening, a transcript and a session view widen it at full height; results (allowed, denied, sent, session started or finished) and the effort view widen it at half height, 170 points, which still covers the island, for about two seconds. Its full-height corners run parallel to the display's own (the iPhone 17's display corner is reported as 62 points, so 49.5 points with Apple's continuous curve). Pressing a key that does nothing jitters the screen 3 points toward the camera and lets it settle back without passing its resting place, so the island is never uncovered.
- **K-8** The island follows the camera: with the left- or right-handed setting (P-1) it sits on whichever side the camera is. Measured on the iPhone 17 (2026-11-13): the screen is 874 by 402 points in landscape with 62-point insets at both ends, and the cutout is about 37 by 125 points, 14 to 51 points in from the camera edge and centred top to bottom (figures in docs/HANDOFF.md). Other iPhones are not measured.

- **K-9** The plate carries one effort control on its edge, drawn as hardware in a fixed place. This brief still calls it the effort wheel. It is a flush crystal strip in a colour-matched steel ring, like the iPhone's Camera Control: centred on the right edge, level with the Allow key and as tall as it. It has no marking; the level it sets is shown in the island. It glows faintly when it will act on the selected session. Chosen by the user on 2026-12-03 from the 3D render, replacing a ridged, knurled cylinder (handoff T12) that looked odd on a flat device; the cylinder stays in design/render/deck3d.html as `?wheel=drum`. It can be removed and put back in layout mode. What it does is in E-1 to E-7.
- **K-10** The deck has six number keys, set as a pad three wide and two high. Any of them can be removed in layout mode. The session list shows one row for each number key on the deck (A-2).
- **K-12** While Deck is not on screen, a Live Activity shows the same state in the real Dynamic Island and on the Lock Screen (decided by the user, 2026-11-14): compact, a glyph and the session count, or waiting requests in amber; expanded (touch and hold), the six number keys as numbered dots in their state's colour (A-3; an empty key is a dashed ring), a quick look at every session, with the oldest request's command and Allow and Deny buttons when one waits; a tap opens Deck (the dots asked for by the user, 2026-11-14, after looking at Spotify's expanded island). The Lock Screen banner shows the same dots. It is built with Expo's `expo-widgets`. A suspended app cannot update it, so until the PC agent can push updates through Apple's push service (no project server; see S7) it shows the state from when Deck was last open and says so once that is out of date. Allow and Deny from the island are the one exception to K-5's rule that only keys answer; they act only on what the expanded island shows.
- **K-11** Keys sit on a grid of five columns and four rows, so that with the island open a single key is about as wide as it is tall (decided 2026-11-13). Allow is two cells wide and two high; Deny, Redirect, and Send are two cells wide; every other key is one cell. The answer keys are on the right, the saved-reply keys under the number pad, and Redirect, Cancel, and Send along the bottom.
- **K-13** Usage limits are shown in the island, not on the plate (the user, 2026-12-03). Limits belong to each agent's account and differ by provider (open decision 9), and the figure that matters changes with the selected session, so a fixed gauge on the hardware would show one number for many accounts. Two pinhole gauges for Claude Code's five-hour and weekly windows were tried in the 3D render and removed the same day. Where and how the island shows usage is not designed. The Link and Request lights stay removed: the island shows the link, and the answer keys and number key show a waiting request.

With Release 1 alone the device pairs and shows an empty island; it becomes useful with Release 2. The two are built together.

Phone
- **P-1** Landscape by default, with a setting for left- or right-handed orientation. Portrait is an open question (see Open decisions).
- **P-2** The screen stays awake while connected.

### Gate 1: before building the agent strip

- **G1-1** Try Stream Deck Mobile's free tier with one Windows-capable approval plugin for a week, and write down what it lacks.
- **G1-2** From live documentation, record for Codex, Cursor, and Gemini how an outside program can read session status and answer a permission request (hooks, a local API, or neither).

### Release 2: agent strip (Claude Code)

- **A-1** One button on the PC installs Claude Code hooks beside any existing ones, backs up the settings file first, and removes them cleanly. Built as a command until the tray agent exists (handoff T14): `pnpm agent --install-hooks` and `--remove-hooks`, each printing the change as a diff first (`--dry-run` prints only). It writes to the user settings, `~/.claude/settings.json`, so every session reports; Deck's hooks are the ones aimed at the agent's port on 127.0.0.1, and nothing else is touched. SessionStart accepts no HTTP hooks, so that one hook posts with curl.
- **A-2** Each running session appears automatically as a numbered row in the island's session list, labelled with its thread's title: the name it was given (in the Claude app or with /rename) or else Claude Code's own title, both read from its transcript on the PC. Until it has one (a new or headless session), the row shows its project folder (the user, 2026-12-03: sessions in one project looked alike). The deck does not start sessions; they are started on the PC. The list shows one row for each number key on the deck (six unless some are removed, K-10), and a swipe shows the next page. A session takes the first free key when its first hook arrives and keeps it until it ends: on SessionEnd, or when the Claude Code process that sent its hooks has exited (a closed terminal window sends no SessionEnd). A number key with no session shows a placeholder row: "No session", "Start an agent on your PC" (the user, 2026-11-14).
- **A-3** A row shows one of six states, each with its own colour (chosen by the user, 2026-11-13):

  | State | Colour | Meaning, and the Claude Code hooks that show it |
  |---|---|---|
  | Thinking | blue `#64D2FF` | in a turn, not inside a tool: after UserPromptSubmit or a tool ends, until the next tool starts or the turn ends |
  | Running | white `#FFFFFF` | inside a tool call: between PreToolUse and PostToolUse or PostToolUseFailure |
  | Needs approval | amber `#FF9F0A` | a permission request is waiting (PermissionRequest) |
  | Finished | green `#30D158` | the turn ended (Stop) and the session has not been opened since |
  | Error | red `#FF453A` | the turn ended on an API error (StopFailure) |
  | Idle | unlit | finished and seen, or no turn running |

  "Working", elsewhere in this brief, means thinking or running. Each property carries one job (the user, 2026-12-03): in the island the state is shown by the session's bot's face (A-11), and the session view adds it in words; the colour is carried only by the light on the session's number key, the one thing a key can change. So colour is never the only signal. These are Apple's system colours rather than pastels, so they stay clear through the tinted glass. Hooks give no event when a user interrupts a turn (Stop does not fire), so the PC agent must not leave a session showing Thinking or Running forever. It reads the end of a quiet working session's transcript: an interrupt, and a denial typed in the terminal, both leave a user entry that begins "[Request interrupted by user" (handoff T14), and the session becomes Idle. Notification `idle_prompt` (about 60 seconds after Claude last answered) is a second net. Other agents map their own events onto these states through their adapters (A-9).
- **A-4** A permission request opens the island by itself, showing the session, the tool, and the exact command. It is answered with the Allow, Always Allow (this session only), and Deny keys. Always Allow returns Claude Code's own suggested rule with its destination set to `session`, which Claude Code keeps in memory until the session ends; without a suggestion it allows the exact Bash command, or the tool (tested from a stand-in phone in T14, and from the phone in T15). A Bash command that writes a file through `>`, `>>` or `2>` also gets a session Edit rule for each file it names, because Claude Code checks a redirect target against Edit rules, not the command's rule; targets that start with `~`, contain a wildcard or use a variable are left out and still ask (fixed 2026-11-15, tested from the phone). When several requests wait, they are shown one at a time, oldest first, with a count. A request can be hidden with a tap; the answer keys work only while the request is showing, and the first press of one while it is hidden shows it again.
- **A-5** The answer keys light up a short moment after a request appears, and a press before that is ignored, so you cannot approve something you have not read. The moment is 0.6 seconds (the user, 2026-11-14).
- **A-6** If no answer arrives in time, the request falls back to the prompt in the terminal.
- **A-7** Pressing a number key, or tapping its row, selects that session, opens it in the island, and brings its window to the front.
- **A-14** A selected session's view shows what the agent last wrote in the current turn (from its transcript on the PC, at most 1,200 characters), a count of the turn's tool calls by tool name (for example "7 tool calls this turn: Read 3, Edit 2, Bash 1, Write 1", from hooks), and, while it works, the call it is on as one line ("Bash: npm test"; a path inside the project is shown relative to it). Every text is cut to fit the screen and ends in "…" (the user, 2026-12-03: raw commands overflowed the screen, and the reply and a summary of the tool calls are what matter). Until the agent writes something in a turn, the view says so.
- **A-8** A session that needs approval is visible whatever the screen was showing: with the request hidden, the session list shows its row with its bot's needs-approval face and the session's number key glows amber.
- **A-9** Agent support sits behind an adapter so another agent can be added without changing the phone app.

Effort wheel (Claude Code; depends on G0-5)
- **E-1** Turning the wheel changes the reasoning effort of the selected session, one level for each step, with a haptic tick at each step and a firmer stop at each end. A drag along the strip moves one step at a time: it settles at each step, and past either end it resists and springs back (rubber banding). Its look is in K-9. **Chosen by feel on the phone (the user, 2026-11-14, "C notch" of three tried, handoff T12):** an upward drag turns effort up; each level takes 34 points of drag; the groove holds the wheel firmly at each step and it drops in with one small rebound on release; each step gives a Medium haptic tick, and pushing past either end gives a Heavy one, with the wheel moving at most 16 points past the end. The levels are the ones that session's model offers (for example low, medium, high, xhigh, max).
- **E-2** While the wheel turns, the island opens half-height and shows the session, its current level, and the level chosen. It closes about two seconds after the result.
- **E-3** The change is sent once, a short moment after the wheel stops, not once for each step.
- **E-4** The change applies to that session only and does not alter the saved default on the PC. It takes effect on the next message; the island says so, and a turn in progress is not interrupted.
- **E-5** The PC agent delivers the change by typing into the session's console, without bringing its window to the front. It finds the console through the process that opened the session's hook connection. It opens the slider with `/effort` and confirms with `s` (this session only); it never confirms with Enter and never types `/effort <level>`, because both save a new default for every session. It then confirms the new level from what Claude Code reports: the "Set effort level to …" line on screen, and `effort.level` in later hooks. If it cannot confirm, the island says "Not changed" and shows the level still in force.
- **E-6** The wheel is unlit, and turning it does nothing, when no session is selected, when the selected session is waiting on a permission request (typed keys would answer the prompt in the terminal), or when the session cannot be reached this way: no console (the desktop app), an elevated terminal, or an agent this route has not been tested on.
- **E-7** The wheel must not corrupt text the user is typing on the PC. Before typing, the PC agent stashes any draft in the prompt box (Ctrl+S), and after the change it checks that Claude Code restored it. Ctrl+S, `/effort` and Enter go in one write, and the arrow and `s` in a second write once the slider is on screen. Arrow keys are sent as key records, never as escape sequences. The agent waits until the prompt box has stopped changing before it sends, because keys typed at the PC while the slider is open are lost. If a stash already exists (the "stashed" marker), or the agent cannot tell what state the prompt box is in, the change is not sent and the island says "Not changed". How long the box must be still is not yet decided.

Usage figures (Claude Code)
- **U-1** The PC agent reads the usage figures that Claude Code passes to a status-line command: for the five-hour and seven-day windows, the percentage used and when the window resets (`rate_limits` in the status line's input). It sends the phone the latest figures when they change, for the island to show (K-13).
- **U-2** The figures exist only for Pro and Max subscribers, only after a session's first reply, and a window is dropped once it resets, so the island shows only figures that are present. A bug report against Claude Code 2.1.96 (anthropics/claude-code issue 45133) says the field was missing; whether that is fixed is not known. Not tested.
- **U-3** Installing the status line follows N-4: if the user already has a status-line command, the agent keeps it working rather than replacing it, and uninstalling restores the original. How it keeps it working is not decided.

Session commands (asked by the user, 2026-12-03, from S1-3)
- **SC-1** A Compact key and a Clear key run the selected session's own commands to compact or clear its conversation: `/compact` and `/clear` in Claude Code, and the nearest equivalent in other agents where one exists.
- **SC-2** They are delivered by typing into the session's console, as the effort wheel is (E-5, E-7, including keeping a draft safe). Not tested for these commands; this widens open decision 5.
- **SC-3** Clear throws the conversation away, so it asks first: the island says what will happen, and a second press of Clear within about 3 seconds confirms. Proposed, not yet chosen by the user.
- **SC-4** Both keys are unlit, and do nothing, in the cases where the wheel is (E-6). They are added and placed in layout mode (K-6); whether they are on the default deck is not decided.

### Release 3: voice

- **V-1** Holding the Redirect key records speech, and the phone transcribes it on the device. No audio or text goes to any server. A phone that cannot recognise speech on the device says so and does not fall back to Apple's servers; the web has no voice for the same reason. The first hold asks for the microphone and speech permissions and does not listen. Recognition is in US English for now (handoff T16).
- **V-2** The transcript is shown in the island before anything is sent. The Send key delivers it; the Cancel key discards it; holding Redirect again replaces it.
- **V-3** While a permission request is showing, the spoken reply is sent with a denial, so the agent learns what to do instead.
- **V-4** With no request waiting, the spoken reply goes to the selected session if it is working: it is queued and handed to the agent when its current turn ends. A second one in the same turn is added to the first, one per line; it never replaces it (2026-12-03: a replaced follow-up was lost). The row shows that a follow-up is waiting, and it can be cancelled. A session that is already idle cannot receive one; the phone says so. It is cancelled with the Cancel key while that session's view is open (handoff T13).
- **V-7** Project and file names from the session's folder are given to the recogniser as hint phrases, to improve accuracy on technical words. The PC sends them with each session: the project's name, the names in the top level of its folder, and the files the session has edited or read, at most 100, with extensions dropped and hyphens and underscores read as spaces ("product-brief.md" becomes "product brief").
- **V-5** The app has no on-screen keyboard. A transcript is corrected by recording again, or the reply is typed on the PC.
- **V-6** Transcripts are not stored on the phone or the PC after they are sent or cancelled.

Saved-reply keys (depend on the Redirect, Cancel, and Send group)
- **R-1** Up to two saved-reply keys can be added in layout mode. Each holds one reply. The reply and its legend (at most two short words) are written on the PC, in a Saved Replies section of the PC agent's window, and a change reaches the phone at once. Until that window exists, they are written in `~/.deck/replies.json` on the PC, which the agent creates with two defaults and watches (T15). The phone cannot edit either, because it has no keyboard. The legend does not change during use (K-2).
- **R-2** Pressing a saved-reply key sends nothing. It puts the reply's text in the island, as a transcript is shown (V-2). The Send key delivers it and the Cancel key discards it.
- **R-3** A saved reply is delivered exactly as a spoken one: with a denial while a request is showing (V-3), or queued for the end of the turn when the selected session is working (V-4). It has the same limit: a session that is already idle cannot receive one.
- **R-4** A saved-reply key is unlit whenever Redirect would do nothing. Removing the Redirect, Cancel, and Send group removes the saved-reply keys with it.
- **R-5** Saved replies are stored on the PC and are not covered by V-6. They need no speech recognition, so they do not depend on the Apple developer account.

### Release 4: more agents

- **A-10** The strip supports Codex, Cursor, and Gemini (through Antigravity, its replacement), each through its own adapter, in that order. Codex comes first because its hook has the same shape as Claude Code's. Open-source and self-hosted agents are out of scope.
- **A-13** For Cursor and Antigravity, whose hooks fire before every call, the deck passes read-only and already-allowed calls silently and holds the rest for the phone. The rule is visible and editable on the PC, and the hook is set to block, not pass, if the deck cannot be reached.
- **A-11** Every running session is its own bot, like a team of bots each with its own job (the user, 2026-12-03). Each property of a bot has one job. **The character says which session:** each bot is a small clay creature, and a session gets its character when it starts: one of six body colours and a set of parts, one hair or hat (mohawk, beanie, sprout, tuft, bowl cut, antenna, bun, cap, horns), a nose, ears or none, and an extra or none (moustache, freckles, chunky specs a size too big, sitting crooked, a monocle, bow tie; most bots have none, and about half have no ears), plus a hair colour (ink, cream, ginger, yellow or lilac, never close to the body colour; brows and moustache share it) and its own head shape (round, pear, egg, a rounded block or a wide bean) and proportions (head width and height, eye size, spacing and height, sometimes one eye a little smaller, brow thickness and length, nose size), all dealt at random. No two running bots share a colour or a hair or hat, and a session keeps its character until it ends. Every part is the same handmade clay: lumpy outlines, a faint grain, a few thumb dents, lit from the same side, no drawn lines (the user, 2026-12-03: one piece, not polished). **The eyes and brows say the state,** the same on every character, with the eyes leading: Idle, asleep, closed drooping eyes, low brows, a slow breath, Zs drifting up and the bot clearly greyed out; Thinking, a raised-brow face: one eye squinted nearly half shut with only a sliver of pupil under the lid, the other wide, both looking up into a corner; Running, heavy level half-lids over eyes looking down, as if reading; Needs approval, wide eyes and raised brows, a jump and a double blink; Finished, happy closed eyes and blush, held; Error, worried: lids a little down and slanted, pupils looking down, under thick, dark brow ridges (a darker shade of the body) curved into a U with the inner ends raised, and every few seconds a slow sigh: a breath in, then the body sinks a little into the ground, holds, and recovers; no tears (the user, 2026-12-03: crying does not suit a professional tool). Only Needs approval moves the body; the others hold still apart from the eyes, so the island is calm and the one that needs you stands out (the user, 2026-12-03). Open eyes blink now and then. Each state must read at 32 points, so Thinking, Running and Error differ by shape (a squint, level half-lids, slanted lids under dark brows); small pupils in wide eyes read as frightened and are not used for Error (the user, 2026-12-03), not by small details. A new session's bot pops in: it scales up from nothing, just past full size, and settles, in under a third of a second; when a session ends its bot pops out as quickly, with a squish and a jiggle like a boba pearl before it shrinks away. There are no separate brows (they looked like they were floating): each eye sits in a socket rim of darker body clay, an eyelid in the rim colour comes down over it, and a ridge of body clay bulges above it, drawn over the rim and pressing the top of the socket into its own curve, so the ridge shapes the eye. The eyes, rims and ridges are drawn over any hair or hat. The lid's height and slant and the ridge's tilt carry what brows would (half-lidded and calm when Running, when Thinking, the face plays out every few seconds from neutral: one brow ridge lifts as that eye opens wide, the other lid narrows and the eyes roll up to the side, then it relaxes, lids up when Needs approval, dark worried brow ridges for Error, shut lids when Asleep or Finished), and a blink is the lid sweeping down (the user, 2026-12-03, after a reference with a brow ridge and eyelids). Pupils are the same size in both eyes: small when calm (Thinking, Running, Error), bigger when Needs approval opens the eyes wide. **The provider and model are not shown** in the rows: which company's agent runs a session does not matter at a glance. Rows show the bot at 32 points. The bots must stay cheap to show (the user, 2026-12-03: Deck is an accessory and must not be CPU-heavy): a bot's frames are drawn once per character and state, and its motion only moves and fades those still frames, with nothing redrawn per frame. Board: design/brand/clay-bots.html; drawing: design/brand/clay.js. The bots replaced the agents' real logos (chosen 2026-11-14), which also removes their trademark question. Earlier looks (keycap silhouettes with faces, dice and pip faces, pixel sprites, origami) were tried and set aside on 2026-12-03. Rows and sessions from different agents behave the same way (A-3 to A-8, V-3, V-4) wherever the agent's interface allows it.
- **A-12** Agents are connected and removed one by one on the PC; A-1's rules (back up, never overwrite, remove cleanly) apply to each.

Release 4 is the end of the core product.

## Stretch goals

None of these start until Releases 1 to 4 are in daily use.

### Rules for admitting a stretch goal

1. **No server run by the project.**
2. **It stays a deck.** Nothing that shows the conversation or the PC screen, and no keyboard.
3. **One at a time,** each shippable alone.
4. **It reuses what exists.**

### S1: agent action keys

- **S1-1** A Stop key interrupts the selected session.
- **S1-2** Moved into Release 3 on 2026-11-13 as the saved-reply keys (R-1 to R-5).
- **S1-3** A key runs a slash command, such as `/compact`. Compact and Clear moved into Release 2 as SC-1 to SC-4 on 2026-12-03.

Scope: research found no documented way to stop or message an interactive session from outside, other than the end-of-turn follow-up in V-4. S1-1 and S1-3 would have to type into the session's console. That route was tested for effort only (see Feasibility) and does not need window focus; it has not been tested for stopping a session or for other commands.

### S2: model switching

- **S2-1** A Model key cycles the selected session to its next model. The current model is shown in the island, not on the key.

Effort moved out of this stretch goal on 2026-11-13 and is now the wheel in E-1 to E-7.

Scope: research found no documented way for an outside program to change the model of a session the person started, so this would type `/model` into the session's console, the same route as the effort wheel. That route has not been tested for `/model`. It is likely to break across agent updates.

### S3: HAPI connection

- **S3-1** The PC agent can connect to a HAPI hub as a client, on this PC or at an address the user enters.
- **S3-2** Sessions the hub knows about, on any machine, appear as tiles with the same states.
- **S3-3** A pending permission request from the hub can be answered from a tile, with the same safety rules as A-4 to A-6.
- **S3-4** Tiles are marked with their machine when it is not this PC.
- **S3-5** The agent checks the hub's protocol version on connect and turns the connection off with a clear message if it does not match.
- **S3-6** HAPI stays optional.

How it fits: the phone still talks only to the PC agent over local Wi-Fi; the PC agent talks to the hub. The user must install HAPI and start sessions through it (`hapi claude`).

Checked: HAPI publishes a client contract for "any other non-web client", with a protocol version and endpoints for listing sessions with pending requests, sending messages, and aborting. Not checked: the exact endpoint for answering a permission request.

Licence: HAPI is AGPL-3.0. Talking to a hub over its network interface is using it, not copying it. This is not legal advice.

### S4: touchpad mode

- **S4-1** A mode that turns the screen into a pointer and scroll surface, for a PC connected to a TV or for presenting.

Scope: for a different situation than the core product. It brings back gesture injection and the admin-window limit, so it needs its own spike.

### S5: Android phone

- **S5-1** The same app runs on Android with the same features.

### S7: alerts on a locked phone

- **S7-1** A waiting agent is visible on the lock screen. Ship only if a route exists that needs no server run by the project. K-12's Live Activity is that surface; what is missing is updating it while Deck is suspended. Apple's push service can be called directly from the PC agent with a key from the user's Apple Developer account, which needs no project server. Not yet tried.

### Considered and left out

- **A phone keyboard.** Replaced by voice, on purpose.
- **Launcher and hotkey keys, and app icons on keys.** Cut on 2026-11-12. With them went the signed agent for administrator windows (formerly S6).
- **Our own remote deck and Linux agent.** Replaced by the HAPI connection in S3.
- **Mac or Linux as the main PC.**
- **Reading the conversation, and screen viewing.**

## Non-functional requirements

- **N-1 Cost:** nothing to run. No servers, accounts, analytics, or subscriptions. The one cost is Apple's developer fee, from Release 3 on.
- **N-2 Speed:** a request appears on the phone, and an answer reaches the agent, without a wait you notice on home Wi-Fi; the measured target is set in the spike.
- **N-3 Privacy:** nothing leaves the local network; speech is transcribed on the phone; commands and transcripts are not stored.
- **N-4 Safety:** the hook installers never overwrite a user's existing hooks, and uninstalling restores the original file.
- **N-5 Look:** the number keys are Liquid Glass in the "clear" style tinted 25% black, over a coloured glow when lit; the other keys are matte, like a Mac keyboard's keys: nearly flat dark grey with no gloss and only a faint edge, and Allow is the same matte finish in blue (chosen by the user on 2026-11-13 over bead-blasted aluminium and a PBT mechanical keycap; the earlier glossy gradient read as glass). Under the glass the glow is softer than the mockup's, 0.7 as strong and centred on the key, and a pale face sits under the glass so an unlit key is grey rather than black (both chosen by the user from phone screenshots, 2026-11-13; the glass otherwise spreads the glow across the whole cap) (chosen by the user on 2026-11-13 from samples on the phone, handoff T5). The tint keeps the clear glass's glossy, heavy look while giving the legend a darker backdrop; untinted clear glass let the glow wash out the legend. Runner-up: "regular" glass, cleaner and easier to read but more milky; a Skia-drawn blur came after. This goes beyond Apple's advice to keep Liquid Glass to floating controls, on purpose: the deck is meant to look like glass keycaps. Liquid Glass needs iOS 26 or later; what older iPhones and Android (S5) show instead is not decided. One tinted primary action per screen, and status never shown by colour alone.

## Open decisions

1. **Landscape or portrait.** Landscape came from the touchpad. A deck beside a keyboard may read better in portrait.
2. **Open source, and under which licence.**
3. **Apple's $99 a year: decided 2026-11-12.** Pay when Release 3 (voice) starts. Releases 1 and 2 are built and used free in Expo Go. Keyboard dictation was rejected because it breaks the no-keyboard rule. Updated 2026-11-13: the user will pay now and use development builds from the start, so the speech library is installed from day one; Expo Go is used only until the account is active. Updated 2026-11-13 (later): the account is active, the bundle identifier is `dev.amoghmade.agentconsole`, and the first development build runs on the iPhone.
4. **The name.**
5. **How far to use console typing.** It is approved for the effort wheel, and asked for Compact and Clear (SC-2). The same route might also stop a session, switch model, or send a follow-up to an idle session, which this brief still lists as not possible (see "What it cannot do", V-4, S1, S2). None of those is tested or decided.
6. **Effort on other agents.** E-1 to E-7 cover Claude Code. Whether Codex, Cursor, and Antigravity have an effort setting that can be changed the same way is not researched.
7. **A key-material setting (idea, not a requirement).** The user suggested on 2026-11-13 a theme option to switch the keys between tinted clear glass, regular glass, and the plainer Skia look. Not scheduled; it would need to pass the stretch-goal rules first.
8. **Onboarding on the PC (idea from the user, 2026-12-03).** First run happens in the desktop tray app, not on the phone: sign in, then connect each agent (Claude Code first: find it and install the hooks with the user's consent, N-4), then pair the phone. The phone app only pairs. Open: what "sign in" signs in to, since N-1 rules out Deck accounts and servers; signing in to each agent's own account is one reading.
9. **Usage across several agents (raised by the user, 2026-12-03).** Limits are per agent account and differ: Claude Code has five-hour and weekly windows; Codex reports five-hour and weekly windows (the five-hour one was reportedly lifted for some plans in 2026); Antigravity is reported to use five-hour windows under a weekly cap; Cursor meters a monthly pool. Not checked against each vendor's own pages. How the island shows them (for the selected session's agent, or the closest limit across all) is not decided.
10. **The bots' key lights (A-11, A-3).** Proposed, not chosen: each session's number key glows in its bot's colour, and the light's rhythm shows the state (dim, breathing, steady, blinking, flickering) instead of A-3's state colours, so the key and the bot match at a glance. Shown on design/brand/clay-bots.html and in design/render/deck3d.html. Also open: whether a bot's parts could come from its job (tests, docs, a fix) rather than being handed out at random.
