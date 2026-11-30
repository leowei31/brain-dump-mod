# brain-dump

A Claude Code mod that turns a rambling voice brain dump into a clean, structured prompt.

You dictate with your own voice tool.
When you turn brain dump on, the mod wraps your next message so that Claude does not start the task right away.
Claude first asks a short batch of clarifying questions.
After you answer, it rewrites everything into one prompt with these sections: Role, Context, Task, Inputs, Constraints, Steps, Output format, Success criteria, Assumptions.
It only runs the prompt after you say go.

## Install

You need a recent Claude Code.
This version was tested on 2.1.330 and 2.1.332.
Check yours with `claude --version`.

From a shell:

```
claude plugin install brain-dump --marketplace leowei31/brain-dump-mod
```

Or at the prompt of a terminal session:

```
/plugin install brain-dump --marketplace leowei31/brain-dump-mod
```

Or in the desktop app, click + next to the prompt box, then Plugins, then Add marketplace with `leowei31/brain-dump-mod`, then Add plugin.

Then start a new session.
The terminal and the desktop app share installed mods, so you install once per computer.

An old Claude Code has no `claude plugin` command and reads those words as a prompt.
If that happens, update Claude Code first.
For an npm install, run `npm install -g @anthropic-ai/claude-code@latest`.

## Update

From a shell, run both commands:

```
claude plugin marketplace update leo-mods
claude plugin update brain-dump@leo-mods
```

Then start a new session.

The first command fetches the latest list of versions.
Without it, the second can say you are up to date when you are not.
Run them in a shell even if you use the desktop app.

`claude plugin list` shows the version you have.
`claude plugin uninstall brain-dump@leo-mods` removes the mod.

### Coming from 0.1

- `/dump on` now covers one message instead of every message until `/dump off`.
- Starting a message with `dump:` no longer makes it a brain dump.
- The button replaces the status line entry.

## Use

Press the `Brain dump: off` button above the prompt.
It changes to `Brain dump: on`, and your next message is treated as a brain dump.
Sending that message turns it off again, so your answers and your "go" are sent as you typed them.
Press the button again before sending to turn it off.

Nothing is a brain dump unless you turn it on.

The button works in the desktop app and in the terminal.
In the terminal, click it, or press `ctrl+x` then `tab` to reach it and `b` to press it.
`/dump` does the same as the button if you prefer to type, and `/dump on` and `/dump off` set it directly.

## Notes

The mod does not record audio.
It works on whatever your dictation tool types into the prompt box.
The button starts off in each new session.

To change the question style or the prompt framework, edit the `wrap` text in `brain-dump/hooks/register.tsx`.

## Development

Run these from the top folder of the repository:

- Run `claude --plugin-dir ./brain-dump` to try your working copy in a session.
- Run `claude plugin test ./brain-dump` to run the tests.
- Run `claude plugin validate ./brain-dump` to validate the manifest and the hooks module.

Raise `version` in `brain-dump/.claude-plugin/plugin.json` with every change to the mod.
Claude Code compares versions, so people who already have that version do not get the change.

## License

MIT.
See [LICENSE](LICENSE).
