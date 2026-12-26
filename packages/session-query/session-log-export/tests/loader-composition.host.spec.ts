import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@musenli/arbor-cordis'
import Loader from '@musenli/arbor-cordis-plugin-loader'
import Include from '@musenli/arbor-cordis-plugin-include'
import type { Agent } from '@musenli/arbor-agent'
import CommandRuntime from '@musenli/arbor-commands'
import { type SessionId } from '@musenli/arbor-session'
import SessionStore from '@musenli/arbor-session-store'
import * as SessionLogDownload from '@musenli/arbor-session-log-export'
import { brandString } from '@musenli/arbor-brand'
import { createLiveSession, MemorySessionDataService } from '@musenli/arbor-agent-loop-testkit'

let root: string | undefined
let context: Context | undefined

afterEach(async () => {
  await context?.fiber.dispose()
  context = undefined
  if (root !== undefined) await rm(root, { recursive: true, force: true })
  root = undefined
})

describe('session-log-download real Loader composition', () => {
  it('discovers and executes /export through the assembled command plane', async () => {
    root = await mkdtemp(join(tmpdir(), 'arbor-session-export-loader-'))
    const configPath = join(root, 'cordis.yml')
    await writeFile(configPath, [
      "- name: '@musenli/arbor-session-store'",
      "- name: '@musenli/arbor-commands'",
      "- name: '@musenli/arbor-session-log-export'",
      '',
    ].join('\n'))

    context = new Context()
    context.baseUrl = pathToFileURL(root).href + '/'
    context.provide('connection', {
      fetch: { register: () => () => Promise.resolve() },
    } as never)
    await context.plugin(Loader)
    context.loader.builtins.include = Include
    const modules = new Map<string, unknown>([
      ['@musenli/arbor-session-store', SessionStore],
      ['@musenli/arbor-commands', CommandRuntime],
      ['@musenli/arbor-session-log-export', SessionLogDownload],
    ])
    context.loader.internal = {
      version: 'v2',
      async import(specifier: string) {
        if (!modules.has(specifier)) throw new Error(`unexpected Loader import: ${specifier}`)
        return modules.get(specifier)
      },
    } as unknown as NonNullable<typeof context.loader.internal>
    await context.loader.create({
      name: 'cordis:include',
      config: { path: pathToFileURL(configPath).href },
    })
    await context.loader.await()
    await context.plugin(MemorySessionDataService)

    const session = await createLiveSession(context, {
      id: brandString<SessionId>('loader-session-export'),
      meta: { createdAt: 1 },
    })
    const agent = { session, status: 'idle', options: {} } as unknown as Agent
    expect(context.commands.list(agent)).toContainEqual({
      definitionId: '@musenli/arbor-session-log-export',
      name: 'export', description: 'Download this Session log as a ZIP archive',
    })
    const execution = await context.commands.execute(agent, '/export', [], new AbortController().signal)
    expect(execution?.result).toEqual({ kind: 'success', text: 'Session log download requested.' })
    expect(session.snapshotEvents().map(event => event.type)).toEqual(['command/run', 'command/done'])
    expect(session.deriveMessages()).toEqual([])
  })
})
