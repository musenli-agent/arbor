/**
 * The local execution-host provider as a fixture plugin. A profile row finds a bare package name only through the arbor
 * installation's dependency graph, which reaches `arbor-exec-host` and `arbor-exec-host-policy` through the Execution Host
 * bundle but not `arbor-exec-host-local`; this file imports it from this package's development dependencies.
 */
export * from '@musenli/arbor-exec-host-local'
