# Loadable Harness plugin packages

This file is GENERATED from workspace manifests (`scripts/gen-plugin-packages.ts`) and verified fresh by `pnpm run verify-plugin-packages` (part of `doc-sync`); do not edit it by hand.

Every package below exports a Cordis plugin that a bundle patch can name in a Loader row. `Config` marks packages whose row accepts a `config` mapping; read the mounted schema from `Config.listConfigs` through `cordis_inspect` (filter by `name`, then query the `entry` id) when available, otherwise from the package README. Packages under `experimental` are pre-stable.

## account

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-deepseek-account` | yes | Sign in to DeepSeek and manage account credentials and notifications |
| `@musenli/arbor-deepseek-auth` | no | DeepSeek request authentication (ctx.deepseekAuth): choose between the API key and the account sign-in for one DeepSeek API request and release its headers |
| `@musenli/arbor-deepseek-chat-import` | yes | Import DeepSeek chat exports as stored Sessions in a chosen Workspace |

## acp

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-acp` | yes | Automation-only Agent Client Protocol server for driving Arbor agents over JSON-RPC stdio |

## api

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-api-gateway` | yes | Typert Remote Host dispatcher and Client API endpoint |
| `@musenli/arbor-api-job-controller` | yes | Job Remote observation stream and the reference-counted client job-output service |
| `@musenli/arbor-api-remote-access` | no | Method-level Remote access control for non-owner Peers and the per-Peer access snapshot |
| `@musenli/arbor-api-remotes` | no | Remote BFF assembly for application-selected Host capabilities |
| `@musenli/arbor-api-session-controller` | yes | Session Remote commands, cold reads, and live control transport |
| `@musenli/arbor-api-settings-controller` | yes | Remote owner for the configuration surfaces over the settings-domain seams |
| `@musenli/arbor-api-terminal-controller` | yes | Session-owned interactive terminals with shell discovery, screen recovery and typed Remote control |
| `@musenli/arbor-api-workspace-controller` | yes | Workspace Remote commands and reconnect-safe state transport |
| `@musenli/arbor-api-workspace-files` | yes | Workspace file service and Client resource provider: bounded reads, directory listing, and live metadata over the workspaceFiles Remote namespace, plus verified native desktop opening over desktopFiles |

## attachment

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-attachment-local` | yes | Private content-addressed ARBOR_HOME attachment storage |

## boot

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-config-editor` | no | Persist plugin configuration through profile patches and Loader reconciliation |
| `@musenli/arbor-hmr` | yes | Coordinated module and profile configuration hot reload |
| `@musenli/arbor-plugin-manager` | yes | Current-profile plugin and bundle management shared by arbor CLI, Web and agent tools |
| `@musenli/arbor-plugin-market` | yes | Configured plugin market indexes for the Web Discover page and the plugin_market agent tool |
| `@musenli/arbor-remote-config` | yes | Periodic remote configuration retrieval with persistent validated snapshots |

## browser-use

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-browser-use` | no | Exclusive named browser-use provider registration |

