/** The optional Developer Tools bundle enables both inspectors, including fetch capture. */

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@musenli/arbor-cordis-plugin-include'

describe('Inspector profile bundle', () => {
  it('publishes one layer containing both inspectors and the Statistics view', () => {
    const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
      publishConfig: { access: string }
      arbor: { bundle: { patch: string } }
      dependencies: Record<string, string>
    }
    expect(manifest.publishConfig.access).toBe('public')
    expect(manifest.arbor.bundle.patch).toBe('./cordis.patch.yml')
    expect(manifest.dependencies).toEqual({
      '@musenli/arbor-experimental-client-ui-stats': 'workspace:*',
      '@musenli/arbor-experimental-inspector': 'workspace:*',
      '@musenli/arbor-client-ui-slot-inspector': 'workspace:*',
      '@musenli/arbor-experimental-session-inspector': 'workspace:*',
    })
    expect(parseEntryYaml(readFileSync(new URL(`../${manifest.arbor.bundle.patch}`, import.meta.url), 'utf8'))).toEqual([{ insert: [
      {
        id: 'experimental-inspector', name: '@musenli/arbor-experimental-inspector',
        disabled: false, config: { captureFetch: true },
      },
      { id: 'session-inspector', name: '@musenli/arbor-experimental-session-inspector' },
      { id: 'client-ui-stats', name: '@musenli/arbor-experimental-client-ui-stats' },
      { id: 'slot-inspector', name: '@musenli/arbor-client-ui-slot-inspector' },
    ] }])
  })
})
