/**
 * Test-only client roster of the assembled viewer page.
 *
 * A served viewer page is the owner's own Web shell with the owner's client plugins; this roster is the
 * subset the viewer page specs need: the wire plugin, the Gateway, remote access, the Session/Workspace controllers,
 * Session status, the menu service, presentation plugins, and the Liveshare `./client` face, which mounts the viewer
 * surfaces when the carrier names a share. Every row is the package's own `/client` face registered as a module-table
 * factory. It must be imported only after {@link prepareViewerRemoteFaces} answered the generated
 * `/remote` faces these plugins import.
 *
 * @module @musenli/arbor-experimental-liveshare/tests/viewer-page-roster
 */

import * as apiGateway from '@musenli/arbor-api-gateway/client'
import * as apiRemoteAccess from '@musenli/arbor-api-remote-access/client'
import * as apiRemotes from '@musenli/arbor-api-remotes/client'
import * as apiSessionController from '@musenli/arbor-api-session-controller/client'
import * as apiWorkspaceController from '@musenli/arbor-api-workspace-controller/client'
import * as clientConnection from '@musenli/arbor-client-connection/client'
import * as clientFileUpload from '@musenli/arbor-client-file-upload/client'
import * as clientLocale from '@musenli/arbor-client-locale/client'
import * as clientModules from '@musenli/arbor-client-modules/client'
import * as clientResources from '@musenli/arbor-client-resources/client'
import * as clientShortcuts from '@musenli/arbor-client-shortcuts/client'
import * as uiAttachment from '@musenli/arbor-client-ui-attachment/client'
import * as uiChat from '@musenli/arbor-client-ui-chat/client'
import * as uiContextMenu from '@musenli/arbor-client-ui-context-menu/client'
import * as uiConversation from '@musenli/arbor-client-ui-conversation/client'
import * as uiDeliverables from '@musenli/arbor-client-ui-deliverables/client'
import * as uiFileDrag from '@musenli/arbor-client-ui-file-drag/client'
import * as uiLayout from '@musenli/arbor-client-ui-layout/client'
import * as uiRenderer from '@musenli/arbor-client-ui-renderer/client'
import * as uiResponsive from '@musenli/arbor-client-ui-responsive/client'
import * as uiSession from '@musenli/arbor-client-ui-session/client'
import * as uiSessionStatus from '@musenli/arbor-client-ui-session-status/client'
import * as uiSettings from '@musenli/arbor-client-ui-settings/client'
import * as uiSidebar from '@musenli/arbor-client-ui-sidebar/client'
import * as uiSidebarRight from '@musenli/arbor-client-ui-sidebar-right/client'
import * as uiTheme from '@musenli/arbor-client-ui-theme/client'
import * as uiTool from '@musenli/arbor-client-ui-tool/client'
import * as uiTrajectory from '@musenli/arbor-client-ui-trajectory/client'
import * as uiWorkspace from '@musenli/arbor-client-ui-workspace/client'
import * as typertRegistry from '@musenli/arbor-typert-registry/client'
import * as liveshare from '../src/client/index.ts'

/** One module-table row: the entry id the Loader creates, and that plugin's client exports. */
export interface ViewerPageRosterRow {
  readonly id: string
  readonly exports: Readonly<Record<string, unknown>>
}

/** Entry id of the module-system bootstrap whose exports the facade hands to the module system. */
export const VIEWER_PAGE_BOOTSTRAP_ID = '@musenli/arbor-client-modules'

/** The viewer page roster; Cordis composes these entries by service injection, so order is irrelevant. */
export const VIEWER_PAGE_ROSTER: readonly ViewerPageRosterRow[] = [
  { id: '@musenli/arbor-typert-registry', exports: typertRegistry },
  { id: '@musenli/arbor-experimental-liveshare', exports: liveshare },
  { id: VIEWER_PAGE_BOOTSTRAP_ID, exports: clientModules },
  { id: '@musenli/arbor-client-connection', exports: clientConnection },
  { id: '@musenli/arbor-api-gateway', exports: apiGateway },
  { id: '@musenli/arbor-api-remote-access', exports: apiRemoteAccess },
  { id: '@musenli/arbor-api-remotes', exports: apiRemotes },
  { id: '@musenli/arbor-api-session-controller', exports: apiSessionController },
  { id: '@musenli/arbor-api-workspace-controller', exports: apiWorkspaceController },
  { id: '@musenli/arbor-client-file-upload', exports: clientFileUpload },
  { id: '@musenli/arbor-client-locale', exports: clientLocale },
  { id: '@musenli/arbor-client-resources', exports: clientResources },
  { id: '@musenli/arbor-client-shortcuts', exports: clientShortcuts },
  { id: '@musenli/arbor-client-ui-renderer', exports: uiRenderer },
  { id: '@musenli/arbor-client-ui-theme', exports: uiTheme },
  { id: '@musenli/arbor-client-ui-settings', exports: uiSettings },
  { id: '@musenli/arbor-client-ui-layout', exports: uiLayout },
  { id: '@musenli/arbor-client-ui-responsive', exports: uiResponsive },
  { id: '@musenli/arbor-client-ui-session', exports: uiSession },
  { id: '@musenli/arbor-client-ui-session-status', exports: uiSessionStatus },
  { id: '@musenli/arbor-client-ui-sidebar', exports: uiSidebar },
  { id: '@musenli/arbor-client-ui-conversation', exports: uiConversation },
  { id: '@musenli/arbor-client-ui-chat', exports: uiChat },
  { id: '@musenli/arbor-client-ui-context-menu', exports: uiContextMenu },
  { id: '@musenli/arbor-client-ui-tool', exports: uiTool },
  { id: '@musenli/arbor-client-ui-attachment', exports: uiAttachment },
  { id: '@musenli/arbor-client-ui-file-drag', exports: uiFileDrag },
  { id: '@musenli/arbor-client-ui-sidebar-right', exports: uiSidebarRight },
  { id: '@musenli/arbor-client-ui-trajectory', exports: uiTrajectory },
  { id: '@musenli/arbor-client-ui-deliverables', exports: uiDeliverables },
  { id: '@musenli/arbor-client-ui-workspace', exports: uiWorkspace },
]
