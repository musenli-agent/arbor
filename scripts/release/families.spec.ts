/** Release family discovery, publish order, tag naming, and version planning. */

import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { officialClientBuildEnvironment, writeClientBuildRecord } from '../client-build-environment.ts'
import {
  EXPERIMENTAL_PACKAGE_NAME_EXCEPTIONS,
  EXPERIMENTAL_PACKAGE_NAME_PREFIX,
  isPublicExperimentalPackageDirectory,
  LEGACY_PREFIXED_EXPERIMENTAL_PACKAGE_DIRECTORIES,
} from '../experimental-package-policy.ts'
import { ON_DEMAND_BUNDLES } from '../../packages/util/official-bundles/src/bundles.ts'
import { releaseFamily, type ReleaseMember } from './families.ts'
import { compareVersions, nextVendorVersion, planPerPackage, planShared } from './bump.ts'

/**
 * A release member standing in for a manifest on disk.
 * @param directory - repository-relative package directory.
 * @param name - package name.
 * @param manifest - manifest fields the subject reads.
 * @returns The member.
 */
function member(directory: string, name: string, manifest: Record<string, unknown> = {}): ReleaseMember {
  return { directory, name, version: '0.0.1', manifest }
}

const roots: string[] = []

function write(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

function buildFixture(environment: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'arbor-release-build-'))
  roots.push(root)
  write(join(root, 'package.json'), `${JSON.stringify({ version: environment.ARBOR_CLIENT_VERSION ?? '0.0.1' })}\n`)
  write(join(root, 'apps/web/dist/index.html'), '<main></main>')
  write(join(root, 'packages/client/example/lib/client.js'), 'module.exports = {}\n')
  writeClientBuildRecord(root, environment)
  return root
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
  vi.unstubAllEnvs()
})

