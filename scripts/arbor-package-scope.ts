/**
 * Package namespace classification for the Arbor personal fork.
 *
 * In the upstream monorepo, vendored Cordis packages and native addon packages
 * were distinguishable from harness packages by their `@deepseek-ai/` vs
 * `@deepseek-ai/dsh-` names. The Arbor rebrand places all of them under
 * `@musenli/arbor-*`, so these gates use an explicit inventory instead of a
 * prefix heuristic.
 */

/** Vendored Cordis framework packages released on their own version sequence. */
export const VENDORED_PACKAGES: ReadonlySet<string> = new Set([
  '@musenli/arbor-cordis-plugin-im-core',
  '@musenli/arbor-cordis-plugin-im-adapter-lark',
  '@musenli/arbor-cordis-plugin-im-adapter-qq',
  '@musenli/arbor-cordis-plugin-im-adapter-telegram',
  '@musenli/arbor-cordis-plugin-im-markdown',
  '@musenli/arbor-satori-element',
  '@musenli/arbor-cordis-element',
  '@musenli/arbor-cordis-plugin-http',
  '@musenli/arbor-cordis-fetch-file',
  '@musenli/arbor-cordis',
  '@musenli/arbor-cosmokit',
  '@musenli/arbor-schemastery',
  '@musenli/arbor-cordis-plugin-loader',
  '@musenli/arbor-cordis-plugin-include',
  '@musenli/arbor-cordis-plugin-group',
  '@musenli/arbor-cordis-plugin-timer',
  '@musenli/arbor-cordis-plugin-hmr',
  '@musenli/arbor-cordis-plugin-logger-console',
])

/** Whether a package belongs to the vendored framework or native addon family. */
export function isVendorOrNativePackage(name: string): boolean {
  return VENDORED_PACKAGES.has(name) || name.startsWith('@musenli/arbor-node-addon-system')
}
