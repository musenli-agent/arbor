import { executeToolFixture } from '@musenli/arbor-tool-testkit'
import * as NativeToolRegistry from '@musenli/arbor-tool-registry-native'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createDetachedSession, unsupportedModel, provideWorkingDirectoryFixture, unsupportedInbox, registerTestAgent } from '@musenli/arbor-agent-loop-testkit'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@musenli/arbor-cordis'
import Loader from '@musenli/arbor-cordis-plugin-loader'
import Include from '@musenli/arbor-cordis-plugin-include'
import { brandString } from '@musenli/arbor-brand'
import type { ToolCallId } from '@musenli/arbor-llm'
import { type SessionId } from '@musenli/arbor-session'
import AgentRegistry from '@musenli/arbor-agent'
import type { Agent } from '@musenli/arbor-agent'
import SystemPrompt from '@musenli/arbor-system-prompt'
import ToolRuntime from '@musenli/arbor-tools'
import TerminalSessionService from '@musenli/arbor-terminal'
import SandboxProvider from '@musenli/arbor-sandbox'
import type { ConfinedArgv, SandboxPolicy } from '@musenli/arbor-sandbox'
import SandboxPolicyService from '@musenli/arbor-sandbox-policy'
import PersistedSessionDataService from '@musenli/arbor-session-data-persisted'
import SessionProjectionRegistry from '@musenli/arbor-session-projection'
import LocalSubprocessRuntime from '@musenli/arbor-subprocess-local'
import * as TerminalLocal from '@musenli/arbor-terminal-bash'
import * as ToolPty from '@musenli/arbor-tool-terminal'

let root: string | undefined
let context: Context | undefined

afterEach(async () => {
  await context?.fiber.dispose()
  context = undefined
  if (root !== undefined) await rm(root, { recursive: true, force: true })
  root = undefined
})

class PassthroughSandbox extends SandboxProvider {
  async confine(argv: readonly string[], _policy: SandboxPolicy): Promise<ConfinedArgv> {
    return { argv: [...argv], enforcement: 'full', denialSignatures: [], runnerFailureRules: [] }
  }
}

async function agent(ctx: Context): Promise<Agent> {
  const scope = ctx.plugin(() => {})
  const id = brandString<SessionId>('pty-loader-agent')
  const session = await createDetachedSession(ctx, { id })
  const value: Agent = {
    id, options: {}, session, model: unsupportedModel(),
    inbox: unsupportedInbox(),
    status: 'idle',
    ctx: scope.ctx,
    send: () => {},
    followup: () => {}, steer: () => {}, inject: () => {}, wake: () => {}, cancel() {},
    runMaintenance: job => job(new AbortController().signal),
    whenIdle: () => Promise.resolve(),
  }
  await registerTestAgent(ctx, value)
  return value
}

function resultText(result: { content: { type: string; text?: string }[] }): string {
  return result.content.filter(block => block.type === 'text').map(block => block.text).join('')
}

const suite = process.platform === 'linux' || process.platform === 'darwin' ? describe : describe.skip

suite('terminal real Loader composition through cordis.yml', () => {
  it('boots cordis.yml and preserves shell state across real tool calls', async () => {
    root = await mkdtemp(join(tmpdir(), 'arbor-pty-loader-'))
    const configPath = join(root, 'cordis.yml')
    await writeFile(configPath, [
      "- name: '@musenli/arbor-agent'",
      "- name: '@musenli/arbor-system-prompt'",
      "- name: '@musenli/arbor-tools'",
      "- name: '@musenli/arbor-tool-registry-native'",
      "- name: '@musenli/arbor-terminal'",
      "- name: '@musenli/arbor-test-sandbox'",
      "- name: '@musenli/arbor-session-data-persisted'",
      "- name: '@musenli/arbor-session-projection'",
      "- name: '@musenli/arbor-sandbox-policy'",
      '  config:',
      '    mode: danger-full-access',
      `    workspaceRoot: ${JSON.stringify(root)}`,
      "- name: '@musenli/arbor-subprocess-local'",
      "- name: '@musenli/arbor-terminal-bash'",
      '  config:',
      '    pollIntervalMs: 10',
      '    exactProbeAfterMs: 20',
      '    idleSilenceMs: 250',
      '    handoffGraceMs: 250',
      '    timeoutMs: 2000',
      '    disposeGraceMs: 500',
      "- name: '@musenli/arbor-tool-terminal'",
      '',
    ].join('\n'))

    context = new Context()

    provideWorkingDirectoryFixture(context)
    context.baseUrl = pathToFileURL(root).href + '/'
    await context.plugin(Loader)
    context.loader.builtins.include = Include
    const modules = new Map<string, unknown>([
      ['@musenli/arbor-agent', AgentRegistry],
      ['@musenli/arbor-system-prompt', SystemPrompt],
      ['@musenli/arbor-tools', ToolRuntime],
      ['@musenli/arbor-tool-registry-native', NativeToolRegistry],
      ['@musenli/arbor-terminal', TerminalSessionService],
      ['@musenli/arbor-test-sandbox', PassthroughSandbox],
      ['@musenli/arbor-session-data-persisted', PersistedSessionDataService],
      ['@musenli/arbor-session-projection', SessionProjectionRegistry],
      ['@musenli/arbor-sandbox-policy', SandboxPolicyService],
      ['@musenli/arbor-subprocess-local', LocalSubprocessRuntime],
      ['@musenli/arbor-terminal-bash', TerminalLocal],
      ['@musenli/arbor-tool-terminal', ToolPty],
    ])
    context.loader.internal = {
      version: 'v2',
      async import(specifier: string) {
        if (!modules.has(specifier)) throw new Error(`unexpected Loader import: ${specifier}`)
        return modules.get(specifier)
      },
    } as unknown as NonNullable<typeof context.loader.internal>
    await context.loader.create({ name: 'cordis:include', config: { path: pathToFileURL(configPath).href } })
    await context.loader.await()

    const owner = await agent(context)
    const signal = new AbortController().signal
    const spawn = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('spawn'), name: 'terminal_open', arguments: { type: 'shell', name: 'main', cwd: root }, agent: owner,
    })
    expect(resultText(spawn)).toContain('started terminal session pty-1 (main)')

    await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('state'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'export KEEP=loader; cd /' }, agent: owner,
    })
    const read = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('read'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'printf "cwd=%s keep=%s\\n" "$PWD" "$KEEP"' }, agent: owner,
    })
    expect(resultText(read)).toContain('cwd=/ keep=loader')
    expect(context.terminals.list(owner)).toHaveLength(1)
  }, 15_000)
})
