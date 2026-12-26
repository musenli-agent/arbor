/** The package names the plugin manager protects, hides, orders, or marks experimental. */

/**
 * Plugin packages the plugin manager refuses to disable or remove, because management itself needs them; a bundle that
 * contains one is read-only as well. Removing a name drops only this `management-required` refusal; the manager's own
 * entry, installation-carried bundles, and unaddressable rows stay protected by their own rules.
 */
export const PROTECTED_PLUGINS: ReadonlySet<string> = new Set([
  '@musenli/arbor-plugin-manager', '@musenli/arbor-cordis-plugin-loader',
  '@musenli/arbor-cordis-plugin-include', '@musenli/arbor-api-gateway',
  '@musenli/arbor-host-webserver', '@musenli/arbor-client-modules',
  '@musenli/arbor-client-ui-plugin-manager',
  '@musenli/arbor-host-plugin-inventory', '@musenli/arbor-typert-registry',
  '@musenli/arbor-api-remotes', '@musenli/arbor-api-remote-access',
  '@musenli/arbor-cordis-plugin-timer', '@musenli/arbor-client-connection',
  '@musenli/arbor-host-frontend-static', '@musenli/arbor-tools',
  '@musenli/arbor-hmr',
])

/**
 * Built-in profile bundles, the standalone worktree tool, and the execution host option,
 * which have no plugin manager page, also while enabled. Their Host availability and activation stay intact, so a deployment's
 * configuration still enables them.
 */
export const HIDDEN_BUNDLES: ReadonlySet<string> = new Set([
  '@musenli/arbor-base',
  '@musenli/arbor-web-app',
  '@musenli/arbor-desktop-host',
  '@musenli/arbor-headless',
  '@musenli/arbor-sdk-app',
  '@musenli/arbor-sdk-preset',
  '@musenli/arbor-acp-app',
  '@musenli/arbor-sdk-minimal',
  '@musenli/arbor-cua-mcp',
  '@musenli/arbor-experimental-tool-worktree',
  '@musenli/arbor-client-ui-exec-host',
])

/** Bundles whose plugin manager cards and details require the Desktop renderer. */
export const DESKTOP_ONLY_BUNDLES: ReadonlySet<string> = new Set([
  '@musenli/arbor-office-frame-forwarding-bundle',
])

/**
 * The optional bundles the plugin manager's main and More lists rank first, in this order. {@link MORE_BUNDLES}, not
 * this list, decides whether a bundle appears on the main list.
 */
export const EXTENSION_BUNDLES: readonly string[] = [
  '@musenli/arbor-experimental-voice-input-bundle',
  '@musenli/arbor-read-aloud-bundle',
  '@musenli/arbor-experimental-plugin-market-bundle',
  '@musenli/arbor-experimental-auto-review',
]

/**
 * The optional bundles the plugin manager's main list leaves out until the profile enables them; its More list,
 * which includes every eligible bundle, ranks them last in this order.
 */
export const MORE_BUNDLES: readonly string[] = [
  '@musenli/arbor-experimental-inspector-profile',
  '@musenli/arbor-timeline',
  '@musenli/arbor-experimental-terminal-bundle',
  '@musenli/arbor-experimental-cot-translation-bundle',
  '@musenli/arbor-experimental-session-search',
  '@musenli/arbor-experimental-session-titles-bundle',
  '@musenli/arbor-experimental-badge-skill-bundle',
  '@musenli/arbor-office-frame-forwarding-bundle',
  '@musenli/arbor-session-auto-resume',
  '@musenli/arbor-subagent-codex',
  '@musenli/arbor-subagent-claude-code',
]

/** Official bundles the plugin manager marks with the Experimental badge. */
export const EXPERIMENTAL_BUNDLES: ReadonlySet<string> = new Set([
  '@musenli/arbor-timeline',
  '@musenli/arbor-experimental-terminal-bundle',
  '@musenli/arbor-experimental-voice-input-bundle',
  '@musenli/arbor-read-aloud-bundle',
  '@musenli/arbor-experimental-auto-review',
  '@musenli/arbor-experimental-inspector-profile',
  '@musenli/arbor-experimental-forge-bundle',
  '@musenli/arbor-experimental-tool-worktree',
  '@musenli/arbor-experimental-cot-translation-bundle',
  '@musenli/arbor-experimental-session-search',
  '@musenli/arbor-experimental-session-titles-bundle',
  '@musenli/arbor-experimental-badge-skill-bundle',
  '@musenli/arbor-experimental-plugin-market-bundle',
  '@musenli/arbor-experimental-liveshare',
  '@musenli/arbor-session-auto-resume',
  '@musenli/arbor-client-ui-connectors',
  '@musenli/arbor-client-ui-exec-host',
  '@musenli/arbor-office-frame-forwarding-bundle',
])
