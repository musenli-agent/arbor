/** The standalone SDK-minimal bundle's complete declared Cordis tree. */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@musenli/arbor-cordis-plugin-include'

function packageName(specifier: string): string {
  return specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0]!
}

describe('arbor-sdk-minimal bundle', () => {
  it('declares one standalone allowlisted tree with every row dependency', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>
      arbor?: { bundle?: { patch?: string } }
    }
    expect(manifest.arbor?.bundle?.patch).toBe('./cordis.patch.yml')
    const patches = parseEntryYaml(readFileSync(resolve(root, manifest.arbor!.bundle!.patch!), 'utf8')) as Array<{ insert?: Array<{ id?: string; inject?: string[]; name?: string; config?: Record<string, unknown>; disabled?: unknown }> }>
    expect(patches).toHaveLength(1)
    const rows = patches[0]?.insert ?? []
    expect(rows.map(row => [row.id, row.name])).toEqual([
      ['sdk-app-startup', '@musenli/arbor-sdk-app'],
      ['sdk-jsonrpc-server', '@musenli/arbor-sdk-jsonrpc-server'],
      ['deepseek-llm-api-extensions', '@musenli/arbor-deepseek-llm-api-extensions'],
      ['session-log-deepseek', '@musenli/arbor-session-log-deepseek'],
      ['plugin-package-inventory-deepseek', '@musenli/arbor-plugin-package-inventory-deepseek'],
      ['deepseek-auth', '@musenli/arbor-deepseek-auth'],
      ['llm-deepseek', '@musenli/arbor-llm-deepseek-api-key'],
      ['sandbox', '@musenli/arbor-sandbox-local'],
      ['filesystem', '@musenli/arbor-fs-local'],
      ['attachment-local', '@musenli/arbor-attachment-local'],
      ['tool-fs', '@musenli/arbor-tool-fs'],
      ['working-directory', '@musenli/arbor-working-directory'],
      ['working-directory-context', '@musenli/arbor-working-directory-context'],
      ['session-projection', '@musenli/arbor-session-projection'],
      ['token-meter', '@musenli/arbor-token-meter'],
      ['compaction-basic', '@musenli/arbor-compaction-basic'],
      ['image-offload', '@musenli/arbor-compaction-image-offload'],
      ['sandbox-policy', '@musenli/arbor-sandbox-policy'],
      ['subprocess', '@musenli/arbor-subprocess-local'],
      ['pty', '@musenli/arbor-terminal'],
      ['terminal-bash', '@musenli/arbor-terminal-bash'],
      ['terminal-pwsh', '@musenli/arbor-terminal-bash'],
      ['timer', '@musenli/arbor-cordis-plugin-timer'],
      ['llm', '@musenli/arbor-llm'],
      ['session', '@musenli/arbor-session-store'],
      ['session-title', '@musenli/arbor-session-title'],
      ['system-prompt', '@musenli/arbor-system-prompt'],
      ['tools', '@musenli/arbor-tools'],
      ['tool-registry-native', '@musenli/arbor-tool-registry-native'],
      ['mcp-resources', '@musenli/arbor-mcp-resources'],
      ['agent', '@musenli/arbor-agent'],
      ['llm-retry', '@musenli/arbor-llm-retry'],
      ['jobs', '@musenli/arbor-jobs-local'],
      ['agent-loop', '@musenli/arbor-agent-loop'],
      ['persistent-bash', '@musenli/arbor-tool-bash-persistent'],
      ['persistent-pwsh', '@musenli/arbor-tool-pwsh-persistent'],
      ['sessions', '@musenli/arbor-session-persistence-jsonl'],
      ['session-data-persisted', '@musenli/arbor-session-data-persisted'],
      ['session-checkpoint-policy', '@musenli/arbor-session-checkpoint-policy'],
    ])
    expect(rows.find(row => row.id === 'sdk-app-startup')?.config).toEqual({ profile: 'sdk-minimal' })
    expect(rows.find(row => row.id === 'sdk-jsonrpc-server')).toMatchObject({
      inject: ['sdkAppStartup', 'loader'],
      config: { maxTokensAsSuccess: false },
    })
    expect(rows.find(row => row.id === 'llm-deepseek')?.config).toEqual({
      apiKeyEnv: 'DEEPSEEK_API_KEY',
      defaultContextWindow: { __jsExpr: 'Number(process.env.ARBOR_CONTEXT_WINDOW ?? 1000000)' },
      streamIdleTimeoutMs: 172800000,
    })
    expect(rows.find(row => row.id === 'system-prompt')?.config).toEqual({
      includeHarnessIdentity: false,
      includeRuntimeContext: false,
      personaPrefix: { __jsExpr: "process.env.ARBOR_SYSTEM_PROMPT ?? 'You are a helpful software engineer assistant.'" },
    })
    expect(rows.find(row => row.id === 'agent-loop')?.config).toBeUndefined()
    expect(rows.find(row => row.id === 'tool-fs')?.config).toEqual({ read: false, readImage: true, write: false, edit: false })
    expect(rows.find(row => row.id === 'compaction-basic')?.config).toBeUndefined()
    expect(rows.find(row => row.id === 'terminal-bash')).toMatchObject({
      disabled: { __jsExpr: "process.platform === 'win32'" },
    })
    expect(rows.find(row => row.id === 'terminal-pwsh')).toMatchObject({
      disabled: { __jsExpr: "process.platform !== 'win32'" },
      config: { shellDialect: 'pwsh', timeoutMs: 300000 },
    })
    expect(Object.keys(manifest.dependencies ?? {}).sort()).toEqual(
      [...new Set(rows.map(row => row.name).filter((name): name is string => name !== undefined).map(packageName))].sort(),
    )
  })
})
