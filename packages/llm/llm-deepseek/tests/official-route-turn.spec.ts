/** Turns on the official endpoint report credential failures on the model request, after the prompt is recorded. */
import { afterEach, expect, it, vi } from 'vitest'
import { Context } from '@musenli/arbor-cordis'
import LlmRuntime, { createUserMessage } from '@musenli/arbor-llm'
import AgentRegistry from '@musenli/arbor-agent'
import AgentLoop from '@musenli/arbor-agent-loop'
import { type SessionId } from '@musenli/arbor-session'
import SessionStore from '@musenli/arbor-session-store'
import PersistedSessionDataService from '@musenli/arbor-session-data-persisted'
import SessionProjectionRegistry from '@musenli/arbor-session-projection'
import SystemPrompt from '@musenli/arbor-system-prompt'
import ToolRuntime from '@musenli/arbor-tools'
import * as NativeToolRegistry from '@musenli/arbor-tool-registry-native'
import * as DeepSeek from '@musenli/arbor-llm-deepseek-api-key'
import DeepSeekAuth from '@musenli/arbor-deepseek-auth'
import { brandString } from '@musenli/arbor-brand'

const contexts: Context[] = []
afterEach(async () => {
  for (const ctx of contexts.splice(0)) await ctx.fiber.dispose()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

it('records the prompt and fails the request when the official endpoint has a malformed key', async () => {
  vi.stubEnv('DEEPSEEK_API_KEY', 'invalid\nheader')
  const fetch = vi.spyOn(globalThis, 'fetch')
  const ctx = new Context()
  contexts.push(ctx)
  for (const plugin of [
    LlmRuntime, SessionStore, PersistedSessionDataService, SessionProjectionRegistry, SystemPrompt, ToolRuntime, AgentRegistry,
  ]) {
    await ctx.plugin(plugin)
  }
  await ctx.plugin(NativeToolRegistry)
  await ctx.plugin(AgentLoop, {})
  await ctx.plugin(DeepSeekAuth)
  await ctx.plugin(DeepSeek, {})
  const agent = await ctx.agentLoop.create(brandString<SessionId>('malformed-official-key'), { provider: 'deepseek-official', model: 'deepseek-flash' })
  agent.followup(createUserMessage({ content: [{ type: 'text', text: 'hello' }], source: { kind: 'user' } }))
  await agent.whenIdle()
  const events = agent.session.snapshotEvents()
  expect(events.map(event => event.type)).toContain('user/message')
  expect(events.find(event => event.type === 'assistant/attempt')?.data).toMatchObject({
    stream: [{ chunk: { type: 'finish', reason: { kind: 'error', failure: { code: 'INVALID_CREDENTIAL' } } } }],
  })
  expect(fetch).not.toHaveBeenCalled()
})
