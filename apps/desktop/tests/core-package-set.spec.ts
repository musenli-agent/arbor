import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { load } from 'js-yaml'
import { afterEach, describe, expect, it } from 'vitest'
import { DESKTOP_HOST_PROTOCOL_VERSION } from '../src/host-protocol.ts'
import { createRuntimeProjectMetadata } from '../src/project-manager.ts'
import {
  DESKTOP_PACKAGES_DIR,
  DESKTOP_PACKAGE_SET_FILE,
  desktopCorePackageOverrides,
  desktopDshPackageSpec,
  parseDesktopCorePackageSet,
  verifyDesktopCoreLockfile,
  verifyDesktopCorePackageSet,
  type DesktopCorePackageRecord,
} from '../src/core-package-set.ts'

const roots: string[] = []

function record(name: string, file: string, body: Buffer, version = '1.2.3'): DesktopCorePackageRecord {
  return {
    name,
    version,
    file,
    bytes: body.byteLength,
    integrity: `sha512-${createHash('sha512').update(body).digest('base64')}`,
  }
}

function packageSetProject(): {
  root: string
  arbor: DesktopCorePackageRecord
  base: DesktopCorePackageRecord
  host: DesktopCorePackageRecord
} {
  const root = mkdtempSync(join(tmpdir(), 'arbor-desktop-package-set-'))
  roots.push(root)
  const packageDir = join(root, DESKTOP_PACKAGES_DIR)
  mkdirSync(packageDir)
  const dshBody = Buffer.from('arbor')
  const baseBody = Buffer.from('base')
  const hostBody = Buffer.from('host')
  const arbor = record('@musenli/arbor', 'arbor.tgz', dshBody)
  const base = record('@musenli/arbor-base', 'arbor-base.tgz', baseBody)
  const host = record('@musenli/arbor-desktop-host', 'arbor-desktop-host.tgz', hostBody)
  writeFileSync(join(packageDir, arbor.file), dshBody)
  writeFileSync(join(packageDir, base.file), baseBody)
  writeFileSync(join(packageDir, host.file), hostBody)
  writeFileSync(join(root, DESKTOP_PACKAGE_SET_FILE), `${JSON.stringify({
    schemaVersion: 1,
    packages: [arbor, base, host],
  })}\n`)
  return { root, arbor, base, host }
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

describe('desktop core package set', () => {
  it('pins the direct arbor dependency and every internal package to local tarballs', () => {
    const { root } = packageSetProject()
    const packageSet = verifyDesktopCorePackageSet(root, '1.2.3')
    expect(desktopDshPackageSpec(packageSet)).toBe('file:./desktop-packages/arbor.tgz')
    expect(desktopCorePackageOverrides(packageSet)).toEqual({
      '@musenli/arbor': 'file:./desktop-packages/arbor.tgz',
      '@musenli/arbor-base': 'file:./desktop-packages/arbor-base.tgz',
      '@musenli/arbor-desktop-host': 'file:./desktop-packages/arbor-desktop-host.tgz',
    })
  })

  it('disables the Koffi install script when preparing the runtime', () => {
    const { root, arbor } = packageSetProject()
    createRuntimeProjectMetadata(root, {
      schemaVersion: 1, version: arbor.version, hostProtocolVersion: DESKTOP_HOST_PROTOCOL_VERSION,
      nodeVersion: '24.22.3', pnpmVersion: '11.28.5',
    })
    expect(load(readFileSync(join(root, 'pnpm-workspace.yaml'), 'utf8'))).toHaveProperty('allowBuilds.koffi', false)
  })

  it('rejects version drift, descriptor disorder, corruption, and extra files', () => {
    const { root, arbor, base, host } = packageSetProject()
    expect(() => verifyDesktopCorePackageSet(root, '2.0.0')).toThrow(/does not match Desktop/u)
    expect(() => parseDesktopCorePackageSet({
      schemaVersion: 1,
      packages: [arbor, base, { ...host, version: '2.0.0' }],
    }, '1.2.3')).toThrow(/arbor-desktop-host@2\.0\.0 does not match Desktop 1\.2\.3/u)
    expect(() => parseDesktopCorePackageSet({ schemaVersion: 1, packages: [base, arbor, host] }))
      .toThrow(/sorted by name/u)
    writeFileSync(join(root, DESKTOP_PACKAGES_DIR, arbor.file), 'changed')
    expect(() => verifyDesktopCorePackageSet(root, '1.2.3')).toThrow(/integrity check failed/u)
    writeFileSync(join(root, DESKTOP_PACKAGES_DIR, 'extra.tgz'), '')
    expect(() => verifyDesktopCorePackageSet(root, '1.2.3')).toThrow(/does not match its descriptor/u)
  })

  it('rejects registry resolutions for names supplied by the local package set', () => {
    const arbor = record('@musenli/arbor', 'arbor.tgz', Buffer.from('arbor'))
    const host = record('@musenli/arbor-desktop-host', 'host.tgz', Buffer.from('host'))
    const packageSet = parseDesktopCorePackageSet({ schemaVersion: 1, packages: [arbor, host] })
    expect(() => {
      verifyDesktopCoreLockfile(
        "packages:\n  '@musenli/arbor@file:desktop-packages/arbor.tgz':\n    resolution: {}\n",
        packageSet,
      )
    }).not.toThrow()
    expect(() => {
      verifyDesktopCoreLockfile(
        "packages:\n  '@musenli/arbor@1.2.3':\n    resolution: {integrity: sha512-registry}\n",
        packageSet,
      )
    }).toThrow(/outside the local package set/u)
  })
})
