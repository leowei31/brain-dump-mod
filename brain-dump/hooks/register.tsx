import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const USER_ORIGINS = ['composer', 'sdk', 'bridge', 'unclassified']

// True while the next message is to be treated as a brain dump. Sending that message turns it off again.
const isArmed = atom({ plugin: 'brain-dump', key: 'isArmed' } as const, false)

const wrap = (raw: string) => `You are a prompt-engineering partner. The text in <brain_dump> is a raw voice transcript, so expect filler words, false starts, repetition, mis-heard words and jumping between topics. Do NOT carry out the task yet. Work in three phases.

PHASE 1 - Understand
Silently extract: the real goal, the deliverable, any context, constraints and preferences stated, and what is ambiguous or missing. Where the transcript looks mis-heard (names, technical terms), read the project for the likely correct term before asking.

PHASE 2 - Clarify
Use the AskUserQuestion tool to ask the 3 to 6 questions whose answers would most change the final prompt. Batch them in one call. Offer concrete options with your recommended one first. Skip anything you can infer or look up in the codebase. Ask nothing the dump already answered.

PHASE 3 - Rewrite
After I answer, produce one final prompt in a fenced block using this framework, omitting sections that do not apply:
- Role: who the model should act as
- Context: background, project facts, why this matters
- Task: the goal in one or two precise sentences
- Inputs: files, data and links to use
- Constraints: must / must not, style, scope limits, tools allowed
- Steps: the approach, only if order matters
- Output format: exactly what to return and how
- Success criteria: how to tell it is done and correct
- Assumptions: anything you decided without confirmation, flagged for me to veto

Write it in clear, direct, specific language, in my voice, with no filler. Then ask whether to run it, edit it, or save it. Only execute after I say go.

<brain_dump>
${raw.trim()}
</brain_dump>`

export const register: Register = on => {
  let isRegistered = false

  on('session.start', async ($, e, next) => {
    if (!isRegistered) {
      isRegistered = true
      await $.command.register({
        name: 'dump',
        description: 'Turn brain dump on or off for your next message',
        argumentHint: '[on | off]',
      })
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    // A mod enabled mid-session never sees session.start, so register on first draw too.
    if (!isRegistered) {
      isRegistered = true
      await $.command.register({
        name: 'dump',
        description: 'Turn brain dump on or off for your next message',
        argumentHint: '[on | off]',
      })
    }

    if (e.props.hasSurvey) {
      return next(e)
    }

    const { Box, Button, Text } = $.ui.resolve(e)
    const armed = await read($, isArmed)

    return (
      <Box gap={1}>
        <Button
          key="toggle"
          hotkey="b"
          label={armed ? 'Brain dump: on' : 'Brain dump: off'}
          variant={armed ? 'primary' : 'secondary'}
          onPress={() => update($, isArmed, current => !current)}
        />
        {armed && <Text dimColor>for your next message only</Text>}
      </Box>
    )
  })

  on('command.run', { command: 'dump' }, async ($, e) => {
    const arg = e.args.trim()

    if (arg !== '' && arg !== 'on' && arg !== 'off') {
      return { text: 'Use /dump, /dump on or /dump off, or press the Brain dump button. Then send your message.' }
    }

    const armed = arg === '' ? !(await read($, isArmed)) : arg === 'on'
    await update($, isArmed, () => armed)

    return { text: armed ? 'Brain dump on for your next message.' : 'Brain dump off.' }
  })

  on('prompt.submit', async ($, e, next) => {
    // The desktop app delivers the person's text as sdk, bridge or unclassified, not only composer.
    const kind = e.origin?.kind
    const isUser = kind === undefined || USER_ORIGINS.includes(kind)

    if (e.command || e.isMeta || !isUser || !(await read($, isArmed))) {
      return next(e)
    }

    await update($, isArmed, () => false)

    return next({ ...e, text: wrap(e.text) })
  })
}
