/**
 * Registry tests for `@musenli/arbor-shell-env`: built-in facts, contributor
 * ownership and validation, collection ordering, effect-scoped disposal, and
 * the explicit disposer contract.
 */

import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@musenli/arbor-cordis'
import type { ToolCallId } from '@musenli/arbor-llm'
import type { Agent } from '@musenli/arbor-agent'
import { SESSION_FORMAT_VERSION } from '@musenli/arbor-session'
import type { ToolExecution } from '@musenli/arbor-tools'
import { ShellEnvRegistry } from '@musenli/arbor-shell-env'
import * as BashEnvPlugin from '@musenli/arbor-shell-env'
import { brandString } from '@musenli/arbor-brand'

const testToolSignal = new AbortController().signal

afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks() })

function execution(sessionId?: string): ToolExecution {
  return {
    signal: testToolSignal,
    token: Symbol('bash-env-test') as ToolExecution['token'],
    callId: brandString<ToolCallId>('bash-env-call'),
    rootCallId: brandString<ToolCallId>('bash-env-call'),
    name: 'bash',
    arguments: { command: 'true' },
    ...(sessionId === undefined
      ? {}
      : {
        agent: {
          session: {
            header: { version: SESSION_FORMAT_VERSION, id: sessionId, createdAt: 0, isSeeded: false },
          },
        } as unknown as Agent,
      }),
  }
}

