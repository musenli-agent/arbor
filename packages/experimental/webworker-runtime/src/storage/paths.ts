/**
 * Virtual root of the worker host's in-memory filesystem. Kept
 * in one module so the process shim, the path/os shims, and the VFS image
 * collector cannot drift apart.
 */

/** Virtual filesystem root; `process.cwd()` and every absolute path start here. */
export const ARBOR_ROOT = '/arbor'

/** `$ARBOR_HOME`: durable-state directory inside the image. */
export const ARBOR_HOME = `${ARBOR_ROOT}/home`

/** Flat, symlink-free package tree resolved by the worker module loader. */
export const ARBOR_NODE_MODULES = `${ARBOR_ROOT}/node_modules`

/** Image configuration directory: the VFS manifest and the shipped agent presets. */
export const ARBOR_CONFIG = `${ARBOR_ROOT}/config`

/** Default (empty) workspace directory. */
export const ARBOR_WORKSPACE = `${ARBOR_ROOT}/workspace`

/** Temporary directory reported by `os.tmpdir()`. */
export const ARBOR_TMP = `${ARBOR_ROOT}/tmp`
