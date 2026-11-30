export type IsArmed = boolean

declare module 'claude-code' {
  interface PluginState {
    'brain-dump': { isArmed: IsArmed }
  }
}
