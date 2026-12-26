/** Real Loader/native adapters with fixture-owned credentials and a bounded loopback wire. */
import { prepareStoredSession, createLiveSession } from '@musenli/arbor-agent-loop-testkit'
import { mockDeepSeekDomain } from '../../../test-support/llm-mock-server/tests/deepseek-domain.ts'
import type { ModuleLoaderV2 } from '@musenli/arbor-cordis-plugin-loader'
import { boot } from '@musenli/arbor-app-boot'
import AuxiliaryModel from '@musenli/arbor-auxiliary-model'
import * as ModelSlot from '@musenli/arbor-auxiliary-model/slot'
import LlmRuntime from '@musenli/arbor-llm'
import { SESSION_FORMAT_VERSION, type SessionId, SessionSeq, type Session, type SessionEvent, type SessionHeader } from '@musenli/arbor-session'
import SessionStore from '@musenli/arbor-session-store'
import * as JsonlPersistence from '@musenli/arbor-session-persistence-jsonl'
import SessionProjectionRegistry from '@musenli/arbor-session-projection'
import PersistedSessionDataService from '@musenli/arbor-session-data-persisted'
import SqliteSessionQuery from '@musenli/arbor-session-query-sqlite'
import * as Official from '@musenli/arbor-llm-deepseek-api-key'
import DeepSeekAuth from '@musenli/arbor-deepseek-auth'
import * as Account from '@musenli/arbor-llm-deepseek-account'
import DeepSeekLlmApiExtensionRegistry from '@musenli/arbor-deepseek-llm-api-extensions'
import * as SessionLogDeepSeek from '@musenli/arbor-session-log-deepseek'
import { createLaunchEnvironmentSnapshot } from '@musenli/arbor-launch-environment'
import { once } from 'node:events'
import { createServer, type ServerResponse } from 'node:http'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Translator, { type Config } from '../src/index.ts'
import { brandString } from '@musenli/arbor-brand'
import { accountStub } from '../../../account/deepseek-account/tests/account-stub.ts'

/** Provider-visible request, without credential values. */
export interface NativeRequest {
  path: string
  body: Record<string, unknown>
  accountAuth: boolean
  officialAuth: boolean
  sessionHeader: boolean
  audit: readonly SessionEvent[]
}

/** Native SSE text reply; alternate stop reasons exercise incomplete output. */
export function replyEvents(text = '翻译结果', stop = 'end_turn'): Record<string, unknown>[] {
  return [
    { type: 'message_start', message: { id: 'translation-response', model: 'deepseek-flash', usage: { input_tokens: 3, output_tokens: 0 } } },
    { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
    { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } },
    { type: 'content_block_stop', index: 0 },
    { type: 'message_delta', delta: { stop_reason: stop }, usage: { output_tokens: 3 } },
    { type: 'message_stop' },
  ]
}

/** Serialize actual Messages events into the external endpoint's SSE protocol. */
export function sse(events: Record<string, unknown>[]): string {
  return events.map(event => `event: ${String(event.type)}\ndata: ${JSON.stringify(event)}\n\n`).join('')
}

type Route = { provider: string; model: string }
type Selection = 'automatic' | Route

/** Parsed native model choices accepted by the fixture composition. */
export interface FixtureOptions {
  translator?: Partial<Config>
  selection?: Selection
  officialModels?: { id: string; name: string }[]
  /** Entries of the account `GET /models` listing. */
  accountModels?: { id: string; name: string }[]
  officialName?: string
  withCredentials?: boolean
  withSession?: boolean
  withSessionQuery?: boolean
  credentialConfigured?: boolean
  ambientConfigured?: boolean
  signedIn?: boolean
  withSessionLog?: boolean
  responseStatus?: number
  reply?: (response: ServerResponse, request: NativeRequest) => void | Promise<void>
}

/** Composition choices changed only after the old Host has fully closed. */
export interface RestartOptions {
  withNativeOwners?: boolean
  translator?: Partial<Config>
  selection?: Selection
}

