---
kind: upgrade-guide
description: "The experimental `@musenli/arbor-client-ui-rewind` bundle, its `ctx.rewind` service and `rewind` Remote, and its sent-message retract control are removed."
---

# `@musenli/arbor-client-ui-rewind` removed

English | [中文](guide.zh.md)

## Change

In 0.3.0-alpha.1, `@musenli/arbor-client-ui-rewind` shipped as an opt-in experimental bundle installed with `arbor plugin --profile <name> add @musenli/arbor-client-ui-rewind`. Its `cordis.patch.yml` inserted `{id: rewind, name: '@musenli/arbor-client-ui-rewind'}`, providing `ctx.rewind` and the `rewind.rewind` Remote on the Host and adding **Retract and redo from here** under sent messages in Web.

The next release removes `@musenli/arbor-client-ui-rewind`, all of its entry points (`.`, `./client`, `./remote`, `./typert`, `./types`, `./cordis.patch.yml`, and `./locale/*.json`), `ctx.rewind`, and the `rewind` Remote. Profiles that still select `@musenli/arbor-client-ui-rewind` in `arbor.profile.bundles` or insert an `id: rewind` row naming `@musenli/arbor-client-ui-rewind` in `cordis.patch.yml` or a `--patch` overlay cannot load that bundle or row after upgrading: an installed `0.3.0-alpha.1` registry copy fails the runtime peer-version check with no newer version published, and a development `link:` dependency points to a deleted workspace directory.

Existing Sessions created with `origin: 'rewind'` and their archived sources remain readable and listed as ordinary Sessions ([persistence record](../../../persistence-changes/2026-12-03-session-origin-rewind.md)). Deployments that never installed or referenced `@musenli/arbor-client-ui-rewind` are unaffected.

## Migration

1. For each profile that installed the bundle, stop any non-HMR `arbor` process using that profile and run `arbor plugin --profile <name> remove @musenli/arbor-client-ui-rewind`. For a profile directory managed by another tool, remove `@musenli/arbor-client-ui-rewind` from `arbor.profile.bundles` and `dependencies` in `$ARBOR_HOME/profiles/<name>/package.json` and reinstall its dependencies.
2. Remove any `id: rewind` or `name: '@musenli/arbor-client-ui-rewind'` entries from `$ARBOR_HOME/profiles/<name>/cordis.patch.yml`, `$ARBOR_HOME/cordis.patch.yml`, and `--patch` overlays, and remove any `@musenli/arbor-client-ui-rewind@...` key from `$ARBOR_HOME/profiles/<name>/compatibility.json`.
3. Remove imports of `@musenli/arbor-client-ui-rewind` (and its subpaths) and references to `ctx.rewind` or the `rewind` Remote from external plugins.
4. Run `arbor --profile <name> --dump-config` and confirm that neither `@musenli/arbor-client-ui-rewind` nor an `id: rewind` row appears in the resolved tree, the Plugins page shows no failed `@musenli/arbor-client-ui-rewind` bundle, and existing `origin: 'rewind'` Sessions still open from the sidebar.