describe('release families', () => {
  it('publishes every public experimental package under its declared name in manifest path order', () => {
    const expected = [
      ...Object.keys(EXPERIMENTAL_PACKAGE_NAME_EXCEPTIONS),
      ...LEGACY_PREFIXED_EXPERIMENTAL_PACKAGE_DIRECTORIES,
    ]
      .filter(directory => isPublicExperimentalPackageDirectory(directory))
      .map(directory => `${directory}/package.json`)
      .sort()
      .map((path) => {
        const directory = dirname(path)
        const name = EXPERIMENTAL_PACKAGE_NAME_EXCEPTIONS[directory]
          ?? `${EXPERIMENTAL_PACKAGE_NAME_PREFIX}${basename(directory)}`
        return { directory, name }
      })

    const members = releaseFamily('arbor').members(resolve(import.meta.dirname, '../..'))
    expect(members
      .filter(member => member.directory.startsWith('packages/experimental/'))
      .map(({ directory, name }) => ({ directory, name }))).toEqual(expected)
  })

  it('excludes private applications from the publish set', () => {
    const root = mkdtempSync(join(tmpdir(), 'arbor-release-private-'))
    roots.push(root)
    write(join(root, 'apps/public/package.json'), '{"name":"@musenli/arbor-public","version":"0.0.1"}\n')
    write(join(root, 'apps/private/package.json'), '{"name":"@musenli/arbor-private","version":"0.0.1","private":true}\n')

    expect(releaseFamily('arbor').members(root).map(entry => entry.name)).toEqual(['@musenli/arbor-public'])
  })

  it('publishes unlisted experimental packages while retaining private exclusions', () => {
    const root = mkdtempSync(join(tmpdir(), 'arbor-release-experimental-'))
    roots.push(root)
    write(join(root, 'packages/experimental/prototype/package.json'), JSON.stringify({
      name: '@musenli/arbor-experimental-prototype',
      version: '0.0.1',
      publishConfig: { access: 'public' },
    }))
    write(join(root, 'packages/experimental/inspector/package.json'), JSON.stringify({
      name: '@musenli/arbor-experimental-inspector',
      version: '0.0.1',
      private: true,
    }))

    expect(releaseFamily('arbor').members(root).map(entry => entry.name)).toEqual([
      '@musenli/arbor-experimental-prototype',
    ])
  })

  it('bumps private arbor workspaces without adding release tags', () => {
    const root = mkdtempSync(join(tmpdir(), 'arbor-release-version-'))
    roots.push(root)
    write(join(root, 'package.json'), '{"version":"0.0.1"}\n')
    write(join(root, 'apps/desktop/package.json'), '{"version":"0.0.1","private":true}\n')
    write(join(root, 'packages/experimental/prototype/package.json'), '{"version":"0.0.1","private":true}\n')
    write(join(root, 'packages/core/unselected/package.json'), '{"version":"0.0.1"}\n')

    const arbor = releaseFamily('arbor')
    const published = member('packages/core/published', '@musenli/arbor-published')
    const { planned } = planShared(arbor, root, [published], '0.0.2')

    expect(planned.map(entry => ({ path: entry.manifestPath, tag: entry.tag }))).toEqual([
      { path: 'package.json', tag: undefined },
      { path: 'packages/core/published/package.json', tag: 'arbor-v0.0.2' },
      { path: 'apps/desktop/package.json', tag: undefined },
      { path: 'packages/experimental/prototype/package.json', tag: undefined },
    ])
  })

  it.each(['0.0.2-alpha.1', '0.0.2-canary.1', '0.0.2-rc.1'])(
    'accepts the explicit arbor prerelease version %s',
    (version) => {
      const root = mkdtempSync(join(tmpdir(), 'arbor-release-prerelease-'))
      roots.push(root)
      write(join(root, 'package.json'), '{"version":"0.0.1"}\n')

      const arbor = releaseFamily('arbor')
      const published = member('packages/core/published', '@musenli/arbor-published')
      const plan = planShared(arbor, root, [published], version)

      expect(plan.version).toBe(version)
      expect(plan.planned[1]?.tag).toBe(`arbor-v${version}`)
    },
  )

  it('names one tag for the whole arbor family and one per vendored package', () => {
    const arbor = releaseFamily('arbor')
    const vendor = releaseFamily('vendor')
    const cli = member('apps/cli', '@musenli/arbor')
    const cordis = { ...member('vendor/cordis', '@musenli/arbor-cordis'), version: '4.0.1' }

    expect(arbor.tagFor(cli)).toBe('arbor-v0.0.1')
    expect(vendor.tagFor(cordis)).toBe('vendor-cordis-v4.0.1')
    // The prefix is constructed, not recovered from a tag: a version with a
    // hyphen would defeat any suffix-stripping.
    expect(vendor.tagPrefixFor({ ...cordis, version: '4.0.0-rc.7' })).toBe('vendor-cordis-v')
    expect(vendor.tagFor({ ...cordis, version: '4.0.0-rc.7' })).toBe('vendor-cordis-v4.0.0-rc.7')
  })

  it('assigns alpha and canary dist-tags only to arbor releases', () => {
    const arbor = releaseFamily('arbor')
    const vendor = releaseFamily('vendor')

    expect(arbor.distTagForVersion('0.0.2-alpha.1')).toBe('alpha')
    expect(arbor.distTagForVersion('0.0.2-canary.1')).toBe('canary')
    expect(arbor.distTagForVersion('0.0.2-rc.1')).toBe('next')
    expect(arbor.distTagForVersion('0.0.2')).toBeUndefined()
    expect(vendor.distTagForVersion('4.0.1-alpha.1')).toBe('next')
    expect(vendor.distTagForVersion('4.0.1-canary.1')).toBe('next')
  })

  it('rejects a family whose members disagree on the shared version', () => {
    const arbor = releaseFamily('arbor')
    const members = [member('apps/cli', '@musenli/arbor'), { ...member('apps/web', '@musenli/arbor-web-frontend'), version: '0.0.2' }]

    expect(() => { arbor.verifyVersions(members) }).toThrow(/must share one version/)
    expect(() => { arbor.verifyVersions([members[0]!]) }).not.toThrow()
  })

  it('accepts independent vendored versions and rejects an unpublishable one', () => {
    const vendor = releaseFamily('vendor')
    const members = [
      { ...member('vendor/cordis', '@musenli/arbor-cordis'), version: '4.0.1' },
      { ...member('vendor/cosmokit', '@musenli/arbor-cosmokit'), version: '1.8.2' },
    ]

    expect(() => { vendor.verifyVersions(members) }).not.toThrow()
    expect(() => { vendor.verifyVersions([{ ...members[0]!, version: 'latest' }]) }).toThrow(/unpublishable version/)
  })

  it('requires a current official client build only for arbor artifacts', () => {
    const arbor = releaseFamily('arbor')
    const vendor = releaseFamily('vendor')
    const officialEnvironment = officialClientBuildEnvironment(resolve(import.meta.dirname, '../..'))
    vi.stubEnv('ARBOR_CLIENT_COMMIT_HASH', officialEnvironment.ARBOR_CLIENT_COMMIT_HASH)
    const official = buildFixture(officialEnvironment)
    const defaultBuild = buildFixture({})
    const missing = join(defaultBuild, 'missing')
    write(join(missing, 'package.json'), `${JSON.stringify({ version: officialEnvironment.ARBOR_CLIENT_VERSION })}\n`)

    expect(() => { arbor.verifyBuildArtifacts(official) }).not.toThrow()
    expect(() => { arbor.verifyBuildArtifacts(defaultBuild) }).toThrow(/ARBOR_CLIENT_TITLE/)
    expect(() => { arbor.verifyBuildArtifacts(missing) }).toThrow(/record.*missing/)
    expect(() => { vendor.verifyBuildArtifacts(missing) }).not.toThrow()

    write(join(official, 'packages/client/example/lib/client.js'), 'module.exports = { changed: true }\n')
    expect(() => { arbor.verifyBuildArtifacts(official) }).toThrow(/artifacts differ/)
  })

  it('publishes a dependency before its consumer, and orders ties by name', () => {
    const arbor = releaseFamily('arbor')
    const members = [
      member('packages/a/consumer', '@musenli/arbor-consumer', { dependencies: { '@musenli/arbor-library': 'workspace:^' } }),
      member('packages/a/library', '@musenli/arbor-library'),
      member('packages/a/zebra', '@musenli/arbor-zebra'),
    ]

    expect(arbor.publishOrder(members).order.map(entry => entry.name)).toEqual([
      '@musenli/arbor-library',
      '@musenli/arbor-consumer',
      '@musenli/arbor-zebra',
    ])
  })

  it('publishes on-demand catalog members before arbor without adding installed dependencies', () => {
    const arbor = member('apps/cli', '@musenli/arbor')
    const providers = ON_DEMAND_BUNDLES.map(name => member(`packages/subagent/${name}`, name))
    const plan = releaseFamily('arbor').publishOrder([arbor, ...providers])
    expect(plan.order.map(entry => entry.name)).toEqual([...ON_DEMAND_BUNDLES.toSorted(), arbor.name])
    expect(arbor.manifest).toEqual({})
    expect(plan.droppedPeerEdges).toEqual([])
  })

  it('rejects an advertised provider missing from the public release family', () => {
    expect(() => releaseFamily('arbor').publishOrder([member('apps/cli', '@musenli/arbor')]))
      .toThrow('Official catalog prerequisite')
  })

  it('keeps catalog prerequisites ahead of a arbor peer declaration', () => {
    const arbor = member('apps/cli', '@musenli/arbor')
    const providers = ON_DEMAND_BUNDLES.map(name => member(`packages/subagent/${name}`, name, {
      peerDependencies: { '@musenli/arbor': 'workspace:*' },
    }))
    const plan = releaseFamily('arbor').publishOrder([arbor, ...providers])
    expect(plan.order.map(entry => entry.name)).toEqual([...ON_DEMAND_BUNDLES.toSorted(), arbor.name])
    expect(plan.droppedPeerEdges).toEqual(ON_DEMAND_BUNDLES.toSorted().map(name => ({ consumer: name, peer: arbor.name })))
  })

  it.each(['dependencies', 'optionalDependencies', 'peerDependencies'])(
    'requires exact packed Arbor %s while preserving external ranges', (section) => {
      const pkg = member('packages/example/provider', '@musenli/arbor-provider')
      const family = releaseFamily('arbor')
      const manifest = { name: pkg.name, version: pkg.version, [section]: { '@musenli/arbor-tools': pkg.version, external: '^4.0.0' } }
      expect(() => { family.validatePackedManifest(pkg, manifest) }).not.toThrow()
      for (const range of ['workspace:*', '^0.0.1', '~0.0.1', '0.0.2', '*']) {
        expect(() => { family.validatePackedManifest(pkg, { ...manifest, [section]: { '@musenli/arbor-tools': range } }) })
          .toThrow(`packed ${section}.@musenli/arbor-tools must equal`)
      }
    },
  )

  it('checks packed identities and preserves independent vendor versions', () => {
    const pkg = member('vendor/example', '@musenli/arbor-example')
    const family = releaseFamily('vendor')
    expect(() => { family.validatePackedManifest(pkg, { name: pkg.name, version: pkg.version, dependencies: { '@musenli/arbor-tools': '^4.0.0' } }) })
      .not.toThrow()
    expect(() => { family.validatePackedManifest(pkg, { name: '@musenli/arbor-other', version: pkg.version }) }).toThrow('packed identity')
    expect(() => { family.validatePackedManifest(pkg, { name: pkg.name, version: '0.0.2' }) }).toThrow('packed identity')
  })

  it('reports a runtime dependency cycle instead of emitting an arbitrary order', () => {
    const arbor = releaseFamily('arbor')
    const members = [
      member('packages/a/left', '@musenli/arbor-left', { dependencies: { '@musenli/arbor-right': 'workspace:^' } }),
      member('packages/a/right', '@musenli/arbor-right', { dependencies: { '@musenli/arbor-left': 'workspace:^' } }),
    ]

    expect(() => { arbor.publishOrder(members) }).toThrow(/dependency cycle/)
  })

  it('publishes a peer before its consumer', () => {
    const arbor = releaseFamily('arbor')
    const members = [
      member('packages/a/consumer', '@musenli/arbor-consumer', { peerDependencies: { '@musenli/arbor-zebra': 'workspace:^' } }),
      member('packages/a/zebra', '@musenli/arbor-zebra'),
    ]

    // Name order alone would place the consumer first; the peer edge moves it.
    expect(arbor.publishOrder(members).order.map(entry => entry.name)).toEqual([
      '@musenli/arbor-zebra',
      '@musenli/arbor-consumer',
    ])
  })

  it('orders around a peer cycle rather than refusing to publish, and reports the edge it dropped', () => {
    const arbor = releaseFamily('arbor')
    const members = [
      member('packages/a/left', '@musenli/arbor-left', { peerDependencies: { '@musenli/arbor-right': 'workspace:^' } }),
      member('packages/a/right', '@musenli/arbor-right', { peerDependencies: { '@musenli/arbor-left': 'workspace:^' } }),
    ]

    // Sibling packages declare each other as peers, and npm treats an unmet peer
    // as a warning, so this pair has to publish rather than fail the release.
    const plan = arbor.publishOrder(members)
    expect(plan.order.map(entry => entry.name)).toEqual([
      '@musenli/arbor-right',
      '@musenli/arbor-left',
    ])
    // One of the two edges has to give, and which one it is belongs in the log.
    expect(plan.droppedPeerEdges).toEqual([
      { consumer: '@musenli/arbor-right', peer: '@musenli/arbor-left' },
    ])
  })

  it('honours an install edge even when a peer cycle surrounds it', () => {
    const arbor = releaseFamily('arbor')
    const members = [
      member('packages/a/base', '@musenli/arbor-base', { peerDependencies: { '@musenli/arbor-consumer': 'workspace:^' } }),
      member('packages/a/consumer', '@musenli/arbor-consumer', {
        dependencies: { '@musenli/arbor-base': 'workspace:^' },
        peerDependencies: { '@musenli/arbor-base': 'workspace:^' },
      }),
    ]

    // The install edge is absolute: base publishes first, and the peer edge that
    // would reverse it is the one dropped.
    const plan = arbor.publishOrder(members)
    expect(plan.order.map(entry => entry.name)).toEqual([
      '@musenli/arbor-base',
      '@musenli/arbor-consumer',
    ])
    expect(plan.droppedPeerEdges).toEqual([
      { consumer: '@musenli/arbor-base', peer: '@musenli/arbor-consumer' },
    ])
  })

  it('refuses an order that would publish a consumer before a dependency it installs', () => {
    const arbor = releaseFamily('arbor')
    const members = [
      member('packages/a/alpha', '@musenli/arbor-alpha', { peerDependencies: { '@musenli/arbor-bravo': 'workspace:^' } }),
      member('packages/a/bravo', '@musenli/arbor-bravo', { peerDependencies: { '@musenli/arbor-charlie': 'workspace:^' } }),
      member('packages/a/charlie', '@musenli/arbor-charlie', { dependencies: { '@musenli/arbor-alpha': 'workspace:^' } }),
    ]

    // A cycle of two peer edges closed by one install edge: dropping a peer edge
    // would order this, and the traversal drops the install edge instead. That
    // order would publish charlie before the alpha it installs, so it is refused
    // here rather than published.
    expect(() => { arbor.publishOrder(members) }).toThrow(/no publish order honours @musenli\/arbor-charlie -> @musenli\/arbor-alpha/)
  })

  it('ignores devDependencies when ordering', () => {
    const arbor = releaseFamily('arbor')
    const members = [
      member('packages/a/alpha', '@musenli/arbor-alpha', { devDependencies: { '@musenli/arbor-zebra': 'workspace:^' } }),
      member('packages/a/zebra', '@musenli/arbor-zebra'),
    ]

    // A dev dependency is absent from the published package, so it must not move
    // the consumer behind it.
    expect(arbor.publishOrder(members).order.map(entry => entry.name)).toEqual([
      '@musenli/arbor-alpha',
      '@musenli/arbor-zebra',
    ])
  })

  it('accepts the harness payload and keeps upstream payloads for vendored packages', () => {
    const arbor = releaseFamily('arbor')
    const vendor = releaseFamily('vendor')
    const harness = member('packages/a/library', '@musenli/arbor-library')
    const vendored = member('vendor/cordis', '@musenli/arbor-cordis')

    expect(() => { arbor.validatePayload(harness, ['package/lib/index.js', 'package/lib/index.js.map', 'package/src/index.ts']) }).not.toThrow()
    expect(() => { vendor.validatePayload(vendored, ['package/lib/index.js', 'package/src/index.ts']) }).not.toThrow()
    expect(() => { vendor.validatePayload(vendored, []) }).toThrow(/empty tarball/)
  })

  it('requires the installed package payload the build stages', () => {
    const arbor = releaseFamily('arbor')
    const installed = member('apps/cli', '@musenli/arbor')

    expect(() => { arbor.validatePayload(installed, ['package/lib/index.js', 'package/src/bin.ts']) })
      .toThrow(/@musenli\/arbor packed no documentation/)
    expect(() => { arbor.validatePayload(installed, ['package/lib/index.js', 'package/docs/guide.md', 'package/src/bin.ts']) })
      .toThrow(/@musenli\/arbor packed no upgrade guide index/)
    const docs = ['package/docs/guide.md', 'package/docs/upgrade-guide/README.md']
    expect(() => { arbor.validatePayload(installed, ['package/lib/index.js', ...docs]) })
      .toThrow(/@musenli\/arbor packed no source/)
    expect(() => { arbor.validatePayload(installed, ['package/lib/index.js', ...docs, 'package/src/bin.ts']) })
      .not.toThrow()
  })

  it('requires a staged documentation tree only for the family that publishes it', () => {
    expect(releaseFamily('arbor').requiresStagedDshDocs).toBe(true)
    expect(releaseFamily('vendor').requiresStagedDshDocs).toBe(false)
  })

  it('drives the installed entry only for the family that publishes one', () => {
    expect(releaseFamily('arbor').installedEntry).toEqual({ packageName: '@musenli/arbor', binPath: 'lib/bin.js' })
    expect(releaseFamily('vendor').installedEntry).toBeUndefined()
  })

  it('rejects an unknown family identifier', () => {
    expect(() => { releaseFamily('native') }).toThrow(/unknown release family/)
  })
})