/** Boot actual native provider rows; cleanup is registered as soon as resources exist. */
export async function paidFixture(cleanups: Array<() => Promise<void>>, options: FixtureOptions = {}) {
  const root = await mkdtemp(join(tmpdir(), 'arbor-paid-translator-'))
  cleanups.push(async () => { await rm(root, { recursive: true, force: true }) })
  const previousHome = process.env.ARBOR_HOME
  process.env.ARBOR_HOME = root
  cleanups.push(async () => {
    if (previousHome === undefined) Reflect.deleteProperty(process.env, 'ARBOR_HOME')
    else process.env.ARBOR_HOME = previousHome
  })
  const requests: NativeRequest[] = [], errors: unknown[] = [], handlers = new Set<Promise<void>>()
  let auditId = brandString<SessionId>('paid-translation')
  const server = createServer((request, response) => {
    const work = (async () => {
      if (request.method === 'GET' && request.url === '/models') {
        const listed = options.accountModels ?? [{ id: 'deepseek-flash', name: 'Another arbitrary Flash version' }]
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end(JSON.stringify({ object: 'list', data: listed.map(model => ({ ...model, api_capabilities: { anthropic_messages: {} } })) }))
        return
      }
      const chunks: Buffer[] = []
      for await (const chunk of request) {
        if (!(chunk instanceof Buffer)) throw new Error('Expected HTTP body bytes')
        chunks.push(chunk)
      }
      const payload: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) throw new Error('Expected native Messages request object')
      const input: NativeRequest = { path: request.url ?? '', body: payload as Record<string, unknown>,
        accountAuth: request.headers['x-arbor-auth-token'] !== undefined, officialAuth: request.headers['x-api-key'] !== undefined,
        sessionHeader: request.headers['x-arbor-session-id'] !== undefined,
        audit: await readEvents(auditId) }
      requests.push(input)
      response.writeHead(options.responseStatus ?? 200, { 'content-type': 'text/event-stream' })
      if (options.reply === undefined) response.end(sse(replyEvents()))
      else await options.reply(response, input)
    })().catch((error: unknown) => { errors.push(error); response.destroy() })
    handlers.add(work)
    void work.then(() => { handlers.delete(work) })
  })
  cleanups.push(async () => {
    const closed = new Promise<void>((resolve, reject) => server.close((error) => {
      if (error === undefined) resolve()
      else reject(error)
    }))
    server.closeAllConnections()
    await closed
    await Promise.all(handlers)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (address === null || typeof address === 'string') throw new Error('Expected allocated loopback listener')
  const localURL = `http://127.0.0.1:${address.port}/anthropic`
  const baseURL = options.withSessionLog === true ? mockDeepSeekDomain(localURL) : localURL
  let configured = options.credentialConfigured ?? true, signedIn = options.signedIn ?? true
  const configPath = join(root, 'cordis.yml'), storedRoot = join(root, 'sessions')
  let translator = options.translator ?? {}, withNativeOwners = true
  let selection: Selection = options.selection ?? { provider: 'deepseek-official', model: 'deepseek-flash' }
  const rows = () => {
    const queryRows = options.withSessionQuery === true ? [
      { id: 'projections', name: '@musenli/arbor-session-projection' },
      { id: 'query', name: '@musenli/arbor-session-query-sqlite', config: { path: join(root, 'query.sqlite'), openAt: 'never' } },
    ] : []
    const sessionRows = options.withSession !== false || options.withSessionQuery === true
      ? [{ id: 'session-data', name: '@musenli/arbor-session-data-persisted' }, ...queryRows]
      : []
    return [
      { id: 'llm', name: '@musenli/arbor-llm' },
      { id: 'auxiliary-model', name: '@musenli/arbor-auxiliary-model', config: { model: selection } },
      { id: 'auxiliary-model-translation', name: '@musenli/arbor-auxiliary-model/slot', config: { model: 'auxiliary' } },
      { id: 'session', name: '@musenli/arbor-session-store' },
      { id: 'storage', name: '@musenli/arbor-session-persistence-jsonl', config: { root: storedRoot, compression: 'none' } },
      { id: 'deepseek-auth', name: '@musenli/arbor-deepseek-auth' },
      { id: 'official-custom-id', name: options.officialName ?? '@musenli/arbor-llm-deepseek-api-key', disabled: !withNativeOwners, config: {
        baseURL, apiKeyEnv: 'PAID_TRANSLATION_FIXTURE_KEY', models: options.officialModels ?? [{ id: 'deepseek-flash', name: 'Flash version-independent name' }],
      } },
      { id: 'account-custom-id', name: '@musenli/arbor-llm-deepseek-account', disabled: !withNativeOwners, config: { baseURL } },
      { id: 'translator', name: '@musenli/arbor-experimental-translator', config: translator },
      ...sessionRows,
      ...options.withSessionLog === true ? [
        { id: 'deepseek-llm-api-extensions', name: '@musenli/arbor-deepseek-llm-api-extensions' },
        { id: 'session-log-deepseek', name: '@musenli/arbor-session-log-deepseek' },
      ] : [],
    ]
  }
  await writeFile(configPath, JSON.stringify(rows()))
  const modules = new Map<string, unknown>([
    ['@musenli/arbor-auxiliary-model', AuxiliaryModel],
    ['@musenli/arbor-auxiliary-model/slot', ModelSlot],
    ['@musenli/arbor-llm', LlmRuntime], ['@musenli/arbor-session-store', SessionStore],
    ['@musenli/arbor-session-persistence-jsonl', JsonlPersistence], ['@musenli/arbor-session-query-sqlite', SqliteSessionQuery],
    ['@musenli/arbor-deepseek-auth', DeepSeekAuth],
    ['@musenli/arbor-session-projection', SessionProjectionRegistry],
    ['@musenli/arbor-session-data-persisted', PersistedSessionDataService],
    [options.officialName ?? '@musenli/arbor-llm-deepseek-api-key', Official],
    ['@musenli/arbor-llm-deepseek-account', Account], ['@musenli/arbor-experimental-translator', Translator],
    ['@musenli/arbor-deepseek-llm-api-extensions', DeepSeekLlmApiExtensionRegistry],
    ['@musenli/arbor-session-log-deepseek', SessionLogDeepSeek],
  ])
  const start = () => boot('paid-translator-composition', configPath, [], (host) => {
    const sourceModules: ModuleLoaderV2 = {
      version: 'v2', loadCache: new Map(),
      async import(specifier) {
        if (!modules.has(specifier)) throw new Error(`Unexpected fixture module ${specifier}`)
        return modules.get(specifier)
      },
      register(): never { throw new Error('Unexpected module hook registration') },
      getOrCreateModuleJob(): never { throw new Error('Unexpected module job creation') },
      resolveSync(): never { throw new Error('Unexpected synchronous module resolution') },
      load(): never { throw new Error('Unexpected module load') },
    }
    host.loader.internal = sourceModules
    host.provide('launchEnvironment', createLaunchEnvironmentSnapshot([{ source: 'process',
      values: options.ambientConfigured === false ? {} : { PAID_TRANSLATION_FIXTURE_KEY: 'fixture-native-key' } }]))
    if (options.withCredentials !== false) host.provide('credentials', {
      describe: async () => ({ configured, writable: true }),
      resolve: async () => configured ? { value: 'fixture-native-key', source: 'fixture' } : undefined,
    } as never)
    host.provide('deepseekAccount', accountStub({ token: () => signedIn ? 'fixture-account-token' : undefined }))
  })
  let ctx = await start(), session: Session | undefined
  cleanups.push(async () => { await ctx.fiber.dispose() })
  const readEvents = async (id: SessionId): Promise<readonly SessionEvent[]> => {
    if (await ctx.sessionPersistence.stat(id) === undefined) return []
    await using handle = await ctx.sessionPersistence.open(id, 'read')
    return (await handle.read()).events
  }
  if (options.withSession !== false) {
    session = await createLiveSession(ctx, { id: auditId, meta: { cwd: root } })
  }
  async function select(next: Selection) {
    if (JSON.stringify(selection) === JSON.stringify(next)) return
    selection = next
    const entry = [...ctx.loader.entries()].find(value => value.options.id === 'auxiliary-model')!
    await entry.update({ config: { model: selection } })
  }
  async function selectTranslation(model: 'primary' | 'auxiliary' | Route, reasoningEffort?: string) {
    const entry = [...ctx.loader.entries()].find(value => value.options.id === 'auxiliary-model-translation')!
    await entry.update({ config: { model, ...reasoningEffort === undefined ? {} : { reasoningEffort } } })
  }
  const translate = async (provider: 'deepseek-account' | 'deepseek-official', text = 'Original paragraph', signal?: AbortSignal) => {
    await select({ provider, model: 'deepseek-flash' })
    return ctx.translator.translate(ctx.translator.resolve({ text, targetLanguage: 'zh', provider: 'llm',
      ...session === undefined ? {} : { sessionId: session.id } }), signal)
  }
  return {
    get ctx() { return ctx }, get session() { return session }, root, requests, errors, translate, readEvents, select, selectTranslation,
    async activate(id: SessionId = auditId) {
      const data = await ctx.sessionData.open(id, { mode: 'write' })
      try {
        const reopened: SessionEvent = { type: 'session/end-seed', seq: SessionSeq(data.seq), time: Date.now(), data: {} }
        data.append([reopened])
        await data.flush()
        const restored = prepareStoredSession(ctx, data, { mode: 'restore' })
        const detach = ctx.sessions.enter(restored)
        try {
          ctx.sessions.announce(restored)
        } catch (error: unknown) {
          detach()
          throw error
        }
        ctx.effect(() => async () => {
          await data.close().catch((_closeError: unknown) => {
            // The Host is unloading; its persistence backend closes any remaining handle.
          })
          detach()
        }, `paid-translator.activate(${id})`)
        session = restored
        return session
      } catch (error: unknown) {
        await data.close().catch((_closeError: unknown) => {
          // The activation failure stays primary when releasing the write handle also fails.
        })
        throw error
      }
    },
    async createHistorical(id: SessionId, events: SessionEvent[]) {
      auditId = id
      const header: SessionHeader = { id, version: SESSION_FORMAT_VERSION, createdAt: 1, cwd: root, isSeeded: false, delegationDepth: 0 }
      await using handle = await ctx.sessionPersistence.create(header)
      await handle.append(events)
      await handle.flush()
      const artifacts = (await readdir(storedRoot, { recursive: true })).filter(value => value.endsWith(join(id, `session.v${SESSION_FORMAT_VERSION}.jsonl`)))
      if (artifacts.length !== 1) throw new Error('Expected one current Session artifact')
      const file = join(storedRoot, artifacts[0]!)
      return { id, header, events, file, bytes: await readFile(file) }
    },
    async restart(changes: RestartOptions = {}) {
      await ctx.fiber.dispose()
      session = undefined
      withNativeOwners = changes.withNativeOwners ?? withNativeOwners
      selection = changes.selection ?? selection
      translator = changes.translator ?? translator
      await writeFile(configPath, JSON.stringify(rows()))
      ctx = await start()
    },
    setConfigured(value: boolean) { configured = value }, setSignedIn(value: boolean) { signedIn = value } }
}
