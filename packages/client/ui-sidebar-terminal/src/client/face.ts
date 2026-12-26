/** Injected terminal commands and keyed observable state. */
import type { WebTerminalId } from '@musenli/arbor-api-terminal-controller/types'
import type { TerminalView, TerminalViewState } from '@musenli/arbor-api-terminal-controller/client'
import type { HostObservable } from '@musenli/arbor-client-ui-slots/client'

/** The terminal's React-free model is resolved by sidebar occurrence. */
export interface TerminalInjected {
  /** @param key - sidebar occurrence key. @returns its terminal commands. */
  readonly view: (key: string) => TerminalView
  readonly keyedHooks: { readonly terminal: (key: string) => HostObservable<TerminalViewState> }
}


declare module '@musenli/arbor-client-ui-sidebar-right/client' {
  interface SidebarRightTabParamsMap {
    /** An existing Host terminal selected from the Session terminal list. */
    terminal: { terminalId: WebTerminalId } | { shellPath: string }
  }
}