## bundle

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-acp-app` | no | The arbor ACP profile bundle: automation-only JSON-RPC stdio and process lifecycle over arbor-base |
| `@musenli/arbor-headless` | yes | The arbor one-shot bundle: a direct core Agent/Session runner over arbor-base with no Host, HTTP, or browser layer |
| `@musenli/arbor-sdk-app` | yes | The arbor SDK profile bundle: stdio JSON-RPC serving and process lifecycle over arbor-base |
| `@musenli/arbor-web-app` | yes | The arbor browser-surface bundle: the web patch layer over arbor-base plus the runtime glue plugin (frontend dist serving, bash runtime variables, URL line) |

## client

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-client-config` | no | Types of browser-synced plugin configuration |
| `@musenli/arbor-client-connection` | yes | Authenticated RPC transport and generation lifecycle |
| `@musenli/arbor-client-file-upload` | no | Agent-scoped browser file upload, streaming intake, and staged receipt service |
| `@musenli/arbor-client-hmr` | yes | Web client graph and rebuilt-bundle delivery over an authenticated Remote stream |
| `@musenli/arbor-client-locale` | no | Locale plugin: Host-backed preference, extensible language catalog, browser fallback, and typed built-in dictionaries |
| `@musenli/arbor-client-modules` | no | Client module system, dual-face: node half composes the __ARBOR_BOOT__ entry graph (incremental arbor.client scan, bundle route, index tap, webPlugins service); browser half is the lazy-CJS module table the vendored cordis Loader consumes as its internal seam |
| `@musenli/arbor-client-product-analytics` | yes | Desktop product event collection and authenticated Host reporting |
| `@musenli/arbor-client-remote-connection` | yes | QR login, private login links, and owner-approved browser pairing |
| `@musenli/arbor-client-resources` | no | Unified client resource model: protocol-registered providers turn URL addresses into live values, consumed through the useResource global standard hook |
| `@musenli/arbor-client-script-realm` | no | Direct-reference script environments and Cordis-owned provider registration |
| `@musenli/arbor-client-script-realm-iframe` | no | Optional iframe ScriptRealm provider |
| `@musenli/arbor-client-shortcuts` | yes | Application keyboard command registry and physical-key routing |
| `@musenli/arbor-client-ui-account-notifications` | yes | Display account notifications and refresh localized content |
| `@musenli/arbor-client-ui-action-cards` | no | Action cards below completed answers: the shared card frame, kind bodies and the layer that hides the answer blocks offering them |
| `@musenli/arbor-client-ui-agent-preset` | no | Agent-preset surfaces: the default for later sessions, this session's seat, and the composition editor |
| `@musenli/arbor-client-ui-agent-team` | no | Web shared task board for a subagent tree |
| `@musenli/arbor-client-ui-approval` | no | Approval composer takeover over the scoped Remote Event waterfall |
| `@musenli/arbor-client-ui-attachment` | no | Dynamic attachment presentation plugin for conversation input, message-image, and trajectory image slots |
| `@musenli/arbor-client-ui-brand-official` | no | Official Arbor brand artwork and click-triggered home background |
| `@musenli/arbor-client-ui-chat` | no | Chat Conversation target, node definitions, renderers, and details surface |
| `@musenli/arbor-client-ui-code-viewer` | no | Read-only CodeMirror code viewer: provider of the `code.viewer` Component Factory with syntax highlighting, search, and copy |
| `@musenli/arbor-client-ui-commands` | no | Client command surface: global directory cache, '/' source, three command UI kinds, popupSelect registry |
| `@musenli/arbor-client-ui-connector-account` | no | Connector account surfaces: the Host registry CLI app plugins and MCP connectors register their accounts with, and the Plugins page section, title tag, activation prompt, and notices it serves over one Remote |
| `@musenli/arbor-client-ui-context-menu` | yes | Typed, plugin-extensible context menus with captured targets and shared Web presentation |
| `@musenli/arbor-client-ui-conversation` | no | Target-neutral Conversation assembly, shell, composer, queue, and view navigation |
| `@musenli/arbor-client-ui-creation-recommendations` | no | Body of the personalized page card: location choice, creation progress, Undo and Restore |
| `@musenli/arbor-client-ui-deliverables` | no | Changed-files card with per-file comparison tabs, delivery cards, and clickable final-response file references for Web |
| `@musenli/arbor-client-ui-device-info` | no | On-demand browser device information from User-Agent and browser APIs |
| `@musenli/arbor-client-ui-directory-picker-browse` | no | In-app directory browsing surface: provider of the `directory.browser.web` Component Factory, rendering the host's listing and creation primitives |
| `@musenli/arbor-client-ui-directory-picker-native` | no | Native directory-picker surface: provider of the `directory.browser.native` Component Factory, a renderless driver of the local Desktop or Host OS chooser |
| `@musenli/arbor-client-ui-dockkit` | no | Docking layout kit: split-tree engine with invertible operations, and the React components that render and drive it (zero cordis) |
| `@musenli/arbor-client-ui-entry-customization` | no | Customize plugin entries in the left sidebar, conversation views, and right sidebar, and quickly create new plugins. |
| `@musenli/arbor-client-ui-file-actions` | no | Original-file saving and image clipboard actions for Web and Desktop |
| `@musenli/arbor-client-ui-file-drag` | no | Application-owned file drag transfers and localized failure feedback |
| `@musenli/arbor-client-ui-goal` | no | Session goal surface: GoalBar docked above the composer, read from the goal session projection |
| `@musenli/arbor-client-ui-input-trigger` | no | Input trigger pipeline: '/' and '@' detection, candidate menu, pick routing to registered sources |
| `@musenli/arbor-client-ui-jobs` | no | Session panel background-job list with on-demand streaming record panels |
| `@musenli/arbor-client-ui-layout` | no | Shell plugin: three-column AppFrame with drag handles, ctx.layout viewing-state service (navigation + panels) |
| `@musenli/arbor-client-ui-message-feedback` | no | The Web feedback surface: per-message Like/Dislike in the assistant-message action strip and the feedback dialog behind both ratings and /feedback, backed by the messageFeedback and sessionFeedback Host Remotes |
| `@musenli/arbor-client-ui-model-selection` | no | Model selection over the shared model catalog, Session projection, and session.selectModel |
| `@musenli/arbor-client-ui-open-in-app` | no | Session application submenus and native opening controls for directories and previewed files |
| `@musenli/arbor-client-ui-permission-presets` | no | Permission surfaces: a new-session default in General settings and a current-session /permission popup over the permissions projection |
| `@musenli/arbor-client-ui-plan` | no | Plan mode controls, persistent transcript plan cards, and sidebar Markdown previews |
| `@musenli/arbor-client-ui-plugin-manager` | yes | Plugin management for the arbor web client: the sidebar Plugins panel installs, enables, disables, retries, and composes installed plugin packages |
| `@musenli/arbor-client-ui-plugin-market` | no | Discover tab of the arbor web Plugins page: browse configured plugin market indexes and install their bundles |
| `@musenli/arbor-client-ui-plugin-recommendations` | no | Official plugin card body with catalog text and enabling |
| `@musenli/arbor-client-ui-primitives` | no | Pure React atoms for the arbor web UI: controls, icons, markdown, and JSON inspectors (zero cordis) |
| `@musenli/arbor-client-ui-react` | no | React, React DOM, and TanStack Virtual, provided to the browser module table by one replaceable row |
| `@musenli/arbor-client-ui-reference` | no | Unified Web @file and @session reference source |
| `@musenli/arbor-client-ui-renderer` | no | Browser UI renderer: React slot bindings, ctx.uiRenderer, and the assembled application root |
| `@musenli/arbor-client-ui-responsive` | no | Window media-query answers and mobile-device detection for every Web Client Slot component |
| `@musenli/arbor-client-ui-schedule` | no | Host task management page and Session reminder catalog |
| `@musenli/arbor-client-ui-secret-mask` | no | Web display masking for recognized credentials in sent user text |
| `@musenli/arbor-client-ui-session` | no | Session Controller adapter for React and session-scoped slots |
| `@musenli/arbor-client-ui-session-panel` | no | Floating Session panel opened from the Session header, composed of sections that plugins register |
| `@musenli/arbor-client-ui-session-status` | no | Client Session status table over Host reading records: running state, the effective pending interaction, and read or unread reminders shared by clients of one Host |
| `@musenli/arbor-client-ui-settings` | no | Settings domain base plugin: shared configuration forms and the canonical settings slot-type contract |
| `@musenli/arbor-client-ui-settings-account` | yes | Manage DeepSeek login and open Platform billing pages |
| `@musenli/arbor-client-ui-settings-agent-loop` | no | Settings page of the agent loop on the arbor web client's Plugins page: the parallel tool-call cap of the agent-loop namespace |
| `@musenli/arbor-client-ui-settings-general` | no | Settings ownerless-copy and product onboarding plugin: the General section, shell trigger/header chrome content, settings dictionaries, and the versioned welcome notice |
| `@musenli/arbor-client-ui-settings-models` | yes | Models settings and shared product-onboarding dialogs over existing settings and credential joins |
| `@musenli/arbor-client-ui-settings-session-log` | no | General settings control for Session-log upload with DeepSeek API requests |
| `@musenli/arbor-client-ui-settings-shell` | no | Settings page of the shell executor on the arbor web client's Plugins page: the command timeout and the per-stream output cap of the shell namespace |
| `@musenli/arbor-client-ui-settings-subagent` | no | Settings page of Subagent delegation on the arbor web client's Plugins page: recursion depth, parallel capacity, the default Subagent model, and the models agents may choose for subagents |
| `@musenli/arbor-client-ui-settings-web-search` | no | Settings page for web search and fetch on the arbor web client's Plugins page: the Search and Fetch provider menus, the DeepSeek Search API result count, DeepSeek Search and Fetch API billing, and legacy Messages search settings |
| `@musenli/arbor-client-ui-shortcuts` | no | Keyboard shortcut reference, recording, and local preference editing |
| `@musenli/arbor-client-ui-sidebar` | no | Sidebar plugin: session multi-level tree, search, grouping, state dots |
| `@musenli/arbor-client-ui-sidebar-browser` | no | Sandboxed Web browser tabs for the right Sidebar |
| `@musenli/arbor-client-ui-sidebar-documentpreview` | yes | Extensible Sidebar previews for Office documents, spreadsheets, Markdown, code, images, PDF, HTML, and plain text |
| `@musenli/arbor-client-ui-sidebar-files` | no | The workspace files page and one workspace directory tree per pane beside docked and floating file previews, listed lazily over the workspaceFiles Remote namespace |
| `@musenli/arbor-client-ui-sidebar-right` | no | Right Sidebar: the docking surface's session-bound state, its panel and header expand control, and the navigation service over it |
| `@musenli/arbor-client-ui-sidebar-terminal` | no | Interactive shell tabs for the right Sidebar |
| `@musenli/arbor-client-ui-skill` | no | Web skill references and the dedicated skill tool row |
| `@musenli/arbor-client-ui-slots` | no | Slot registry pure core: typed ordinary Slots and reusable Component Factories, derived props, Store seats, and renderer installation |
| `@musenli/arbor-client-ui-subagent` | no | Subagent conversation catalog, continuation routing UI, and '@' reference source |
| `@musenli/arbor-client-ui-theme` | yes | Theme plugin: Host bootstrap for the pre-plugin palette; ThemeRuntime for light/dark/system state and icon replacements; --dsw-* token styles and Appearance settings row |
| `@musenli/arbor-client-ui-tool` | no | Client Tool call-tree renderer and keyed per-tool presentation slot |
| `@musenli/arbor-client-ui-trajectory` | yes | Trajectory event ledger and timing overview with live tool-result inspection |
| `@musenli/arbor-client-ui-user-questions` | no | Web ask_user_question composer takeover and plan-review presentation UI |
| `@musenli/arbor-client-ui-workspace` | no | Workspace picker plugin: one WorkspacePicker registered into the sidebar and empty-state workspace slots |