describe('vendored version baseline', () => {
  it('drops an upstream prerelease segment and increments the patch', () => {
    expect(nextVendorVersion('4.0.0-rc.7', undefined)).toBe('4.0.1')
    expect(nextVendorVersion('1.0.0-rc.5', undefined)).toBe('1.0.1')
    expect(nextVendorVersion('1.8.1', undefined)).toBe('1.8.2')
  })

  it('increments from the last published version when a re-sync restored a lower one', () => {
    // Upstream moved rc.7 -> rc.8 after this repository published 4.0.1;
    // incrementing the manifest alone would name 4.0.1 a second time.
    expect(nextVendorVersion('4.0.0-rc.8', '4.0.1')).toBe('4.0.2')
    expect(nextVendorVersion('4.1.0', '4.0.1')).toBe('4.1.1')
  })

  it('appends a rehearsal prerelease without consuming its release numbers', () => {
    // A rehearsal burns 4.0.1-rc.1 and leaves 4.0.1 free, so the stable release
    // that follows takes those same numbers instead of skipping to 4.0.2.
    expect(nextVendorVersion('4.0.0-rc.7', undefined, 'rc.1')).toBe('4.0.1-rc.1')
    expect(nextVendorVersion('4.0.0-rc.7', '4.0.1-rc.1', 'rc.2')).toBe('4.0.1-rc.2')
    expect(nextVendorVersion('4.0.0-rc.7', '4.0.1-rc.1')).toBe('4.0.1')
    expect(nextVendorVersion('4.0.0-rc.7', '4.0.1')).toBe('4.0.2')
  })

  it('reads every member at the last Cordis release tag, not at its own tags', () => {
    const root = mkdtempSync(join(tmpdir(), 'arbor-release-vendor-'))
    roots.push(root)
    const git = (...args: string[]) => execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', ...args])
    const manifest = (directory: string, name: string, version: string) => {
      write(join(root, directory, 'package.json'), `${JSON.stringify({ name, version })}\n`)
    }
    git('init', '-q')
    manifest('vendor/cordis', '@musenli/arbor-cordis', '4.2.0-alpha.1')
    manifest('vendor/cosmokit', '@musenli/arbor-cosmokit', '1.10.0-alpha.1')
    git('add', '-A')
    git('commit', '-q', '-m', 'release')
    // Only the Cordis tag marks the release; cosmokit's own newest tag is older.
    git('tag', 'vendor-cordis-v4.2.0-alpha.1')
    git('tag', 'vendor-cosmokit-v1.8.6-alpha.2')
    manifest('vendor/im/core', '@musenli/arbor-cordis-plugin-im-core', '5.0.0-alpha.0')
    git('add', '-A')
    git('commit', '-q', '-m', 'add im')

    const members = releaseFamily('vendor').members(root)
    const planned = planPerPackage(releaseFamily('vendor'), root, members, 'alpha.2')

    expect(planned.map(entry => [entry.label, entry.to])).toEqual([
      ['vendor/cordis', '4.2.0-alpha.2'],
      ['vendor/cosmokit', '1.10.0-alpha.2'],
      ['vendor/im/core', '5.0.1-alpha.2'],
    ])
  })
})

