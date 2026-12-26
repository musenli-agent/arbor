/** The bundle package names the arbor installation selects, offers, installs on demand, or retires. */

/** Installation-owned defaults used when a shipped profile is first opened. */
export interface ProfileTemplate {
  /** Ordered bundle layer list. */
  bundles: readonly string[]
}

/** The shipped profile templates auto-initialized on first use, by name. */
export const PROFILE_TEMPLATES = {
  acp: {
    bundles: ['@musenli/arbor-base', '@musenli/arbor-acp-app'],
  },
  web: {
    bundles: ['@musenli/arbor-base', '@musenli/arbor-web-app'],
  },
  headless: {
    bundles: ['@musenli/arbor-base', '@musenli/arbor-headless'],
  },
  sdk: {
    bundles: ['@musenli/arbor-base', '@musenli/arbor-sdk-app'],
  },
  'sdk-preset': {
    bundles: ['@musenli/arbor-base', '@musenli/arbor-sdk-app', '@musenli/arbor-sdk-preset'],
  },
  'sdk-minimal': {
    bundles: ['@musenli/arbor-sdk-minimal'],
  },
  'cua-mcp': {
    bundles: ['@musenli/arbor-cua-mcp'],
  },
} as const satisfies Record<string, ProfileTemplate>

/**
 * Installation-owned bundle tuples that an earlier release wrote into a shipped profile; app-boot replaces an exact
 * match with the {@link PROFILE_TEMPLATES} entry of the same name and leaves every other list untouched.
 */
export const INSTALLATION_OWNED_PROFILE_TUPLES: Readonly<Record<string, readonly string[]>> = {
  headless: ['@musenli/arbor-base', '@musenli/arbor-web-app', '@musenli/arbor-headless'],
}

/** Bundles an earlier release shipped and the installation no longer carries; app-boot removes them from profiles. */
export const RETIRED_BUNDLES: ReadonlySet<string> = new Set([
  // The Web composition mounts Schedule itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.0-rc.2/schedule-bundle-retired/guide.md)).
  '@musenli/arbor-experimental-schedule-bundle',
  '@musenli/arbor-experimental-agent-team-profile',
  '@musenli/arbor-experimental-ralph-bundle',
  // The Web composition mounts personalized recommendations itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.2-rc.5/personalized-recommendations-bundle-retired/guide.md)).
  '@musenli/arbor-personalized-recommendations',
  // The Web composition mounts the DeepSeek chat import row itself; the package stays installed as its plugin
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.3-alpha.4/deepseek-chat-import-bundle-retired/guide.md)).
  '@musenli/arbor-deepseek-chat-import',
])

/** The bundle list a `arbor plugin` init uses for a name with no shipped template. */
export const DEFAULT_PROFILE_BUNDLES: readonly string[] = ['@musenli/arbor-base']

/**
 * The bundles the arbor installation ships for a person to switch on: each a
 * runtime dependency of the installation that declares `arbor.bundle.patch`,
 * an `icon`, and `./locale/*.json` display metadata, selected by no shipped
 * template, and offered switched off by the plugin manager when listed
 * ([rationale](../../../../.agents/notes/archived/process/2026-09-15-shipped-optional-bundles.md),
 * [admission](../../../../.agents/notes/implemented/architecture/2026-09-21-experimental-capabilities-as-optional-bundles.md)).
 */
export const OPTIONAL_BUNDLES = [
  '@musenli/arbor-timeline',
  '@musenli/arbor-office-frame-forwarding-bundle',
  '@musenli/arbor-experimental-session-search',
  '@musenli/arbor-experimental-terminal-bundle',
  '@musenli/arbor-experimental-badge-skill-bundle',
  '@musenli/arbor-experimental-session-titles-bundle',
  '@musenli/arbor-experimental-voice-input-bundle',
  '@musenli/arbor-read-aloud-bundle',
  '@musenli/arbor-experimental-cot-translation-bundle',
  '@musenli/arbor-experimental-auto-review',
  '@musenli/arbor-experimental-inspector-profile',
  '@musenli/arbor-experimental-liveshare',
  '@musenli/arbor-experimental-plugin-market-bundle',
  '@musenli/arbor-experimental-tool-worktree',
  '@musenli/arbor-experimental-forge-bundle',
  '@musenli/arbor-session-auto-resume',
  '@musenli/arbor-client-ui-connectors',
  '@musenli/arbor-client-ui-exec-host',
] as const satisfies readonly string[]

/** Public Arbor release members available through the ordinary on-demand bundle installer. */
export const ON_DEMAND_BUNDLES = [
  '@musenli/arbor-subagent-claude-code',
  '@musenli/arbor-subagent-codex',
] as const satisfies readonly string[]

/**
 * The official connector bundles: public Arbor release members published at the Arbor version and installed separately.
 * The installation does not ship them, and the plugin manager does not list one until a profile installs it.
 * `OFFICIAL_CONNECTOR_CATALOG` embeds their metadata in this order.
 */
export const CONNECTOR_BUNDLES = [
  '@musenli/arbor-feishu',
  '@musenli/arbor-wecom',
  '@musenli/arbor-dingtalk',
  '@musenli/arbor-tencent-meeting',
  '@musenli/arbor-notion',
  '@musenli/arbor-tencent-docs',
  '@musenli/arbor-linear',
] as const satisfies readonly string[]