## compaction

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-command-compact` | no | Human-facing slash command for explicit session compaction |
| `@musenli/arbor-compaction-basic` | yes | Token-meter-driven compaction policy and LLM summarization backend for the Arbor |
| `@musenli/arbor-compaction-image-offload` | no | Durable image offload for image-capable routes: replace over-budget request images with placeholders and retry |
| `@musenli/arbor-compaction-tool-result-pruner` | yes | Replay-safe model-free head/middle/tail pruning for tool-result surface nodes |

## computer-use

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-app-cast` | yes | Agent application casting through Desktop shared textures |
| `@musenli/arbor-computer-use` | no | Exclusive named computer-use provider registration |
| `@musenli/arbor-cua` | yes | Shared Computer Use application objects, authorization, and logged tool execution |
| `@musenli/arbor-cua-animations` | yes | Border and pointer animations on the windows that Computer Use operates |
| `@musenli/arbor-cua-macos` | yes | macOS native provider for shared Computer Use application and window objects |
| `@musenli/arbor-cua-mcp` | yes | Computer Use as an MCP stdio server: a arbor profile bundle that exposes cua_run_code to external agent harnesses |
| `@musenli/arbor-cua-windows` | yes | Windows C# computer use through shared application and window objects |

## connector

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-cli-account` | yes | Host Service of CLI app plugins: each plugin registers its third-party CLI and account, and the Service gives the model the CLI's absolute path, runs one account operation at a time, and shows the account on the Plugins page |
| `@musenli/arbor-dingtalk` | yes | DingTalk plugin: the official dws CLI with its skills, and sign-in from the Plugins page |
| `@musenli/arbor-feishu` | yes | Feishu plugin: the official lark-cli with its embedded skills, and account connection from the Plugins page |
| `@musenli/arbor-linear` | yes | Linear plugin: Linear's hosted MCP server, authorized through the shared MCP manager |
| `@musenli/arbor-notion` | yes | Notion plugin: Notion's hosted MCP server, authorized through the shared MCP manager |
| `@musenli/arbor-tencent-docs` | yes | Tencent Docs plugin: Tencent Docs' hosted MCP server, authorized through the shared MCP manager |
| `@musenli/arbor-tencent-meeting` | yes | Tencent Meeting plugin: the official tmeet with its skill, and account connection from the Plugins page |
| `@musenli/arbor-upstream-skills` | yes | Host Service of CLI app plugins: each plugin registers its entry skill and a pinned directory of the vendor's GitHub repository, and the Service downloads that directory into the Arbor cache and lists the entry skill over it |
| `@musenli/arbor-wecom` | yes | WeCom plugin: the official wecom-cli with its skills, and authorization from the Plugins page |

## context

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-agent-instructions` | yes | Workspace context loader for AGENTS.md/CLAUDE.md instruction files |
| `@musenli/arbor-file-reference-local` | yes | ctx.fileReferences provider with bounded fuzzy indexes over the local filesystem or the selected execution host |
| `@musenli/arbor-harness-dev-context` | no | Model context naming the Arbor checkout and Web GUI URL without letting either change the system prompt |
| `@musenli/arbor-latest-reminder` | yes | Durable per-turn user metadata in the DeepSeek chat application's reminder format |
| `@musenli/arbor-progress-updates` | no | Prompt the agent to report progress at natural checkpoints. |
| `@musenli/arbor-session-reference` | yes | Cross-session snapshot references and durable untrusted model context (ctx.sessionReferenceResolver) |
| `@musenli/arbor-time-context` | yes | Durable per-step context with the current time and elapsed time |
| `@musenli/arbor-tmux-context` | yes | Opt-in durable per-step context with this agent's tmux pane and window location |
| `@musenli/arbor-working-directory-context` | yes | Session working directory validation and runtime context |