describe('version precedence', () => {
  it('orders alpha, canary, and release-candidate versions by semver precedence', () => {
    expect(compareVersions('4.0.1-alpha.1', '4.0.1-canary.1')).toBeLessThan(0)
    expect(compareVersions('4.0.1-canary.1', '4.0.1-rc.1')).toBeLessThan(0)
    expect(compareVersions('4.0.1-rc.1', '4.0.1')).toBeLessThan(0)
  })

  it('ranks a release above the prerelease it follows', () => {
    // git --sort=v:refname disagrees, placing 4.0.1-rc.1 above 4.0.1, which is
    // why the newest published version is chosen here rather than by git.
    expect(compareVersions('4.0.1', '4.0.1-rc.1')).toBeGreaterThan(0)
    expect(compareVersions('4.0.1-rc.1', '4.0.1')).toBeLessThan(0)
  })

  it('compares numeric prerelease fields numerically', () => {
    expect(compareVersions('4.0.1-rc.10', '4.0.1-rc.1')).toBeGreaterThan(0)
    expect(compareVersions('4.0.1-rc.2', '4.0.1-rc.10')).toBeLessThan(0)
  })

  it('ranks a numeric field below an alphanumeric one, and a shorter list below a longer', () => {
    expect(compareVersions('4.0.1-1', '4.0.1-alpha')).toBeLessThan(0)
    expect(compareVersions('4.0.1-rc', '4.0.1-rc.1')).toBeLessThan(0)
    expect(compareVersions('4.0.2', '4.0.1')).toBeGreaterThan(0)
    expect(compareVersions('4.0.1-rc.1', '4.0.1-rc.1')).toBe(0)
  })
})
