# Arbor

[English](README.md) | 中文

Arbor（`arbor`）是由 [musenli](https://github.com/musenli) 维护的个人 agent harness（智能体框架），基于 DSH（DeepSeek Harness）构建，定位为本地优先、类似 WorkBuddy 的个人工作台，可用于编码、研究与日常任务。

它构建于**一切皆插件**的架构之上，由 [Cordis](https://github.com/cordiverse/cordis) 驱动，其设计参见论文 [_A Programming Paradigm for Spatiotemporal Composability_](https://arxiv.org/abs/2608.25512)。

Arbor 是独立的个人分叉，与 DeepSeek 无关联，也不代表官方立场或授权。

文档：[https://musenli.github.io/arbor/](https://musenli.github.io/arbor/)

## 开发者预览

Arbor 处于 _开发者预览_ 阶段，正在快速迭代。**未来将出现破坏兼容性的变更。**

运行本项目前，请阅读[安全说明](SAFETY.zh.md)。

<a id="run"></a>

## 运行

### 通过 `npm` 运行

安装 `Node.js`，然后运行：

```sh
npx @musenli/arbor web
```

该命令默认会在 `http://127.0.0.1:3080` 启动 Web UI，本机启动时还会用默认浏览器打开页面。通过 SSH 启动时只打印宿主机 URL，因为本地转发地址由 SSH 客户端或编辑器持有。传入 `--no-open` 可仅运行服务器而不打开浏览器。详见 [Web UI 指南](docs/user/guide/index.zh.md)。

<a id="run-from-source"></a>

### 从源码运行

如需从仓库源码运行：

```sh
git clone https://github.com/musenli/arbor.git
cd arbor
pnpm install
pnpm run build
pnpm arbor web
```

`pnpm run build` 会准备仓库产物。`pnpm arbor web` 会直接使用这些已构建产物，不会重新构建。

<a id="personal-overlay"></a>

## 个人覆盖层

Arbor 在出厂 profile 层之后加载可选的个人补丁列表 `$ARBOR_HOME/cordis.patch.yml`（默认 `~/.arbor/cordis.patch.yml`）。可直接编辑的模板见 [`config/personal-overlay.example.yaml`](config/personal-overlay.example.yaml)，复制到 `~/.arbor/cordis.patch.yml` 后按需调整模型、人设或遥测设置。

按 `id` 定向的补丁会替换该配置行的整个 `config`，因此需要重述所有需要的字段。可用 `arbor --profile web --dump-config` 查看最终生效的配置树。

## 反馈

- 通过 [GitHub Issues](https://github.com/musenli/arbor/issues) 提交反馈或 bug 报告。
- 为你的插件仓库添加 [`arbor-plugin`](https://github.com/topics/arbor-plugin) 话题，便于被发现。

## 参与贡献

参见 [CONTRIBUTING.md](CONTRIBUTING.zh.md)。

## 开发

请先阅读[开发指南](docs/development.zh.md)与[架构文档](docs/architecture.zh.md)。

`pnpm run dev:web` 会在一个终端里完成构建、启动，并在源码修改时重建 client bundle；`make help` 列出 Web 与 Desktop 对应的 Make target。完整表格见开发指南的「应用命令」一节。

面向 agent：请遵循 [AGENTS.md](AGENTS.md)。

## 引用

```bibtex
@misc{arbor2026,
  title={Arbor: A Personal Agent Harness Built on DSH},
  author={musenli},
  year={2026},
  publisher={GitHub},
  howpublished={\url{https://github.com/musenli/arbor}},
}
```

## 许可证

[MIT](LICENSE)

第三方依赖及其许可证见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
