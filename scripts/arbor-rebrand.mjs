/**
 * Arbor rebrand codemod.
 *
 * Rewrites the upstream DSH monorepo into the personal Arbor fork:
 *   @deepseek-ai/dsh-*  -> @musenli/arbor-*
 *   @deepseek-ai/dsh    -> @musenli/arbor
 *   @deepseek-ai/*      -> @musenli/arbor-*
 *   deepseek-ai         -> musenli
 *   deepseek-harness    -> arbor
 *   DeepSeek Harness    -> Arbor
 *   DEEPSEEK_HARNESS    -> ARBOR
 *   DSH_ / dsh-         -> ARBOR_ / arbor-
 *   standalone dsh/DSH  -> arbor/Arbor
 *
 * Deliberately preserved:
 *   DEEPSEEK_API_KEY, DEEPSEEK_BASE_URL, DEEPSEEK_MODEL and other model runtime
 *   variables; standalone "deepseek" (model provider / model IDs such as
 *   deepseek-chat); the external independent package @deepseek-ai/libreoffice-kit*
 *   and its repository URL; the frozen upstream archive .agents/notes/archived/.
 *
 * Usage: node scripts/arbor-rebrand.mjs [--apply|--check|--dry-run]
 */

import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const mode = process.argv[2] ?? '--dry-run'
if (!['--apply', '--check', '--dry-run'].includes(mode)) {
  console.error('usage: node scripts/arbor-rebrand.mjs [--apply|--check|--dry-run]')
  process.exit(1)
}

const EXCLUDED_PREFIXES = [
  '.git/',
  '.agents/notes/archived/',
  'node_modules/',
  'scripts/arbor-rebrand.mjs',
]

const BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.ico', '.icns', '.webp', '.bmp',
  '.woff', '.woff2', '.ttf', '.otf', '.eot', '.pdf', '.zip', '.gz',
  '.tar', '.7z', '.exe', '.dll', '.so', '.dylib', '.node', '.bin',
  '.wasm', '.mp3', '.mp4', '.mov', '.sqlite', '.db', '.pack',
])

// Ordered, literal-first rules. Each entry is [label, regex, replacement].
const RULES = [
  ['scope-cli-subpath', /@deepseek-ai\/dsh-/g, '@musenli/arbor-'],
  ['scope-cli', /@deepseek-ai\/dsh(?![A-Za-z0-9_-])/g, '@musenli/arbor'],
  ['scope-other', /@deepseek-ai\//g, '@musenli/arbor-'],
  ['scope-bare', /@deepseek-ai(?![A-Za-z0-9_-])/g, '@musenli/arbor'],
  ['org', /deepseek-ai/g, 'musenli'],
  ['repo', /deepseek-harness/g, 'arbor'],
  ['product-title', /DeepSeek Harness/g, 'Arbor'],
  ['product-env', /DEEPSEEK_HARNESS/g, 'ARBOR'],
  ['prefix-env', /DSH_(?=[A-Z0-9_])/g, 'ARBOR_'],
  ['prefix-token', /dsh-/g, 'arbor-'],
  ['acronym-title', /(?<![A-Za-z0-9_-])DSH(?![A-Za-z0-9_-])/g, 'Arbor'],
  ['acronym-cap', /(?<![A-Za-z0-9_-])Dsh(?![A-Za-z0-9_-])/g, 'Arbor'],
  ['command', /(?<![A-Za-z0-9_-])dsh(?![A-Za-z0-9_-])/g, 'arbor'],
]

// External dependencies published from independent repositories must keep their
// upstream identity; they are not part of this fork's namespace.
const ALLOWED_RESIDUE = [
  /@deepseek-ai\\?\/libreoffice-kit/g,
  /@deepseek-ai\+libreoffice-kit/g,
  /github\.com\/deepseek-ai\/dsh-libreoffice-kit/g,
  /github\.com\/deepseek-ai\/libreoffice-kit/g,
  /dsh_plugin_packages/g,
  /dsh_session_log/g,
  /dsh-plugin-packages/g,
  /dsh-session-log/g,
  /DSH_DESKTOP_/g,
  /DeepSeek Harness/g,
  /(?<![A-Za-z0-9_-])DSH(?![A-Za-z0-9_-])/g,
]

function stripAllowed(text) {
  let out = text
  for (const allowed of ALLOWED_RESIDUE) out = out.replace(allowed, '')
  return out
}

const PATH_RULES = [
  [/dsh-/g, 'arbor-'],
  [/deepseek-harness/g, 'arbor'],
  [/(?<![A-Za-z0-9_-])DSH(?![A-Za-z0-9_-])/g, 'Arbor'],
  [/(?<![A-Za-z0-9_-])dsh(?![A-Za-z0-9_-])/g, 'arbor'],
]

function excluded(rel) {
  return EXCLUDED_PREFIXES.some(prefix => rel.startsWith(prefix) || rel === prefix.slice(0, -1))
}

function isBinary(path, ext) {
  if (BINARY_EXTENSIONS.has(ext)) return true
  const buf = readFileSync(path)
  return buf.includes(0)
}

function rewriteText(source) {
  let text = source
  const hits = new Map()
  for (const [label, regex, replacement] of RULES) {
    text = text.replace(regex, () => {
      hits.set(label, (hits.get(label) ?? 0) + 1)
      return replacement
    })
  }
  return { text, hits }
}

function rewriteSegment(segment) {
  let out = segment
  for (const [regex, replacement] of PATH_RULES) out = out.replace(regex, replacement)
  return out
}

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue
    const full = join(dir, entry.name)
    const rel = full.slice(root.length + 1)
    if (excluded(rel)) continue
    if (entry.isDirectory()) walkFiles(full, out)
    else out.push(rel)
  }
  return out
}

