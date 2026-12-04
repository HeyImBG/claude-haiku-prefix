# haiku-prefix

A Claude Code mod that sends a single turn to Haiku when your message starts with `h:`.

Simple questions do not need the session's main model. Without this mod, routing them to a cheaper model means the main model reads the message first and then hands it off, so you pay twice. With `h:`, the request goes straight to Haiku, and the next turn goes back to the session model on its own.

## Usage

```
h: what does `git rebase --onto` do?
```

- The mod removes the `h:` prefix (case-insensitive) before the model sees the message.
- Every model request in that turn goes to `haiku`. The status line shows `⚡ haiku` while it runs.
- The next message without the prefix runs on the session model again.
- Slash commands and subagents are not affected.
- The mod adds a short hidden note to the turn so Haiku knows it is Haiku; otherwise it would believe the system prompt, which names the session model.

## Cost notes

- Prompt caches are per model. The Haiku turn reads the whole conversation without Haiku's cache, at Haiku prices.
- The main model's cache stays valid: the Haiku turn only appends messages, so when you return, the main model reads the old part at the cache-read price and pays full price only for the new messages (as long as the cache has not expired).

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install haiku-prefix --marketplace HeyImBG/claude-haiku-prefix
```

Answer `y` to add the marketplace, then choose a scope (user scope loads it in every new session).

From a shell:

```
claude plugin install haiku-prefix --marketplace HeyImBG/claude-haiku-prefix
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `HeyImBG/claude-haiku-prefix`, then Add plugin.

Requires a Claude Code version with mods (function hooks) and the `haiku` model alias (v2.1.309 or later). Tested on 2.1.336.

## License

MIT