## core

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-agent` | no | Agent interface, registry, initiator scope, and event vocabulary for the Arbor |
| `@musenli/arbor-agent-default-model` | yes | Default model selection shared by Agent entry points |
| `@musenli/arbor-agent-loop` | yes | The concrete agent loop plugin for the Arbor |
| `@musenli/arbor-session-store` | no | Event-sourced session store for the Arbor: the plugin that provides ctx.sessions |
| `@musenli/arbor-system-prompt` | yes | System prompt assembly registry for the Arbor |
| `@musenli/arbor-tool-registry-native` | yes | Native tool registry plugin |
| `@musenli/arbor-tool-registry-ptc` | yes | PTC program execution, tool bindings, and generated SDK prompts |
| `@musenli/arbor-tools` | no | Tool registry and execution pipeline for the Arbor |

## credentials

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-authorization` | no | Authorization seam (ctx.authorization): plugin-owned flows that obtain a credential through a conversation with the human |
| `@musenli/arbor-credentials-local` | yes | File-backed credentials provider ($ARBOR_HOME/.env under the live process environment) for the Arbor |

## deliverables

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-deliverable-file-references` | no | Shared model guidance for file links and deliverables across Arbor hosts |
| `@musenli/arbor-tool-present` | yes | Explicit workspace file delivery declarations for the Arbor |
| `@musenli/arbor-workspace-changes` | yes | Per-turn workspace file changes recorded from git working-tree snapshots and whole-file captures, with per-file comparisons, for the Arbor |

## document

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-office-kit` | yes | Shared Office rendering, conversion, and recalculation with bounded queues and caching |
| `@musenli/arbor-tool-document` | yes | Model-facing Office tools for rendering, converting, and recalculating documents |

