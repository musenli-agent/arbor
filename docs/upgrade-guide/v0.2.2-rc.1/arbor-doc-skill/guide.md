---
kind: upgrade-guide
description: "Creator mode replaces its four skills with one `arbor-doc` skill, and the repository documentation skill becomes `arbor-doc-writing`."
---

# `arbor-doc` replaces the Creator mode skills

English | [中文](guide.zh.md)

## Change

Creator mode offered four skills from `@musenli/arbor-agent-preset`: `cordis-plugin-development`, `editing-cordis-compositions`, `cordis-composition-reference`, and `agent-experience`. It now offers one skill, `arbor-doc`. Its former content is in files that `arbor-doc` reads on demand, under `skills/arbor-doc/references/` and `skills/arbor-doc/templates/` of that package. The old skill names no longer appear in the skill catalog, and loading one by name fails.

In an Arbor source checkout, the documentation-writing skill `.agents/skills/arbor-doc` is now `.agents/skills/arbor-doc-writing`, named `arbor-doc-writing`.

This affects Creator mode users whose prompts, saved instructions, or own skills name an old skill, and compositions or scripts that read files at the old paths.

## Migration

1. Replace each old skill name in prompts, instructions, and skills with `arbor-doc`; for the source checkout documentation skill, use `arbor-doc-writing`.
2. Replace file paths under `@musenli/arbor-agent-preset/skills/` as follows:

   | Old path | New path |
   |---|---|
   | `cordis-plugin-development/SKILL.md` | `arbor-doc/references/plugin-development.md` |
   | `cordis-plugin-development/references/<file>` | `arbor-doc/references/<file>` |
   | `cordis-plugin-development/templates/<name>/` | `arbor-doc/templates/<name>/` |
   | `editing-cordis-compositions/SKILL.md` | `arbor-doc/references/compositions.md` |
   | `cordis-composition-reference/SKILL.md` | `arbor-doc/references/composition-reference.md` |
   | `cordis-composition-reference/references/packages.md` | `arbor-doc/references/packages.md` |
   | `agent-experience/SKILL.md` | `arbor-doc/references/tool-design.md` |

3. A composition that sets `customSkillDirs` to the package's `skills` directory needs no change.
4. Rename or remove a skill named `arbor-doc` in a project's `.arbor/skills/` or `.agents/skills/`: project skills take precedence and would hide the packaged one. In an Arbor source checkout, update the checkout to a revision that contains this change, which renames the repository skill.
5. Start a new Creator mode session with an installation or revision that contains this change, and confirm that the skill catalog lists `arbor-doc` and none of the four skills this package shipped before.
