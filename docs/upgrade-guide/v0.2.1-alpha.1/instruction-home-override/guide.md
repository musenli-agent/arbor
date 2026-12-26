---
kind: upgrade-guide
description: "The `agent-instructions` row no longer accepts `dshHome`; instruction loading always resolves the harness home from `$ARBOR_HOME` or `~/.arbor`."
---

# Instruction loading resolves one harness home

English | [中文](guide.zh.md)

## Change

`@musenli/arbor-agent-instructions` removed its `dshHome` config field. The plugin resolves the harness home through `resolveDshHome()` from `@musenli/arbor-home-paths`, like every other harness consumer: the home is `$ARBOR_HOME` when it is set and non-blank, otherwise `~/.arbor`, with tilde expansion.

A `cordis.yml`, profile patch, or `--patch` overlay that still sets `dshHome` on the `agent-instructions` row has no effect: the row keeps the stray key and the plugin ignores it, so instruction loading follows the process home. Other providers, such as `arbor-skill-filesystem` and `arbor-shell-env`, keep their own home fields; this removal covers the instruction loader only.

## Migration

1. Delete `dshHome` from the `agent-instructions` row in `cordis.yml`, `$ARBOR_HOME/cordis.patch.yml`, `$ARBOR_HOME/profiles/<profile>/cordis.patch.yml`, and any `--patch` overlay.
2. Where the override pointed at a non-default home, export `ARBOR_HOME` for the process instead, so every harness consumer reads that home.
3. Confirm with `arbor --profile <profile> --dump-config` that the `agent-instructions` row lists only its remaining fields, and that a new session's first request shows `Instructions from: $ARBOR_HOME/AGENTS.md` (or `~/.arbor/AGENTS.md`) when that file exists.