describe('ShellEnvRegistry', () => {
  it('collects unconditional shell facts and the current agent session id', () => {
    const ctx = new Context()
    const registry = new ShellEnvRegistry(ctx, { dshHome: './test-arbor-home' })

    expect(registry.collect(execution())).toEqual({
      ARBOR_HOME: resolve('./test-arbor-home'),
      ARBOR_NODE_EXECUTABLE: process.execPath,
      ARBOR_SHELL: '1',
    })
    expect(registry.collect(execution('session-a'))).toEqual({
      ARBOR_HOME: resolve('./test-arbor-home'),
      ARBOR_NODE_EXECUTABLE: process.execPath,
      ARBOR_SESSION_ID: 'session-a',
      ARBOR_SHELL: '1',
    })
  })

  it('omits the Node executable inside a single-executable application', () => {
    vi.spyOn(process, 'getBuiltinModule').mockReturnValue({ isSea: () => true })
    expect(new ShellEnvRegistry(new Context()).collect(execution())).not.toHaveProperty('ARBOR_NODE_EXECUTABLE')
  })

  it('keeps the Node executable where the runtime answers no single-executable module', () => {
    vi.spyOn(process, 'getBuiltinModule').mockReturnValue(undefined)
    expect(new ShellEnvRegistry(new Context()).collect(execution()).ARBOR_NODE_EXECUTABLE).toBe(process.execPath)
  })

  it('collects the launcher-provided profile name, directory, and installation directory when a profile context exists', () => {
    const ctx = new Context()
    ctx.provide('profileContext', {
      name: 'web', dir: '/profiles/web', patchPath: '/profiles/web/cordis.patch.yml', installAnchor: '/arbor/package.json',
      cwd: '/work', home: '/home', startedBundles: [], overlayPaths: [], telemetryDisabledEnv: undefined,
    })
    const registry = new ShellEnvRegistry(ctx, { dshHome: './test-arbor-home' })
    expect(registry.collect(execution())).toMatchObject({
      ARBOR_INSTALL_DIR: '/arbor', ARBOR_PROFILE: 'web', ARBOR_PROFILE_DIR: '/profiles/web',
    })
    for (const key of ['ARBOR_PROFILE', 'ARBOR_INSTALL_DIR', 'ARBOR_NODE_EXECUTABLE']) {
      expect(() => registry.register({
        name: `${key}-claimer`,
        variables: { [key]: { description: 'Reserved key.' } },
        resolve: () => ({}),
      })).toThrow(new RegExp(`reserved key "${key}"`))
    }
  })

  it('resolves ARBOR_HOME from the ambient override or the user-home default', () => {
    vi.stubEnv('ARBOR_HOME', './ambient-arbor-home')
    const fromEnvironment = new ShellEnvRegistry(new Context())
    expect(fromEnvironment.collect(execution()).ARBOR_HOME).toBe(resolve('./ambient-arbor-home'))

    vi.stubEnv('ARBOR_HOME', undefined)
    const fromDefault = new ShellEnvRegistry(new Context())
    expect(fromDefault.collect(execution()).ARBOR_HOME).toBe(join(homedir(), '.arbor'))
  })

  it('collects declared contributor variables and omits unavailable values', () => {
    const ctx = new Context()
    const registry = new ShellEnvRegistry(ctx, { dshHome: './test-arbor-home' })
    registry.register({
      name: 'optional-session-fact',
      variables: {
        ARBOR_SESSION_OPTIONAL: { description: 'Optional session-scoped test fact.' },
      },
      resolve: exec => exec.agent === undefined ? {} : { ARBOR_SESSION_OPTIONAL: exec.agent.session.header.id },
    })
    registry.register({
      name: 'always-available-fact',
      variables: {
        ARBOR_ALWAYS_AVAILABLE: { description: 'Always-available test fact.' },
      },
      resolve: () => ({ ARBOR_ALWAYS_AVAILABLE: 'yes' }),
    })

    expect(registry.collect(execution())).not.toHaveProperty('ARBOR_SESSION_OPTIONAL')
    expect(registry.collect(execution()).ARBOR_ALWAYS_AVAILABLE).toBe('yes')
    expect(registry.collect(execution('session-b')).ARBOR_SESSION_OPTIONAL).toBe('session-b')
    expect(registry.list()).toEqual([
      {
        contributor: 'always-available-fact',
        description: 'Always-available test fact.',
        key: 'ARBOR_ALWAYS_AVAILABLE',
      },
      {
        contributor: 'optional-session-fact',
        description: 'Optional session-scoped test fact.',
        key: 'ARBOR_SESSION_OPTIONAL',
      },
    ])
  })

  it('rejects duplicate variable ownership at registration time', () => {
    const ctx = new Context()
    const registry = new ShellEnvRegistry(ctx, { dshHome: './test-arbor-home' })
    registry.register({
      name: 'first',
      variables: { ARBOR_SHARED: { description: 'First owner.' } },
      resolve: () => ({ ARBOR_SHARED: 'first' }),
    })

    expect(() => registry.register({
      name: 'second',
      variables: { ARBOR_SHARED: { description: 'Second owner.' } },
      resolve: () => ({ ARBOR_SHARED: 'second' }),
    })).toThrow(/ARBOR_SHARED.*first.*second|ARBOR_SHARED.*second.*first/)
  })

  it('rejects duplicate contributor names and malformed declarations', () => {
    const registry = new ShellEnvRegistry(new Context(), { dshHome: './test-arbor-home' })
    registry.register({
      name: 'declared',
      variables: { ARBOR_DECLARED: { description: 'Declared fact.' } },
      resolve: () => ({}),
    })

    expect(() => registry.register({
      name: 'declared',
      variables: { ARBOR_ANOTHER: { description: 'Another fact.' } },
      resolve: () => ({}),
    })).toThrow(/already registered/)
    expect(() => registry.register({
      name: ' ',
      variables: { ARBOR_BLANK_NAME: { description: 'Blank owner.' } },
      resolve: () => ({}),
    })).toThrow(/name must be non-empty/)
    expect(() => registry.register({
      name: 'invalid-key',
      variables: { dsh_invalid: { description: 'Invalid key.' } } as unknown as Record<'ARBOR_INVALID', { description: string }>,
      resolve: () => ({}),
    })).toThrow(/invalid key/)
    expect(() => registry.register({
      name: 'reserved-key',
      variables: { ARBOR_HOME: { description: 'Reserved key.' } },
      resolve: () => ({}),
    })).toThrow(/reserved key/)
    expect(() => registry.register({
      name: 'blank-description',
      variables: { ARBOR_BLANK_DESCRIPTION: { description: ' ' } },
      resolve: () => ({}),
    })).toThrow(/must describe/)
  })

  it('rejects undeclared variables returned by a contributor', () => {
    const ctx = new Context()
    const registry = new ShellEnvRegistry(ctx, { dshHome: './test-arbor-home' })
    registry.register({
      name: 'drifted-provider',
      variables: { ARBOR_DECLARED: { description: 'Declared fact.' } },
      resolve: () => ({ ARBOR_UNDECLARED: 'bad' }),
    })

    expect(() => registry.collect(execution())).toThrow(/drifted-provider.*ARBOR_UNDECLARED/)
    expect(() => registry.collect(execution())).toThrow(expect.objectContaining({ name: 'ShellEnvError', code: 'SHELL_ENV_CONTRIBUTION_INVALID' }))
  })

  it('rejects non-string values returned by a contributor', () => {
    const registry = new ShellEnvRegistry(new Context(), { dshHome: './test-arbor-home' })
    registry.register({
      name: 'wrong-value-type',
      variables: { ARBOR_STRING: { description: 'String fact.' } },
      resolve: () => ({ ARBOR_STRING: 42 }) as unknown as Record<'ARBOR_STRING', string>,
    })

    expect(() => registry.collect(execution())).toThrow(/wrong-value-type.*non-string.*ARBOR_STRING/)
    expect(() => registry.collect(execution())).toThrow(expect.objectContaining({ name: 'ShellEnvError', code: 'SHELL_ENV_CONTRIBUTION_INVALID' }))
  })

  it('removes an effect-scoped contributor when its plugin is disposed', async () => {
    const ctx = new Context()
    const registry = new ShellEnvRegistry(ctx, { dshHome: './test-arbor-home' })
    const fiber = await ctx.plugin({
      inject: ['shellEnv'],
      apply(inner: Context) {
        inner.shellEnv.register({
          name: 'temporary',
          variables: { ARBOR_TEMPORARY: { description: 'Temporary fact.' } },
          resolve: () => ({ ARBOR_TEMPORARY: 'present' }),
        })
      },
    })

    expect(registry.collect(execution()).ARBOR_TEMPORARY).toBe('present')
    await fiber.dispose()
    expect(registry.collect(execution())).not.toHaveProperty('ARBOR_TEMPORARY')
  })

  it('returns an explicit contributor disposer', () => {
    const registry = new ShellEnvRegistry(new Context(), { dshHome: './test-arbor-home' })
    const dispose = registry.register({
      name: 'explicit-disposal',
      variables: { ARBOR_EXPLICIT_DISPOSAL: { description: 'Explicitly disposed fact.' } },
      resolve: () => ({ ARBOR_EXPLICIT_DISPOSAL: 'present' }),
    })

    expect(registry.collect(execution()).ARBOR_EXPLICIT_DISPOSAL).toBe('present')
    dispose()
    expect(registry.collect(execution())).not.toHaveProperty('ARBOR_EXPLICIT_DISPOSAL')
  })

  it('the plugin registers the service with no contributors on load', async () => {
    const ctx = new Context()
    await ctx.plugin(BashEnvPlugin)
    expect(ctx.shellEnv).toBeInstanceOf(ShellEnvRegistry)
    expect(ctx.shellEnv.list()).toEqual([])
  })
})
