# Portfolio

Personal portfolio site, built with [Vite](https://vite.dev/) and plain HTML/CSS/JS.

## Setup

Node.js is pinned via [mise](https://mise.jdx.dev/) (see `mise.toml`). Install mise first ([instructions](https://mise.jdx.dev/getting-started.html)), then:

```sh
mise trust
mise install
```

This installs the pinned Node.js version, which already bundles `npm` — there is no separate `npm` tool to install.

**Installing the tool is not enough.** `mise install` puts Node/npm on disk, but a plain `npm` won't be on your shell's `PATH` until mise is hooked into that shell — run `mise doctor` and check for `activated: no` / `shims_on_path: no` if `npm: command not found` happens. Fix it with exactly one of:

- **Prefix every command** (works immediately, no shell setup): `mise exec -- npm install`, `mise exec -- npm run dev`, etc.
- **Activate mise for your shell** (one-time, recommended): add mise's activation to your shell config — for zsh, `eval "$(mise activate zsh)"` in `~/.zshrc` (see mise's [shell setup docs](https://mise.jdx.dev/getting-started.html#activate-mise) for other shells) — then open a *new* shell. After that, plain `npm`/`node` resolve automatically, in this repo and any other that pins a tool via mise.

Once one of those is in place, install dependencies:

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
