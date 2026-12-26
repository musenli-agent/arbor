# Arbor

English | [中文](README.zh.md)

Arbor (`arbor`) is a personal agent harness maintained by [musenli](https://github.com/musenli), built on DSH (DeepSeek Harness) — a local-first, WorkBuddy-style workspace for coding, research, and everyday tasks.

It is built on an **everything-is-a-plugin** architecture and powered by [Cordis](https://github.com/cordiverse/cordis), whose design is described in [_A Programming Paradigm for Spatiotemporal Composability_](https://arxiv.org/abs/2608.25512).

Arbor is an independent personal fork and is not affiliated with or endorsed by DeepSeek.

Documentation: [https://musenli.github.io/arbor/](https://musenli.github.io/arbor/)

## Developer preview

Arbor is in _developer preview_ and iterating rapidly. **THERE WILL BE COMPATIBILITY-BREAKING CHANGES.**

Review the [safety notice](SAFETY.md) before running the project.

## Run

### Run from `npm`

Install `Node.js`, then run:

```sh
npx @musenli/arbor web
```

The command starts the Web UI at `http://127.0.0.1:3080` by default and opens it in the default browser for a local launch. An SSH launch only prints the host URL because the SSH client or editor owns the local forwarded address. Pass `--no-open` to run the server without opening a browser. See [Web UI guide](docs/user/guide/index.md).

### Run from source

To run from a repository checkout:

```sh
git clone https://github.com/musenli/arbor.git
cd arbor
pnpm install
pnpm run build
pnpm arbor web
```

`pnpm run build` prepares the repository artifacts. `pnpm arbor web` uses those built artifacts without rebuilding.

## Personal overlay

Arbor loads an optional personal patch list from `$ARBOR_HOME/cordis.patch.yml` (default `~/.arbor/cordis.patch.yml`) after the shipped profile layers. A ready-to-edit template lives at [`config/personal-overlay.example.yaml`](config/personal-overlay.example.yaml); copy it to `~/.arbor/cordis.patch.yml` and adjust the model, persona, or telemetry settings.

An id-targeted patch replaces the row's entire `config`, so restate every field you need. Inspect the effective tree with `arbor --profile web --dump-config`.

## Feedback

- Submit feedback or bug reports through [GitHub Issues](https://github.com/musenli/arbor/issues).
- Add the [`arbor-plugin`](https://github.com/topics/arbor-plugin) topic to your plugin repository for discoverability.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Development

Start with the [development guide](docs/development.md) and [architecture documentation](docs/architecture.md).

`pnpm run dev:web` builds, serves, and rebuilds client bundles on source edits in one terminal, and `make help` lists the matching Make targets for Web and Desktop; the guide's application commands section owns the full table.

For agents, follow [AGENTS.md](AGENTS.md).

## Citation

```bibtex
@misc{arbor2026,
  title={Arbor: A Personal Agent Harness Built on DSH},
  author={musenli},
  year={2026},
  publisher={GitHub},
  howpublished={\url{https://github.com/musenli/arbor}},
}
```

## License

[MIT](LICENSE)

Third-party dependencies and their licenses are disclosed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
