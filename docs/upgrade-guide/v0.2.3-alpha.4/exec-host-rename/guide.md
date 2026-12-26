---
kind: upgrade-guide
description: "The tool execution environment packages, Cordis services, persisted `workspace-root/change` field, and default remote SSH daemon path are renamed to execution host (`exec-host`) and `daemon`."
---

# Tool execution environment renamed to execution host

English | [中文](guide.zh.md)

## Change

The tool execution environment packages and configuration rows are renamed to `exec-host`:

- `@musenli/arbor-environment` → `@musenli/arbor-exec-host` (`ctx.execHosts`, event `exec-hosts/change`, error codes `EXEC_HOST_*`)
- `@musenli/arbor-environment-local` → `@musenli/arbor-exec-host-local` (plugin `exec-host-local`)
- `@musenli/arbor-environment-ssh` → `@musenli/arbor-exec-host-ssh` (plugin `exec-host-ssh`, error codes `EXEC_HOST_SSH_*`)
- `@musenli/arbor-environment-ssh-config` → `@musenli/arbor-exec-host-ssh-config` (plugin `exec-host-ssh-config`)
- `@musenli/arbor-tool-environment` → `@musenli/arbor-tool-exec-host` (plugin `tool-exec-host`, `ctx.toolExecHosts`)
- `@musenli/arbor-client-ui-environment` → `@musenli/arbor-client-ui-exec-host` (Remote `ctx.execHostOption`)
- `@musenli/arbor-fs-env` → `@musenli/arbor-fs-exec-host` (`ExecHostFiles`)

On `workspace-root/change`, the optional persisted field `data.environment` is renamed to `data.host` ([persistence record](../../../persistence-changes/2026-12-07-workspace-root-change-host.md)), and the `workingDirectoryEnvironment` and `toolEnvironment` projections become `workingDirectoryHost` and `toolExecHost`.

[`@musenli/arbor-exec-host-ssh`](../../../../packages/experimental/exec-host-ssh/README.md) now installs its default remote daemon at `~/.cache/arbor/daemon/daemon-1.js` instead of `~/.cache/arbor/environment/daemon-1.js`, and uses `$ARBOR_HOME/state/exec-host-ssh/known_hosts` for newly trusted host keys.

Affected: profiles, patches, plugins, and custom tools that reference the former package names, plugin IDs, Cordis services, or `ToolDefinition.environment` / `exec.environment`.

## Migration

1. In each profile `package.json`, replace `@musenli/arbor-client-ui-environment` in `arbor.profile.bundles` with `@musenli/arbor-client-ui-exec-host`.
2. In `cordis.yml` and `cordis.patch.yml`, replace the former package names and plugin IDs (`environment`, `environment-local`, `environment-ssh`, `environment-ssh-config`, `tool-environment`, `client-ui-environment`) with their `exec-host` counterparts.
3. In custom plugins and tools, update imports to `@musenli/arbor-exec-host*` / `@musenli/arbor-fs-exec-host`, service lookups to `ctx.execHosts` / `ctx.toolExecHosts` / `ctx.execHostOption`, `ToolDefinition.environment` / `exec.environment` / `ctx.tools.setEnvironments` to `host` / `exec.host` / `ctx.tools.setHosts`, and `ENVIRONMENT_UNSUPPORTED` / `ENVIRONMENT_UNAVAILABLE` (`EnvironmentUnsupportedError` / `EnvironmentUnavailableError`) to `HOST_UNSUPPORTED` / `HOST_UNAVAILABLE` (`HostUnsupportedError` / `HostUnavailableError`).
4. After upgrading, the next SSH run installs `~/.cache/arbor/daemon/daemon-1.js` automatically; inspect and remove the former `~/.cache/arbor/environment/daemon-1.js` on remote machines when no older Harness uses it. For Sessions that previously selected a remote environment, start a new Session or reselect the execution host.
5. Confirm `arbor` starts without missing-plugin errors and a remote tool call succeeds on a configured host.