## experimental

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-client-ui-connectors` | no | Plugins page tab that lists, installs, and opens the official connectors and manages custom MCP servers |
| `@musenli/arbor-client-ui-exec-host` | yes | Workspaces of folders on registered execution hosts, whose Sessions run their tool calls there |
| `@musenli/arbor-client-ui-im-connector` | no | IM bots page in the sidebar: add Feishu/Lark or QQ bots by QR code or credentials in a dialog, edit access and dispatch, check readiness |
| `@musenli/arbor-client-ui-office-frame-forwarding` | yes | Experimental Desktop Office native read-only preview |
| `@musenli/arbor-client-ui-read-aloud` | no | Read assistant replies aloud from the message action row |
| `@musenli/arbor-client-ui-sidechat` | no | Branch the conversation at its current point into a side conversation that opens in the right Sidebar |
| `@musenli/arbor-client-ui-slot-inspector` | no | Experimental Slot and Factory tree inspector tab in the Developer tools bottom panel |
| `@musenli/arbor-client-ui-worktree` | no | New Session option that starts a Session in a Git worktree, with its creation card and the worktree row settings |
| `@musenli/arbor-exec-host` | yes | Runs tool-owned functions in provider-managed execution processes, with calls back to host handlers |
| `@musenli/arbor-exec-host-local` | yes | Local execution host provider using a managed Node process |
| `@musenli/arbor-exec-host-policy` | yes | Limits the tool calls of a Session to the execution hosts added for it and lets the model switch among them |
| `@musenli/arbor-exec-host-ssh` | yes | OpenSSH transport for the execution host, with strict host-key checking |
| `@musenli/arbor-exec-host-ssh-config` | yes | Execution hosts contributed from OpenSSH configuration aliases |
| `@musenli/arbor-experimental-api-speech-to-text` | yes | Authenticated experimental speech transcription for browser clients |
| `@musenli/arbor-experimental-auto-review` | no | Per-tool LLM authorization review for the Arbor Auto permission preset |
| `@musenli/arbor-experimental-browser-use-chrome-devtools-mcp` | yes | Experimental per-Session Chromium browser tools through chrome-devtools-mcp |
| `@musenli/arbor-experimental-browser-use-playwright-mcp` | yes | Experimental per-Session Chromium browser tools through @playwright/mcp |
| `@musenli/arbor-experimental-browser-use-stagehand-native` | yes | Experimental Stagehand browser tools with separately configured native models |
| `@musenli/arbor-experimental-claude-code-mods` | yes | Experimental bridge: load Claude Code mods (hooks modules) and run their hook chains on Arbor extension points |
| `@musenli/arbor-experimental-client-ui-claude-code-mods` | no | Web band above the prompt for Claude Code mods: draws each session's mod tree and sends button presses back to the bridge |
| `@musenli/arbor-experimental-client-ui-cot-translation` | yes | Optional machine translation of expanded reasoning, preserving original Session text |
| `@musenli/arbor-experimental-client-ui-forge` | yes | Session panel entries for a Session's change requests and local changes, the review page, and their Host Remote |
| `@musenli/arbor-experimental-client-ui-stats` | no | Per-turn and per-step context, timing, cache, and tool-cost table contributed as an experimental conversation View |
| `@musenli/arbor-experimental-client-ui-voice-input` | no | Record speech and insert editable text into the conversation draft |
| `@musenli/arbor-experimental-computer-use-cua-driver-mcp` | yes | Experimental computer use through an installed Cua Driver MCP executable |
| `@musenli/arbor-experimental-computer-use-cua-driver-native` | no | Experimental computer-use provider embedding the Cua Driver native npm SDK |
| `@musenli/arbor-experimental-forge` | yes | Provider-neutral change request registry with shared status polling |
| `@musenli/arbor-experimental-forge-github` | yes | GitHub provider for the experimental forge registry, read through the GitHub CLI on the host |
| `@musenli/arbor-experimental-forge-session` | yes | Binds change requests to the Session that created, pushed, or tracked them |
| `@musenli/arbor-experimental-inspector` | yes | Experimental cross-realm CDP hub for Host debugging and Client Runtime inspection |
| `@musenli/arbor-experimental-session-inspector` | no | Experimental virtualized Session log and live Chat group/node inspectors |
| `@musenli/arbor-experimental-speech-to-text` | yes | Experimental speech recognition with independently selectable providers |
| `@musenli/arbor-experimental-speech-to-text-sensevoice` | yes | Local SenseVoice ONNX transcription with a managed sherpa-onnx process |
| `@musenli/arbor-experimental-subagent-oar` | yes | Experimental one-shot subagents through OAR runtimes |
| `@musenli/arbor-experimental-tool-subagent-oar` | yes | Delegate standalone tasks to configured external subagent providers |
| `@musenli/arbor-experimental-tool-worktree` | no | Model tool that creates and enters a new Git worktree |
| `@musenli/arbor-experimental-translator` | yes | Machine translation with reusable Session results |
| `@musenli/arbor-experimental-worktree` | yes | Creates Git worktrees for Sessions, starts a new Session in a requested worktree, and restores a removed one |
| `@musenli/arbor-forge-gitlab` | yes | GitLab provider for the experimental forge registry, read and written through the GitLab CLI on the host |
| `@musenli/arbor-hooks-claude-code` | yes | Bridge plugin: run a Claude Code hooks.json / settings hook config on the Arbor interception seams |
| `@musenli/arbor-hooks-codex` | yes | Bridge plugin: run a Codex hooks.json hook config on the Arbor interception seams |
| `@musenli/arbor-im` | yes | Platform-neutral IM host: intake, message store, im/message waterfall, hosted sessions, send funnel and output renderers |
| `@musenli/arbor-im-connector` | no | IM bots created at run time: platform registration, bot records and secrets, adapter lifecycle and admission rules |
| `@musenli/arbor-im-connector-lark` | no | Feishu / Lark bots for the IM connector: the lark platform, QR-code app registration and readiness checks |
| `@musenli/arbor-im-connector-qq` | no | QQ official bots for the IM connector: the qq platform, QR-code bot binding and credential checks |
| `@musenli/arbor-im-session-commands` | yes | Slash-command handling at the head of the arbor-im message waterfall |
| `@musenli/arbor-im-telegram-store` | no | Durable session storage of the Telegram IM adapter: authorization keys as credential records, update cursors and caches in a storage domain |
| `@musenli/arbor-llm-mock` | yes | Keyless mock model route that answers every call with fixed text |
| `@musenli/arbor-read-aloud` | yes | Experimental paced read-aloud of assistant replies for browser clients |
| `@musenli/arbor-sandbox-policy-git` | no | Grants a Session that works in a linked Git worktree write access to its repository's Git directory |
| `@musenli/arbor-session-auto-resume` | yes | Resume the Sessions a Host restart interrupted, asking first when the previous Host process stopped soon after starting |
| `@musenli/arbor-session-title-all-prompts-llm` | yes | All-user-messages LLM provider plugin for Arbor session titles |
| `@musenli/arbor-skill-badge` | no | Bundled arbor badge skill provider for Arbor |
| `@musenli/arbor-speech-to-text-deepseek` | yes | DeepSeek speech recognition through the /v1/tools/asr API, authenticated by the DeepSeek account or API key |
| `@musenli/arbor-terminal-panel` | yes | Persistent Agent terminals shown in the Web sidebar, plus read-only access to the user's terminals |
| `@musenli/arbor-text-to-speech` | yes | Experimental speech synthesis with independently registered providers |
| `@musenli/arbor-text-to-speech-deepseek` | yes | DeepSeek speech synthesis through the /v1/tools/tts API, authenticated by the DeepSeek account or API key |
| `@musenli/arbor-timeline` | yes | Replace Todo in long-running sessions with task trees, a live progress bar, and timed reports |
| `@musenli/arbor-tool-session-query` | yes | Workspace-authorized model-facing session history search, trace, and event read tools |
| `@musenli/arbor-tool-terminal` | yes | Six model-facing persistent PTY tools with owner isolation and generic background-job integration |
| `@musenli/arbor-webhook` | no | Fire-and-forget webhook rule runtime that creates Workspace-backed Arbor Sessions |
| `@musenli/arbor-webhook-github` | yes | Signed GitHub HTTP webhook adapter for the Arbor webhook runtime |

## extensions

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-client-ui-cordis` | no | Cordis dynamic-plugin definition card: the keyed cordis_define tool row with its run/stop switch |
| `@musenli/arbor-cordis-client-runner` | no | Browser half of dynamic dual-half plugin packages: event subscription, closure evaluation, guard facade, and loader entries |
| `@musenli/arbor-cordis-host-runner` | yes | Dynamic package definition registry, host-half sandbox lifecycle, and invoke handler table for model-mounted dual-half packages |
| `@musenli/arbor-creation-recommendations` | no | Create persistent removable interface plugins from explicit conversation needs |
| `@musenli/arbor-plugin-recommendations` | no | Official plugin suggestions with explicit user activation and persistent conversation decisions |
| `@musenli/arbor-tool-cordis` | no | Read-only runtime API inspection for Harness plugin development |

