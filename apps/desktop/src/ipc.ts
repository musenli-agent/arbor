import type { DesktopFileActions } from '@musenli/arbor-client-ui-file-actions/types'
/** Typed preload operations exposed only by the Electron shell. */

export type { DesktopChannelState, DesktopChannelChangeResult } from '@musenli/arbor-client-ui-settings-general/types'
import type { DesktopChannelBridge, DesktopChannelState } from '@musenli/arbor-client-ui-settings-general/types'
import type { DesktopKeyboardApi, DesktopShortcutsApi } from '@musenli/arbor-client-shortcuts/protocol'
import type { IpcMainInvokeEvent } from 'electron'
import type { DesktopBrowserBridge } from '@musenli/arbor-client-ui-sidebar-browser/types'
import type { DesktopFileDrag } from '@musenli/arbor-util-file-drag'
import type { SharedTextureClientExport } from '@musenli/arbor-shared-texture/types'

/** IPC channel names kept private to the desktop application bundle. */
export const DESKTOP_IPC = {
  fileSave: 'arbor-desktop:file-save',
  clipboardImageRead: 'arbor-desktop:clipboard-image-read',
  shortcutsInput: 'arbor-desktop:shortcuts-input',
  shortcutsCloseWindow: 'arbor-desktop:shortcuts-close-window',
  shortcutsGet: 'arbor-desktop:shortcuts-get',
  shortcutsEdit: 'arbor-desktop:shortcuts-edit',
  shortcutsChanged: 'arbor-desktop:shortcuts-changed',
  shortcutsRecording: 'arbor-desktop:shortcuts-recording',
  boot: 'arbor-desktop:boot',
  enterWorkspace: 'arbor-desktop:enter-workspace',
  onboardingActive: 'arbor-desktop:onboarding-active',
  onboardingApiKey: 'arbor-desktop:onboarding-api-key',
  bootFailed: 'arbor-desktop:boot-failed',
  browserAcquire: 'arbor-desktop:browser-acquire',
  browserRelease: 'arbor-desktop:browser-release',
  browserOpenRequested: 'arbor-desktop:browser-open-requested',
  directoryPick: 'arbor-desktop:directory-pick',
  fileDragPrepare: 'arbor-desktop:file-drag-prepare',
  fileDragCancel: 'arbor-desktop:file-drag-cancel',
  fileDragStart: 'arbor-desktop:file-drag-start',
  fileDragRelease: 'arbor-desktop:file-drag-release',
  deviceInfo: 'arbor-desktop:device-info',
  localeBootstrap: 'arbor-desktop:locale-bootstrap',
  localeChanged: 'arbor-desktop:locale-changed',
  updatesChannelGet: 'arbor-desktop:updates-channel-get',
  updatesChannelSet: 'arbor-desktop:updates-channel-set',
  updatesChannelUnlock: 'arbor-desktop:updates-channel-unlock',
  updatesChannelChanged: 'arbor-desktop:updates-channel-changed',
  updatesStatus: 'arbor-desktop:updates-status',
  updatesOpen: 'arbor-desktop:updates-open',
  updatesPresentation: 'arbor-desktop:updates-presentation',
  nativeThemeSet: 'arbor-desktop:native-theme-set',
  windowFullscreen: 'arbor-desktop:window-fullscreen',
  windowsAppearance: 'arbor-desktop:windows-appearance',
  linuxMaximized: 'arbor-desktop:linux-maximized',
  linuxCaption: 'arbor-desktop:linux-caption',
  windowsMenu: 'arbor-desktop:windows-menu',
  terminalSelectAll: 'arbor-desktop:terminal-select-all',
  sharedTexture: 'arbor-desktop:shared-texture',
  sharedTextureImported: 'arbor-desktop:shared-texture-imported',
  sharedTextureReleased: 'arbor-desktop:shared-texture-released',
} as const

/** Desktop release update state rendered by desktop-owned UI. */
export type DesktopUpdatePreparationFailureKind = 'stop-failed' | 'tasks-unavailable' | 'fullscreen-timeout'

export interface DesktopUpdateState {
  readonly phase: 'idle' | 'checking' | 'available' | 'downloading' | 'verifying' | 'installing' | 'ready' | 'error'
  readonly version?: string
  readonly message?: string
  /** Main-owned diagnostics without subprocess output or credentials; hidden until expanded. */
  readonly technicalDetails?: string
  readonly percent?: number
  readonly failedOperation?: 'check' | 'download' | 'install' | 'configuration'
  /** Main-owned preparation cause; UI wording is selected by the active locale. */
  readonly preparationFailure?: DesktopUpdatePreparationFailureKind
  /** Current filesystem failure, independent of previous cache cleanup attempts. */
  readonly downloadFailure?: 'space' | 'permission' | 'busy'
}

/** Classified failure copy selected by the Web locale without exposing raw updater diagnostics. */
export type DesktopUpdateFailureKind =
  | 'configuration'
  | 'check'
  | 'check-network'
  | 'download'
  | 'download-network'
  | 'download-space'
  | 'download-permission'
  | 'download-busy'
  | 'install'
  | 'install-network'
  | 'stop-failed'
  | 'tasks-unavailable'
  | 'fullscreen-timeout'

/** Semantic status content; actions open main-process confirmation dialogs only. */
export interface DesktopUpdatePresentation {
  readonly phase: DesktopUpdateState['phase']
  readonly version?: string
  readonly percent?: number
  readonly failure?: DesktopUpdateFailureKind
  readonly configurationError?: DesktopChannelState['error']
}

/** Product documents cannot supply update versions, package URLs, or installation authorization. */
export interface DshDesktopProductApi {
  readonly fileActions: DesktopFileActions
  readonly protocolVersion: 1
  readonly browser: DesktopBrowserBridge
  readonly fileDrag: DesktopFileDrag
  readonly keyboard: DesktopKeyboardApi
  readonly shortcuts: DesktopShortcutsApi
  /**
   * Local machine description for the feedback questionnaire.
   * @returns `name=value` fields separated by `; `, with no hostname, user name, or serial number.
   */
  deviceInfo(): Promise<string>
  /**
   * Textures the Desktop Host presents in this window; see {@link SharedTextureClientExport}. Desktop-internal: frame
   * forwarding consumes it for the document's whole life, so plugins use frame forwarding instead.
   */
  readonly textures: SharedTextureClientExport
  readonly updates: {
    readonly channels: DesktopChannelBridge
    status(): Promise<DesktopUpdatePresentation>
    open(): Promise<void>
    subscribe(listener: (state: DesktopUpdatePresentation) => void): () => void
  }
}

/** Scheme of Desktop-owned application documents. */
export const SCHEME = 'arbor-app'

/**
 * Reject IPC outside the allowed Desktop document origins.
 * @param event - IPC caller whose frame URL supplies the origin.
 * @param hostnames - Desktop document hosts allowed for this operation.
 */
export function assertDesktopSender(event: IpcMainInvokeEvent, hostnames: readonly string[]): void {
  const senderFrame = event.senderFrame
  if (senderFrame === null) throw new Error('arbor desktop: rejected IPC without a sender frame')
  const url = new URL(senderFrame.url)
  if (url.protocol !== `${SCHEME}:` || !hostnames.includes(url.hostname)) {
    throw new Error('arbor desktop: rejected IPC from an unowned renderer')
  }
}