const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, maxBuffer: 64 * 1024 * 1024 })
  .toString('utf8').split('\0').filter(Boolean)

const files = mode === '--check' ? walkFiles(root) : tracked.filter(rel => !excluded(rel))
const totalHits = new Map()
let changedFiles = 0
const samples = []

for (const rel of files) {
  const abs = join(root, rel)
  if (!existsSync(abs)) continue
  const st = lstatSync(abs)
  if (!st.isFile()) continue
  const dot = rel.lastIndexOf('.')
  const ext = dot < 0 ? '' : rel.slice(dot).toLowerCase()
  if (isBinary(abs, ext)) continue
  const original = readFileSync(abs, 'utf8')
  const source = mode === '--check' ? stripAllowed(original) : original
  const { text, hits } = rewriteText(source)
  if (text === source) continue
  changedFiles++
  for (const [k, v] of hits) totalHits.set(k, (totalHits.get(k) ?? 0) + v)
  if (samples.length < 12) samples.push(rel)
  if (mode === '--apply') writeFileSync(abs, text, 'utf8')
}

// Path renames: top-down, renaming a directory before recursing into it so
// descendants follow the parent automatically and never hit ENOENT.
const renames = []
const collisions = []

function renameTree(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue
    const full = join(dir, entry.name)
    const rel = full.slice(root.length + 1)
    if (excluded(rel)) continue
    const next = rewriteSegment(entry.name)
    let target = full
    if (next !== entry.name) {
      target = join(dir, next)
      if (existsSync(target)) {
        collisions.push(`${rel} -> ${target.slice(root.length + 1)}`)
        continue
      }
      if (mode === '--apply') renameSync(full, target)
      renames.push([rel, target.slice(root.length + 1)])
    }
    if (entry.isDirectory()) renameTree(existsSync(target) ? target : full)
  }
}

if (mode !== '--check') renameTree(root)

console.log(`mode: ${mode}`)
console.log(`content changes: ${changedFiles} / ${files.length} text files`)
for (const [label, count] of [...totalHits.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${label}: ${count}`)
}
console.log(`path renames: ${renames.length}`)
if (collisions.length) console.log(`collisions (skipped): ${collisions.length}\n  ${collisions.join('\n  ')}`)
if (samples.length) console.log(`sample changed files:\n  ${samples.join('\n  ')}`)
if (renames.length) console.log(`sample renames:\n  ${renames.slice(0, 12).map(([a, b]) => `${a} -> ${b}`).join('\n  ')}`)

if (mode === '--check') {
  const residue = new Set()
  const pathResidue = new Set()
  for (const rel of files) {
    if (rewriteSegment(rel) !== rel) pathResidue.add(rel)
    const abs = join(root, rel)
    if (!existsSync(abs) || !lstatSync(abs).isFile()) continue
    const dot = rel.lastIndexOf('.')
    const ext = dot < 0 ? '' : rel.slice(dot).toLowerCase()
    if (isBinary(abs, ext)) continue
    const text = stripAllowed(readFileSync(abs, 'utf8'))
    if (text.includes('@musenli/arbor--')) residue.add(rel)
    if (RULES.some(([, regex]) => { regex.lastIndex = 0; return regex.test(text) })) residue.add(rel)
  }
  console.log(`residue files: ${residue.size}; residue paths: ${pathResidue.size}`)
  if (residue.size || pathResidue.size) {
    console.log(`  content: ${[...residue].slice(0, 20).join('\n           ')}`)
    console.log(`  paths:   ${[...pathResidue].slice(0, 20).join('\n           ')}`)
    process.exitCode = 1
  }
}