## feedback

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-command-feedback` | no | Log-only session feedback: the record event, the sessionFeedback Host Remote, and the human-facing slash command |
| `@musenli/arbor-message-feedback` | yes | Canonical Session-log ratings and notes for finalized assistant messages |

## fs

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-fs-local` | yes | Local-filesystem implementation of the Arbor filesystem seam (ctx.fs) |
| `@musenli/arbor-fs-observation-policy` | no | File-context policy plugin for the Arbor — observed-state, read-before-edit, and version-guarded write/edit added over the ctx.fs provider seam through the fs/* event gate (no service API) |
| `@musenli/arbor-fs-sandbox` | yes | Sandbox-enforcing implementation of the Arbor filesystem seam: fences write/edit by the per-call sandbox mode (read-only denies mutation, workspace-write contains it to the workspace + temp roots) while reads pass through |
| `@musenli/arbor-tool-fs` | yes | Model-facing filesystem tools (read, write, edit) over the Arbor filesystem seam (ctx.fs) |
| `@musenli/arbor-tool-fs-search` | yes | Model-facing filesystem discovery tools (glob, grep) backed by the packaged ripgrep binary (@vscode/ripgrep) |
| `@musenli/arbor-tool-str-replace-editor` | yes | Model-facing view, create, literal replace, and line insert tool over the Harness filesystem service |

## goal

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-command-goal` | no | Human-facing slash command for persisted same-session goals |
| `@musenli/arbor-goal` | yes | Event-sourced same-session goal state and lifecycle service for the Arbor |
| `@musenli/arbor-goal-round-driver` | no | Race-fenced same-session goal-round driver |
| `@musenli/arbor-tool-goal` | yes | Model-facing same-session goal tools with execution-time authority checks |

## guard

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-repeat-tool-reminder` | yes | Repeat-tool-call guard plugin: advisory reminders when an agent loops on identical tool calls |
| `@musenli/arbor-tool-call-timeout-policy` | no | Tool-call timeout policy: a tools/execute wrapper that arms a per-tool deadline on exec.signal and returns TOOL_TIMEOUT when it wins |

## host

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-device-hub` | yes | Host device identities, authenticated presence, and the device directory |
| `@musenli/arbor-host-authentication-desktop` | yes | Desktop private-channel authentication provider |
| `@musenli/arbor-host-authentication-token` | yes | Default token authentication provider and HTTP cookie exchange |
| `@musenli/arbor-host-directory-picker-auto` | no | Adaptive directory picker: resolves the host situation at boot, mounts the native or browse backend, and advertises that choice to its browser half, which fills ui-workspace's directory flows with the matching surface Factory |
| `@musenli/arbor-host-directory-picker-browse` | yes | In-app browsing backend of the directory-picker seam (listing/creation primitives over the host filesystem) |
| `@musenli/arbor-host-directory-picker-native` | no | Native-OS-chooser backend of the directory-picker seam for the Arbor web GUI host |
| `@musenli/arbor-host-frontend-static` | yes | SPA dist server for the Web shell: owns the webserver fallback seat, serving explicit index entries and static assets with traversal rejection and 404 misses |
| `@musenli/arbor-host-open-in-app` | yes | Host half of open-in-app: resolved application catalog, icons, and the launch endpoint as three webServer routes |
| `@musenli/arbor-host-plugin-inventory` | no | Read-only Remote projection of current Cordis Loader plugin state |
| `@musenli/arbor-host-product-telemetry-otel` | yes | Explicit product usage events exported through OpenTelemetry HTTP logs |
| `@musenli/arbor-host-webserver` | yes | Web route-registration plugin: HTTP and upgrade routes, per-Peer index transform taps, and static dist fallback |

## interaction

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-action-cards` | yes | Optional action cards below answers: card state, user actions and status notices |
| `@musenli/arbor-commands` | no | Plugin-owned human command registry for Arbor UIs |
| `@musenli/arbor-permission-presets` | yes | User-facing permission presets (ctx.permissionPresets) for the Arbor: one product-level Permissions select bundling the sandbox-mode and approval-policy knobs, written through to their own session events |
| `@musenli/arbor-tool-ask-user` | yes | Model-facing ask_user_question tool over the ctx.userQuestions seam |
| `@musenli/arbor-user-approval` | yes | User-approval seam (ctx.approval) for the Arbor: one-shot permission decisions dispatched to composed answerers over the approval/request waterfall, fail-closed by default |
| `@musenli/arbor-user-questions` | no | Abstract user-questions seam (ctx.userQuestions) for asking the human during agent runs |

## jobs

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-jobs-local` | yes | Process-local implementation of the Arbor background job registry seam |
| `@musenli/arbor-tool-jobs` | yes | Model-facing background job control tools (job_output, job_list, job_kill) over the ctx.jobs registry |

## llm

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-auxiliary-model` | yes | Select a model and reasoning effort for each auxiliary task |
| `@musenli/arbor-deepseek-llm-api-extensions` | no | Additive request-field registry for the official DeepSeek LLM API adapter |
| `@musenli/arbor-llm` | no | Provider-neutral LLM service interface for the Arbor |
| `@musenli/arbor-llm-deepseek-account` | yes | DeepSeek account provider authentication and discovery |
| `@musenli/arbor-llm-deepseek-api-key` | yes | DeepSeek api-key provider authentication and discovery |
| `@musenli/arbor-llm-pi-ai` | yes | pi-ai-backed DeepSeek adapter for the Arbor LLM seam (design-verification twin of arbor-llm-deepseek) |
| `@musenli/arbor-llm-retry` | yes | Provider-routed LLM request retry policy for the Arbor |
| `@musenli/arbor-plugin-package-inventory-deepseek` | yes | Active Loader-backed plugin package inventory for official DeepSeek LLM API requests |
| `@musenli/arbor-token-meter` | yes | Replay-aware token measurement service (ctx.tokenMeter) for the Arbor |

## lsp

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-lsp` | no | Abstract LSP capability seam (ctx.lsp) for the Arbor — language-server provider registry keyed by branded id and extension mapping, order-independent per-query selection, normalized definition/references/implementation/hover requests and results, and the LspError taxonomy |
| `@musenli/arbor-lsp-stdio` | yes | Generic stdio language-server provider for the Arbor LSP capability seam (ctx.lsp) — spawns configured servers, translates JSON-RPC, and serves transient-open goToDefinition/findReferences/goToImplementation/hover queries in the host filesystem namespace |
| `@musenli/arbor-tool-lsp` | yes | Model-facing lsp tool over the Arbor LSP capability seam (ctx.lsp) — one read-only tool with goToDefinition/findReferences/goToImplementation/hover operations, one-based UTF-16 cursor coordinates, bounded location rendering, and hover normalization |

## mcp

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-mcp-account` | no | MCP connector accounts on the Plugins page: each connector's OAuth server in the connector account registry, authorized through the MCP manager |
| `@musenli/arbor-mcp-client` | yes | MCP client bridge: connects to MCP servers and registers their tools on ctx.tools |
| `@musenli/arbor-mcp-manager` | yes | MCP server manager: a settings-driven fleet of mcp-client instances with runtime status, restart, and probe |
| `@musenli/arbor-mcp-resources` | no | Scoped MCP resource discovery and reading through shared model tools |

## plan

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-plan-mode` | yes | Logged per-agent plan mode with deployment guidance, a direct slash command, and a user-reviewed exit |

## preset

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-agent-preset` | yes | Declare an Agent capability composition in Cordis YAML |
| `@musenli/arbor-agent-preset-registry` | yes | Declarative Agent preset registry and profile-backed editing |
| `@musenli/arbor-persona` | yes | Composition-authored deployment persona section for the Arbor |

## ptc-runtime

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-ptc-runtime-node` | yes | Node PTC execution with async function, REPL, scoped REPL and VM Script evaluators and optional retained state |

## sandbox

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-sandbox-local` | yes | Local process-sandbox backends for the Arbor sandbox seam: bwrap, the npm-distributed landlock-run launcher, macOS Seatbelt, or the Windows ACL restricted-token runner — functionally probed, fail-closed |
| `@musenli/arbor-sandbox-policy` | yes | Per-call sandbox policy resolver and current model context: deployment fallbacks plus each session's mode and workspace root, shared by every enforcing capability family |

## schedule

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-schedule` | yes | Host-wide durable reminders with shared management and delivery to existing or new Sessions |
| `@musenli/arbor-tool-schedule` | no | Model-facing scheduled task tools (schedule_create, schedule_list, schedule_view, schedule_edit) over the Host ctx.schedule service |

## sdk

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-sdk-jsonrpc-server` | yes | Stdio JSON-RPC server plugin for out-of-process Arbor SDK clients |

## session

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-message-quotes` | no | Selected-text quotation and Markdown blockquote presentation |
| `@musenli/arbor-session-checkpoint-policy` | no | Semantic session durability checkpoints before model requests and tool side effects |
| `@musenli/arbor-session-data-persisted` | no | Persisted SessionData service (ctx.sessionData): in-memory Session logs stored through the mounted session persistence backend |
| `@musenli/arbor-session-environment` | no | Records the saved environment a Session follows, keeps the Session's other directories in step with it, grants workspace-write under them, and lists them in the model context |
| `@musenli/arbor-session-log-deepseek` | yes | Incremental lossless session-log request extension for the official DeepSeek LLM API |
| `@musenli/arbor-session-persistence-jsonl` | yes | JSONL durable session persistence backend for the Arbor |
| `@musenli/arbor-session-persistence-sqlite` | yes | SQLite Session event storage backend for the Arbor |
| `@musenli/arbor-session-projection` | no | Session-projection seam: the merge-extensible projection type table, the provider contract, and the ctx.sessionProjections registry serving whole current values of log-derived per-session state |
| `@musenli/arbor-session-projection-cache` | yes | Persisted projection cache (ctx.sessionProjectionCache): durable per-session checkpoint records on the session_projcache storage domain (per-record layout), throttled write-behind, and the cached listing read |
| `@musenli/arbor-session-stats` | no | Whole-log conversation counts and wall times projection (sessionStats) for the Arbor |
| `@musenli/arbor-session-telemetry-otel` | yes | Feedback-authorized Session logs over byte-bounded OpenTelemetry HTTP requests |
| `@musenli/arbor-session-title` | yes | Log-backed session title service and provider registry for the Arbor |
| `@musenli/arbor-session-title-first-prompt-llm` | yes | First-message LLM provider plugin for Arbor session titles |
| `@musenli/arbor-session-turn-outline` | no | Whole-log turn outline projection (turnOutline) for the Arbor |
| `@musenli/arbor-tool-session-control` | no | Send model-authored messages to ordinary Web Sessions with acceptance receipts |
| `@musenli/arbor-working-directory` | yes | Session working directories with durable changes and change notices |

## session-query

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-session-log-export` | yes | Web Session-log ZIP export and Session Markdown copy |
| `@musenli/arbor-session-query-sqlite` | yes | Concrete ctx.sessionQuery backend with SQLite FTS5 search |
| `@musenli/arbor-tool-session-list` | no | Read-only paginated Workspace and Session metadata tools |

## settings

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-settings` | no | Abstract user-settings seam (ctx.settings) for the Arbor |

## shared-texture

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-frame-forwarding` | yes | Native frame forwarding: transferable channels whose producer processes present frames through Desktop shared textures |
| `@musenli/arbor-shared-texture` | no | Host and Client shared-texture Cordis services (ctx.sharedTexture) and renderer bridge types |

## shell

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-bash-local` | yes | Local-subprocess implementation of the Arbor bash executor seam |
| `@musenli/arbor-bash-sandbox` | yes | Sandbox-consuming implementation of the Arbor bash executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@musenli/arbor-pwsh-local` | yes | Local PowerShell implementation of the Arbor bash executor seam |
| `@musenli/arbor-pwsh-sandbox` | yes | Sandbox-consuming implementation of the Arbor PowerShell executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@musenli/arbor-shell-env` | yes | Tool-independent managed ARBOR_* shell environment registry |
| `@musenli/arbor-tool-bash` | yes | Model-facing bash tool with optional generic background-job and sandbox-escalation support |
| `@musenli/arbor-tool-bash-persistent` | yes | Model-facing owner-scoped persistent Bash tool backed by the Harness PTY service |
| `@musenli/arbor-tool-pwsh` | yes | Model-facing pwsh tool over the bash executor seam |
| `@musenli/arbor-tool-pwsh-persistent` | yes | Model-facing owner-scoped persistent PowerShell tool backed by the Harness PTY service |

## skill

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-skill` | yes | Agent skill provider registry for the Arbor |
| `@musenli/arbor-skill-filesystem` | yes | Local filesystem skill provider for the Arbor |
| `@musenli/arbor-skill-office` | yes | Bundled Word, PowerPoint, and Excel workflows and Office operation guidance |
| `@musenli/arbor-tool-skill` | yes | Model-facing skill loading tool for the Arbor |
| `@musenli/arbor-tool-workspace-dependencies` | yes | The load_workspace_dependencies tool: absolute paths into a bundled Python, Node.js, and pnpm payload |

## spill

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-spill-local` | yes | Local-filesystem implementation of the Arbor spill storage seam (private session-scoped files) |
| `@musenli/arbor-spill-policy` | yes | Token-budgeted tool-result retention with recoverable text and image paths |

## ssh

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-fs-ssh` | no | Filesystem provider over the shared POSIX SSH helper |
| `@musenli/arbor-sandbox-ssh` | no | Remote POSIX sandbox argv provider over the shared SSH helper |
| `@musenli/arbor-ssh` | yes | Shared OpenSSH connection and versioned POSIX remote helper |
| `@musenli/arbor-subprocess-ssh` | no | Subprocess and terminal provider over the shared POSIX SSH helper |

## storage

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-storage` | no | Storage hub (ctx.storage): named backend registry plus mounted data-form facilities for the Arbor |
| `@musenli/arbor-storage-domain` | yes | Domain data form (ctx.storage.domain): schema-validated, event-emitting KV domains over storage backends for the Arbor |
| `@musenli/arbor-storage-json` | yes | JSON file KV storage backend for the Arbor storage hub |
| `@musenli/arbor-storage-sqlite` | yes | SQLite storage backend (kv facet) for the Arbor storage hub |

## subagent

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-subagent` | yes | Abstract subagent seam (ctx.subagents): named-provider registry for delegating to child agents |
| `@musenli/arbor-subagent-acp` | yes | Out-of-process ACP subagent backend: drives a child agent in a spawned subprocess over the Agent Client Protocol |
| `@musenli/arbor-subagent-arbor-sdk` | yes | Out-of-process SDK subagent backend: drives a child Arbor runtime subprocess over stdio JSON-RPC through the TypeScript SDK client |
| `@musenli/arbor-subagent-claude-code` | yes | One-shot Claude Code subagent provider over the official Agent SDK |
| `@musenli/arbor-subagent-codex` | yes | One-shot Codex subagent provider over the official app-server protocol |
| `@musenli/arbor-subagent-fork-in-process` | yes | In-process fork subagent backend: runs a child agent seeded with a prefix of the parent's log |
| `@musenli/arbor-subagent-spawn-in-process` | yes | In-process spawn subagent backend: runs a fresh child agent on ctx.agents |
| `@musenli/arbor-tool-subagent` | yes | Model-facing subagent delegation tool over the ctx.subagents seam |
| `@musenli/arbor-tool-subagent-control` | yes | Shared messaging, interruption, and child discovery tools for subagents |

## subprocess

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-subprocess-local` | no | Local-subprocess implementation of the Arbor subprocess seam |

## team

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-agent-team` | yes | Shared task DAG and change waits for subagent trees |
| `@musenli/arbor-tool-agent-team` | yes | Scoped model-facing Agent Teams tools over ctx.agentTeams |

## telemetry

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-otel` | yes | Cordis service for independent ordinary-event and byte-bounded Session-log OTLP channels |

## terminal

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-terminal` | no | Persistent PTY session seam for the Arbor — owner-scoped ids, backend registry, interactive sends, reads, signals, and awaited cleanup |
| `@musenli/arbor-terminal-bash` | yes | Persistent shell PTY backend over the Arbor subprocess terminal primitive |

## test-support

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-llm-replay` | yes | Replay LLM plugin: short-circuits llm/stream with model chunks reconstructed from a recorded session JSONL (keyless snapshot tests) |

## todo

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-tool-todo` | yes | Model-facing todo_write tool over the Arbor event-sourced session log |

## typert

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-typert-loader` | yes | Loader integration for generated Typert package contributions |

## web

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-tool-web` | yes | Model-facing web tools (web_search, web_fetch) over the Arbor web capability seam (ctx.web) |
| `@musenli/arbor-web` | yes | Abstract web access capability seam (ctx.web) for the Arbor — search/fetch provider registry, registration-order-independent selection, request/result vocabulary, and the WebError taxonomy |
| `@musenli/arbor-web-deepseek-api` | yes | DeepSeek Search and Fetch API providers for the Arbor web capability seam (ctx.web) |
| `@musenli/arbor-web-fetch-http` | yes | Anonymous HTTP(S) fetch provider for the Arbor web capability seam (ctx.web) |
| `@musenli/arbor-web-search-deepseek` | yes | DeepSeek-backed search provider (native web_search via the Anthropic-compatible API) for the Arbor web capability seam (ctx.web) |

## workspace

| Package | Config | Description |
|---|---|---|
| `@musenli/arbor-workspace` | yes | Workspace entity registry (ctx.workspaceRegistry): durable workspace records, their saved environments, and session membership by id over the domain data form for the Arbor |
