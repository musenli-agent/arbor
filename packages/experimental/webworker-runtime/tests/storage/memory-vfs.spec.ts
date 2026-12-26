/**
 * The identity, timestamp, link, mutation, and durability-sink guarantees
 * MemoryVfs owes its consumers, asserted directly rather than through the
 * `node:fs` bridge.
 *
 * `arbor-fs-local` builds a version token from `dev:ino:size:mtimeNs:ctimeNs` and
 * refuses a write whose token moved since it read. Two properties carry that:
 * `ino` identifies the entry at a path, and `mtimeMs` moves on every write. The
 * timestamp cases freeze the clock, because these writes are in memory and two
 * revisions routinely land in the same millisecond — a real-clock test passes
 * whether or not the strict increment exists.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryVfs } from '../../src/storage/memory.ts'
import type { VfsBigIntStats, VfsMutation, VfsMutationSink, VfsStats } from '../../src/storage/types.ts'

const identity = (vfs: MemoryVfs, path: string): bigint =>
  (vfs.statSync(path, { bigint: true }) as VfsBigIntStats).ino

const linkCount = (vfs: MemoryVfs, path: string): bigint =>
  (vfs.statSync(path, { bigint: true }) as VfsBigIntStats).nlink

const modified = (vfs: MemoryVfs, path: string): number => (vfs.statSync(path) as VfsStats).mtimeMs

afterEach(() => { vi.restoreAllMocks() })

describe('entry identity', () => {
  it('distinguishes paths and holds each identity across repeated stats', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/one.txt', 'one')
    vfs.seed('/arbor/two.txt', 'two')
    const first = identity(vfs, '/arbor/one.txt')
    expect(identity(vfs, '/arbor/two.txt')).not.toBe(first)
    expect(identity(vfs, '/arbor/one.txt')).toBe(first)
  })

  it('forgets the identities under a directory removed as a subtree', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/skills/git/SKILL.md', '# git\n')
    const before = identity(vfs, '/arbor/skills/git/SKILL.md')
    vfs.rmSync('/arbor/skills', { recursive: true })
    vfs.seed('/arbor/skills/git/SKILL.md', '# git rebuilt\n')
    expect(identity(vfs, '/arbor/skills/git/SKILL.md')).not.toBe(before)
  })

  it('moves the source identity when a file replaces another path', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/from.txt', 'moved')
    vfs.seed('/arbor/to.txt', 'replaced')
    const [source, destination] = [identity(vfs, '/arbor/from.txt'), identity(vfs, '/arbor/to.txt')]
    vfs.renameSync('/arbor/from.txt', '/arbor/to.txt')
    const renamed = identity(vfs, '/arbor/to.txt')
    expect(vfs.readFileSync('/arbor/to.txt', 'utf8')).toBe('moved')
    expect([renamed === source, renamed === destination]).toEqual([true, false])
  })
})

describe('modification time', () => {
  it('hydrates explicit metadata without confusing timestamps with permission bits', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/restored', 'value', { mode: 0o600, mtimeMs: 1_600_000_000_000 })
    vfs.seedDirectory('/arbor/restored-directory', { mode: 0o700, mtimeMs: 1_600_000_000_001 })
    const stats = vfs.statSync('/arbor/restored') as VfsStats
    const directory = vfs.statSync('/arbor/restored-directory') as VfsStats
    expect([stats.mode & 0o777, stats.mtimeMs]).toEqual([0o600, 1_600_000_000_000])
    expect([directory.mode & 0o777, directory.mtimeMs]).toEqual([0o700, 1_600_000_000_001])
  })

  it('advances on every write even while the clock stands still', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/log.jsonl', 'first\n')
    const seeded = modified(vfs, '/arbor/log.jsonl')
    vfs.writeFileSync('/arbor/log.jsonl', 'second\n')
    const written = modified(vfs, '/arbor/log.jsonl')
    vfs.appendFileSync('/arbor/log.jsonl', 'third\n')
    const appended = modified(vfs, '/arbor/log.jsonl')
    vfs.truncateSync('/arbor/log.jsonl', 6)
    const truncated = modified(vfs, '/arbor/log.jsonl')
    expect([written > seeded, appended > written, truncated > appended]).toEqual([true, true, true])
    // One millisecond per revision: the increment is the minimum that separates
    // two tokens, not a coarser bump that would skew a real timestamp.
    expect(truncated - seeded).toBe(3)
  })

  it('takes the clock once the clock has passed the entry', () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/log.jsonl', 'first\n')
    clock.mockReturnValue(1_700_000_005_000)
    vfs.writeFileSync('/arbor/log.jsonl', 'second\n')
    expect(modified(vfs, '/arbor/log.jsonl')).toBe(1_700_000_005_000)
  })

  it('extends truncation with zero bytes', async () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/file', new Uint8Array([1, 2]))
    vfs.truncateSync('/arbor/file', 5)
    expect([...vfs.readFileSync('/arbor/file') as Uint8Array]).toEqual([1, 2, 0, 0, 0])
    const handle = vfs.open('/arbor/file', 'r+')
    await handle.truncate(7)
    expect([...vfs.readFileSync('/arbor/file') as Uint8Array]).toEqual([1, 2, 0, 0, 0, 0, 0])
  })

  it('advances a directory only when its immediate entry set changes', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)
    const vfs = new MemoryVfs()
    vfs.seedDirectory('/arbor/workspace')
    const empty = modified(vfs, '/arbor/workspace')
    vfs.writeFileSync('/arbor/workspace/file.txt', 'one')
    const created = modified(vfs, '/arbor/workspace')
    vfs.writeFileSync('/arbor/workspace/file.txt', 'two')
    const rewritten = modified(vfs, '/arbor/workspace')
    vfs.rmSync('/arbor/workspace/file.txt')
    const removed = modified(vfs, '/arbor/workspace')
    expect([created > empty, rewritten === created, removed > rewritten]).toEqual([true, true, true])
  })
})

describe('mutation publication', () => {
  it('publishes only committed runtime changes and keeps image seeding silent', () => {
    const vfs = new MemoryVfs()
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })
    vfs.seed('/arbor/seeded.txt', 'seeded')
    expect(mutations).toEqual([])
    vfs.writeFileSync('/arbor/seeded.txt', 'changed')
    vfs.mkdirSync('/arbor/created')
    vfs.chmodSync('/arbor/created', 0o700)
    vfs.renameSync('/arbor/seeded.txt', '/arbor/renamed.txt')
    vfs.rmSync('/arbor/created', { recursive: true })
    expect(mutations.map(mutation => ({
      kind: mutation.kind,
      path: mutation.path,
      ...mutation.kind === 'write' ? { entryChanged: mutation.entryChanged } : {},
      ...mutation.kind === 'chmod' ? { mode: mutation.mode } : {},
    }))).toEqual([
      { kind: 'write', path: '/arbor/seeded.txt', entryChanged: false },
      { kind: 'mkdir', path: '/arbor/created' },
      { kind: 'chmod', path: '/arbor/created', mode: 0o700 },
      { kind: 'remove', path: '/arbor/seeded.txt' },
      { kind: 'write', path: '/arbor/renamed.txt', entryChanged: true },
      { kind: 'remove', path: '/arbor/created' },
    ])
    const renamed = mutations[4]
    expect(renamed?.kind === 'write' && new TextDecoder().decode(renamed.bytes)).toBe('changed')
    expect(() => { vfs.writeFileSync('/missing/file', 'no') }).toThrow(/ENOENT/)
    expect(mutations).toHaveLength(6)
  })

  it('contains a faulty observer and lets disposal stop later notifications', () => {
    const vfs = new MemoryVfs()
    vfs.seedDirectory('/arbor')
    const reported = vi.spyOn(console, 'error').mockImplementation(() => {})
    const first = vfs.subscribe(() => { throw new Error('observer failed') })
    const seen: string[] = []
    const second = vfs.subscribe((mutation) => { seen.push(mutation.path) })
    vfs.writeFileSync('/arbor/one', '1')
    first()
    second()
    vfs.writeFileSync('/arbor/two', '2')
    expect(seen).toEqual(['/arbor/one'])
    expect(reported).toHaveBeenCalledOnce()
  })

  it('feeds the same complete mutations to a durable sink and live subscribers', async () => {
    const recorded: VfsMutation[] = []
    let flushes = 0
    const sink: VfsMutationSink = {
      record: (mutation) => { recorded.push(mutation) },
      flush: async () => { flushes += 1 },
    }
    const vfs = new MemoryVfs({ sink })
    vfs.seedDirectory('/arbor')
    const observed: VfsMutation[] = []
    vfs.subscribe((mutation) => { observed.push(mutation) })
    vfs.writeFileSync('/arbor/log', 'a')
    vfs.appendFileSync('/arbor/log', 'bc')
    await vfs.flush()
    expect(observed).toEqual(recorded)
    expect(observed[0]).toBe(recorded[0])
    expect(recorded[0]).toMatchObject({ kind: 'write', path: '/arbor/log', mode: 0o644, entryChanged: true })
    expect(recorded[1]).toMatchObject({ kind: 'write', path: '/arbor/log', mode: 0o644, entryChanged: false, appendedFrom: 1 })
    expect(recorded[1]?.kind === 'write' && new TextDecoder().decode(recorded[1].bytes)).toBe('abc')
    expect(flushes).toBe(1)
  })

  it('publishes descriptor writes at the file identity current path', () => {
    const mutations: VfsMutation[] = []
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/source', 'old')
    const descriptor = vfs.openFileSync('/arbor/source', 'r+')
    vfs.subscribe((mutation) => { mutations.push(mutation) })
    vfs.renameSync('/arbor/source', '/arbor/destination')
    mutations.length = 0
    descriptor.write(0, new TextEncoder().encode('new'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/arbor/destination'])
    expect(vfs.readFileSync('/arbor/destination', 'utf8')).toBe('new')
    vfs.unlinkSync('/arbor/destination')
    mutations.length = 0
    descriptor.write(0, new TextEncoder().encode('detached'))
    expect(mutations).toEqual([])
    expect(new TextDecoder().decode(descriptor.read(0, descriptor.stat().size))).toBe('detached')
  })

  it('reports the path identity through a BigInt file handle stat', async () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/session.lock', '')
    const handle = vfs.open('/arbor/session.lock', 'w')
    const held = await handle.stat({ bigint: true }) as VfsBigIntStats
    const current = vfs.statSync('/arbor/session.lock', { bigint: true }) as VfsBigIntStats

    expect([held.dev, held.ino]).toEqual([current.dev, current.ino])
    await handle.chmod(0o600)
    expect((vfs.statSync('/arbor/session.lock') as VfsStats).mode & 0o777).toBe(0o600)
    await handle.close()
  })

  it('decomposes a directory rename into replayable destination state', () => {
    const recorded: VfsMutation[] = []
    const vfs = new MemoryVfs({
      sink: { record: (mutation) => { recorded.push(mutation) }, flush: () => Promise.resolve() },
    })
    vfs.seedDirectory('/arbor/staging/nested', { mode: 0o700 })
    vfs.seed('/arbor/staging/nested/file', 'value', { mode: 0o600 })
    vfs.renameSync('/arbor/staging', '/arbor/published')

    expect(recorded.map(mutation => [mutation.kind, mutation.path])).toEqual([
      ['remove', '/arbor/staging'],
      ['mkdir', '/arbor/published'],
      ['mkdir', '/arbor/published/nested'],
      ['write', '/arbor/published/nested/file'],
    ])
    expect(recorded[3]).toMatchObject({ kind: 'write', mode: 0o600, entryChanged: true })
    expect(recorded[3]?.kind === 'write' && new TextDecoder().decode(recorded[3].bytes)).toBe('value')
  })
})

describe('directory rename', () => {
  it('rejects file, non-empty directory, and missing-parent destinations before mutation', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/source/nested/file', 'source')
    vfs.seed('/arbor/file', 'destination')
    vfs.seed('/arbor/non-empty/child', 'destination')
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })

    expect(() => { vfs.renameSync('/arbor/source', '/arbor/file') })
      .toThrow(expect.objectContaining({ code: 'ENOTDIR' }))
    expect(() => { vfs.renameSync('/arbor/source', '/arbor/non-empty') })
      .toThrow(expect.objectContaining({ code: 'ENOTEMPTY' }))
    expect(() => { vfs.renameSync('/arbor/source', '/missing/destination') })
      .toThrow(expect.objectContaining({ code: 'ENOENT' }))

    expect(vfs.readFileSync('/arbor/source/nested/file', 'utf8')).toBe('source')
    expect(vfs.readFileSync('/arbor/file', 'utf8')).toBe('destination')
    expect(vfs.readFileSync('/arbor/non-empty/child', 'utf8')).toBe('destination')
    expect(mutations).toEqual([])
  })

  it('replaces an empty directory with the source subtree', () => {
    const vfs = new MemoryVfs()
    vfs.seedDirectory('/arbor/source/nested', { mode: 0o700 })
    vfs.seed('/arbor/source/nested/file', 'source')
    vfs.seedDirectory('/arbor/destination', { mode: 0o711 })

    vfs.renameSync('/arbor/source', '/arbor/destination')

    expect(vfs.existsSync('/arbor/source')).toBe(false)
    expect(vfs.readFileSync('/arbor/destination/nested/file', 'utf8')).toBe('source')
    expect((vfs.statSync('/arbor/destination') as VfsStats).mode & 0o777).toBe(0o755)
    expect((vfs.statSync('/arbor/destination/nested') as VfsStats).mode & 0o777).toBe(0o700)
  })
})

describe('hard links', () => {
  it('shares identity, bytes, and mode until one name is removed', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/session.jsonl', 'committed\n')
    vfs.linkSync('/arbor/session.jsonl', '/arbor/session-latest.jsonl')
    vfs.linkSync('/arbor/session-latest.jsonl', '/arbor/session-archive.jsonl')
    expect(identity(vfs, '/arbor/session-latest.jsonl')).toBe(identity(vfs, '/arbor/session.jsonl'))
    expect(linkCount(vfs, '/arbor/session.jsonl')).toBe(3n)
    expect(vfs.readFileSync('/arbor/session-latest.jsonl', 'utf8')).toBe('committed\n')
    const changedPaths: string[] = []
    vfs.subscribe((mutation) => { changedPaths.push(mutation.path) })
    vfs.appendFileSync('/arbor/session.jsonl', 'appended\n')
    expect(changedPaths).toEqual([
      '/arbor/session.jsonl',
      '/arbor/session-latest.jsonl',
      '/arbor/session-archive.jsonl',
    ])
    expect(vfs.readFileSync('/arbor/session.jsonl', 'utf8')).toBe('committed\nappended\n')
    expect(vfs.readFileSync('/arbor/session-latest.jsonl', 'utf8')).toBe('committed\nappended\n')
    vfs.chmodSync('/arbor/session-latest.jsonl', 0o600)
    expect((vfs.statSync('/arbor/session.jsonl') as VfsStats).mode & 0o777).toBe(0o600)
    vfs.unlinkSync('/arbor/session-latest.jsonl')
    expect(linkCount(vfs, '/arbor/session.jsonl')).toBe(2n)
    vfs.unlinkSync('/arbor/session-archive.jsonl')
    expect(linkCount(vfs, '/arbor/session.jsonl')).toBe(1n)
    expect(vfs.readFileSync('/arbor/session.jsonl', 'utf8')).toBe('committed\nappended\n')
  })

  it('treats rename between names of the same node as a no-op', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/source', 'value')
    vfs.linkSync('/arbor/source', '/arbor/alias')
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })

    vfs.renameSync('/arbor/source', '/arbor/alias')

    expect(vfs.readFileSync('/arbor/source', 'utf8')).toBe('value')
    expect(vfs.readFileSync('/arbor/alias', 'utf8')).toBe('value')
    expect(linkCount(vfs, '/arbor/source')).toBe(2n)
    expect(mutations).toEqual([])
  })

  it('retargets linked names through file replacement and directory moves', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/replacement', 'replacement')
    vfs.seed('/arbor/target', 'old')
    vfs.linkSync('/arbor/target', '/arbor/target-alias')
    const replaced = vfs.openFileSync('/arbor/target', 'r+')
    vfs.renameSync('/arbor/replacement', '/arbor/target')
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })

    replaced.write(0, new TextEncoder().encode('changed'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/arbor/target-alias'])
    expect(vfs.readFileSync('/arbor/target', 'utf8')).toBe('replacement')
    expect(vfs.readFileSync('/arbor/target-alias', 'utf8')).toBe('changed')
    expect(linkCount(vfs, '/arbor/target-alias')).toBe(1n)

    vfs.seed('/arbor/tree/file', 'tree')
    vfs.linkSync('/arbor/tree/file', '/arbor/outside')
    const moved = vfs.openFileSync('/arbor/tree/file', 'r+')
    vfs.renameSync('/arbor/tree', '/arbor/moved')
    mutations.length = 0
    moved.write(0, new TextEncoder().encode('moved'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/arbor/outside', '/arbor/moved/file'])
    expect(linkCount(vfs, '/arbor/moved/file')).toBe(2n)

    vfs.rmSync('/arbor/moved', { recursive: true })
    mutations.length = 0
    moved.write(0, new TextEncoder().encode('kept!'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/arbor/outside'])
    expect(vfs.readFileSync('/arbor/outside', 'utf8')).toBe('kept!')
    expect(linkCount(vfs, '/arbor/outside')).toBe(1n)
  })

  it('rejects renaming a file over an existing directory', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/arbor/file', 'value')
    vfs.seedDirectory('/arbor/directory')
    expect(() => { vfs.renameSync('/arbor/file', '/arbor/directory') }).toThrow(expect.objectContaining({ code: 'EISDIR' }))
    expect(vfs.readFileSync('/arbor/file', 'utf8')).toBe('value')
    expect(vfs.statSync('/arbor/directory').isDirectory()).toBe(true)
  })
})
