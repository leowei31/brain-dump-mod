import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'brain-dump',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 3,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 3 },
    view: {},
  },
} as const

const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const

const COMPOSER = { kind: 'composer' } as const

// Stands for the engine: every prompt that reaches it lands in the returned list.
const setup = async ($: any, on: any) => {
  const entered: string[] = []
  on('command.register', (_: any, e: any) => ({ value: { command: e.name } }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('prompt.submit', (_: any, e: any) => {
    entered.push(e.text)

    return { text: e.text }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  return entered
}

const send = ($: any, text: string, more: object = {}) =>
  $.prompt.submit({ text, wait: false, origin: COMPOSER, ...more })

const run = ($: any, args: string) =>
  $.command.run({ command: 'dump', args, origin: COMPOSER, presentation: { isFullscreen: false, columns: 80 } })

const isDump = (text: string | undefined) => text !== undefined && text.includes('<brain_dump>')

for (const surface of SURFACES) {
  test(`${surface}: the button marks one message, then turns itself off`, async ($, on) => {
    const entered = await setup($, on)
    const ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ key: 'toggle' }))?.text).toContain('Brain dump: off')

    await ui.press({ key: 'toggle' })
    expect((await ui.find({ key: 'toggle' }))?.text).toContain('Brain dump: on')

    await send($, 'um so I want a thing')
    expect(isDump(entered[0])).toBe(true)
    expect(entered[0]).toContain('um so I want a thing')
    expect((await ui.find({ key: 'toggle' }))?.text).toContain('Brain dump: off')

    await send($, 'the second option')
    await send($, 'go')
    expect(entered.slice(1)).toEqual(['the second option', 'go'])
    await ui.unmount()
  })

  test(`${surface}: pressing the button again turns it off`, async ($, on) => {
    const entered = await setup($, on)
    const ui = await $.ui.mount({ ...BAND, surface })
    await ui.press({ key: 'toggle' })
    await ui.press({ key: 'toggle' })
    await send($, 'fix the typo')
    expect(entered).toEqual(['fix the typo'])
    await ui.unmount()
  })
}

test('nothing is a brain dump unless it is toggled', async ($, on) => {
  const entered = await setup($, on)
  await send($, 'fix the typo')
  await send($, 'dump: the table to S3')
  expect(entered).toEqual(['fix the typo', 'dump: the table to S3'])
})

test('a slash command or a background notification does not use up the toggle', async ($, on) => {
  const entered = await setup($, on)
  await run($, 'on')
  await send($, '/status', { command: { name: 'status', args: '' } })
  await send($, 'a task finished', { origin: { kind: 'task-notification' } })
  expect(entered.some(isDump)).toBe(false)

  await send($, 'um so I want a thing')
  expect(isDump(entered[2])).toBe(true)
})

test('/dump toggles the same switch, and /dump on lasts one message', async ($, on) => {
  const entered = await setup($, on)
  expect((await run($, '')).text).toBe('Brain dump on for your next message.')
  expect((await run($, '')).text).toBe('Brain dump off.')
  expect((await run($, 'on')).text).toBe('Brain dump on for your next message.')
  await send($, 'um so I want a thing')
  await send($, 'go')
  expect(isDump(entered[0])).toBe(true)
  expect(entered[1]).toBe('go')
  expect((await run($, 'build me an app')).text).toContain('Use /dump')
})

// The desktop app and Remote Control deliver a person's message under an origin of their own.
for (const kind of ['composer', 'sdk', 'bridge', 'unclassified'] as const) {
  test(`a message from ${kind} is a brain dump only while toggled`, async ($, on) => {
    const entered = await setup($, on)
    await send($, 'before', { origin: { kind } })
    await run($, 'on')
    await send($, 'um so I want a thing', { origin: { kind } })
    await send($, 'go', { origin: { kind } })
    expect(entered.map(isDump)).toEqual([false, true, false])
  })
}
