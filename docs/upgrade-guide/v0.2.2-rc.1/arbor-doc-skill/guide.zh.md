---
kind: upgrade-guide
description: "创造模式用一个 `arbor-doc` skill 取代原有的四个 skill，仓库文档 skill 更名为 `arbor-doc-writing`。"
---

# `arbor-doc` 取代创造模式的 skill

[English](guide.md) | 中文

## 变更

创造模式原先从 `@musenli/arbor-agent-preset` 提供四个 skill（技能）：`cordis-plugin-development`、`editing-cordis-compositions`、`cordis-composition-reference` 和 `agent-experience`。现在只提供一个 skill：`arbor-doc`。原有内容位于该包 `skills/arbor-doc/references/` 和 `skills/arbor-doc/templates/` 下的文件中，由 `arbor-doc` 按需读取。旧 skill 名称不再出现在 skill 目录中，按名称加载旧 skill 会失败。

在 Arbor 源码 checkout 中，文档编写 skill `.agents/skills/arbor-doc` 现为 `.agents/skills/arbor-doc-writing`，名称为 `arbor-doc-writing`。

受影响的对象包括：提示词、已保存指令或自有 skill 中引用旧 skill 名称的创造模式用户，以及读取旧路径文件的组合或脚本。

## 迁移

1. 将提示词、指令和 skill 中的每个旧 skill 名称替换为 `arbor-doc`；源码 checkout 中的文档 skill 改用 `arbor-doc-writing`。
2. 按下表替换 `@musenli/arbor-agent-preset/skills/` 下的文件路径：

   | 旧路径 | 新路径 |
   |---|---|
   | `cordis-plugin-development/SKILL.md` | `arbor-doc/references/plugin-development.md` |
   | `cordis-plugin-development/references/<file>` | `arbor-doc/references/<file>` |
   | `cordis-plugin-development/templates/<name>/` | `arbor-doc/templates/<name>/` |
   | `editing-cordis-compositions/SKILL.md` | `arbor-doc/references/compositions.md` |
   | `cordis-composition-reference/SKILL.md` | `arbor-doc/references/composition-reference.md` |
   | `cordis-composition-reference/references/packages.md` | `arbor-doc/references/packages.md` |
   | `agent-experience/SKILL.md` | `arbor-doc/references/tool-design.md` |

3. 将 `customSkillDirs` 设为该包 `skills` 目录的组合无需修改。
4. 重命名或删除项目 `.arbor/skills/` 或 `.agents/skills/` 中名为 `arbor-doc` 的 skill：项目 skill 优先级更高，会遮蔽随包提供的同名 skill。在 Arbor 源码 checkout 中，将该 checkout 更新到包含本变更的修订版本；本变更会重命名仓库 skill。
5. 使用包含本变更的安装或修订版本新建一个创造模式会话，确认 skill 目录列出 `arbor-doc`，且不包含本包此前提供的四个 skill 中的任何一个。
