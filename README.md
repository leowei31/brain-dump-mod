# brain-dump

A Claude Code mod that turns a rambling voice brain dump into a clean, structured prompt.

You dictate with your own voice tool.
When you turn brain dump on, the mod wraps your next message so that Claude does not start the task right away.
Claude first asks a short batch of clarifying questions.
After you answer, it rewrites everything into one prompt with these sections: Role, Context, Task, Inputs, Constraints, Steps, Output format, Success criteria, Assumptions.
It only runs the prompt after you say go.

## Install

```
/plugin install brain-dump --marketplace leowei31/brain-dump-mod
```

Then start a new session.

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
It needs a Claude Code build that supports mods.
The button starts off in each new session.

To change the question style or the prompt framework, edit the `wrap` text in `brain-dump/hooks/register.tsx`.
