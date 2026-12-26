import { afterEach, describe, expect, it, vi } from 'vitest'
import { bundledOfficialPreviews, officialPreviewFile, type OfficialPreviewMap } from '../src/client/official-previews.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('official preview convention lookup', () => {
  it('returns an empty map when the build-time define is absent and reads it when present', () => {
    expect(bundledOfficialPreviews()).toEqual({})
    const map: OfficialPreviewMap = { '@musenli/arbor-experimental-forge-bundle': { default: true, zh: true } }
    vi.stubGlobal('__ARBOR_OFFICIAL_PREVIEWS__', map)
    expect(bundledOfficialPreviews()).toEqual(map)
  })

  it('selects preview.zh.svg for Chinese locales and falls back to preview.svg or zh-only', () => {
    const previews: OfficialPreviewMap = {
      '@musenli/arbor-both': { default: true, zh: true },
      '@musenli/arbor-default-only': { default: true },
      '@musenli/arbor-zh-only': { zh: true },
      '@musenli/arbor-empty': {},
    }
    expect(officialPreviewFile('@musenli/arbor-both', 'zh-CN', previews)).toBe('preview.zh.svg')
    expect(officialPreviewFile('@musenli/arbor-both', 'zh', previews)).toBe('preview.zh.svg')
    expect(officialPreviewFile('@musenli/arbor-both', 'en-US', previews)).toBe('preview.svg')
    expect(officialPreviewFile('@musenli/arbor-default-only', 'zh-CN', previews)).toBe('preview.svg')
    expect(officialPreviewFile('@musenli/arbor-zh-only', 'en', previews)).toBe('preview.zh.svg')
    expect(officialPreviewFile('@musenli/arbor-empty', 'en', previews)).toBeUndefined()
    expect(officialPreviewFile('@musenli/arbor-unknown', 'en', previews)).toBeUndefined()
  })
})
