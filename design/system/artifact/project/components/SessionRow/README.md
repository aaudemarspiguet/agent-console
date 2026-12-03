# SessionRow

A session row on the island's list: the bot and one line of text.

Provide the session's state and its words. A running row shows only its current step, in -ing form, one line ("Editing nightly.ts"); a thinking row says "Thinking"; a waiting row shows "Asking to <action>"; a row at rest says its state: "Idle", "Finished" or "Errored". The title shows in the session's header.

- Rows sort: waiting, working, finished and error, asleep, unassigned.
- Asleep rows use `island-text-secondary` at weight 500. An unassigned row has a 32-point dashed ring and "Press <n> to start one".
- No row numbers: the bot's colour is its key's light.
