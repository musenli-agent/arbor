/** Directory collaborator for consumer-only tests with structural Agent stubs. */
import type { Context } from '@musenli/arbor-cordis'
import type { Agent } from '@musenli/arbor-agent'
import type { Session } from '@musenli/arbor-session'

/**
 * Supply fixed directory values without filesystem checks or durable changes; every Session selects the
 * local execution host.
 * @param ctx - context owning this test collaborator.
 * @param defaultDirectory - fallback for fixtures without a Session directory.
 */
export function provideWorkingDirectoryFixture(ctx: Context, defaultDirectory = process.cwd()): void {
  const get = (session: Session): string => session.header.cwd ?? defaultDirectory
  ctx.provide('workingDirectory', {
    defaultDirectory,
    get,
    ensure: (agent: Agent): Promise<string> => Promise.resolve(get(agent.session)),
    host: (): undefined => undefined,
  })
}
