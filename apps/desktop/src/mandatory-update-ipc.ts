/** Dependency-free IPC names shared with the sandboxed mandatory-update preload. */
export const MANDATORY_IPC = {
  status: 'arbor-desktop:mandatory-status', state: 'arbor-desktop:mandatory-state', action: 'arbor-desktop:mandatory-action',
} as const
