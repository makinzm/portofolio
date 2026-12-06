# Portfolio

Personal portfolio site, built with [Vite](https://vite.dev/) and plain HTML/CSS/JS.

## Setup

Node.js is pinned via [mise](https://mise.jdx.dev/) (see `mise.toml`). Install mise first ([instructions](https://mise.jdx.dev/getting-started.html)), then:

```sh
mise trust
mise install
```

This installs the pinned Node.js version, which already bundles `npm` — there is no separate `npm` tool to install.

`node`/`npm` are only on your `PATH` inside a shell where mise is active. Pick one:

- **Per command** (no shell setup needed): prefix commands with `mise exec --`, e.g. `mise exec -- npm install`.
- **Every shell** (recommended for regular use): add mise's shell activation to your shell config, e.g. for zsh add `eval "$(mise activate zsh)"` to `~/.zshrc` (see mise's [shell setup docs](https://mise.jdx.dev/getting-started.html#activate-mise) for other shells), then open a new shell. After that, plain `npm`/`node` resolve to the pinned version automatically.

Then install dependencies:

```sh
npm install
```

## Scripts

- `npm run dev` — start the local dev server
- `npm run build` — build for production into `dist/`
- `npm run preview` — preview the production build locally
- `npm test` — run the test suite (vitest)

## CI/CD

- `.github/workflows/test.yml` runs the test suite on every push/PR to `main`.
- `.github/workflows/deploy.yml` deploys to GitHub Pages — see `docs/github-pages-setup.md` for the one-time repository setup it depends on.
