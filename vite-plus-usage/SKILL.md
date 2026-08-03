---
name: vite-plus-usage
description: "Use for Vite+ (vite-plus, the `vp` CLI) - VoidZero's unified toolchain that manages the Node runtime, package manager, and Vite/Vitest/Oxlint/Oxfmt/tsdown behind one command. Covers vp commands, vite.config.ts, and gotchas."
---

# Vite+ (vite-plus)

One CLI (`vp`) and one `vite.config.ts` in place of separately-configured Vite, Vitest, Oxlint, Oxfmt, tsdown, lint-staged, and Node/package-manager version management.

Ships very frequently, so flags and config keys below can drift. **If something doesn't work, the installed version is the authority:**

- `vp help` - command list
- `vp <command> --help` - one command in detail
- `node_modules/vite-plus/docs` - full docs, offline, in the project
- https://viteplus.dev/guide/ - same docs online

## CLI

```bash
vp install          # install deps (delegates to the project's package manager)
vp dev              # dev server
vp build            # production build
vp preview          # serve the build

vp test             # Vitest
vp check            # fmt + lint + type-check
vp lint             # Oxlint only
vp fmt              # Oxfmt only

vp add <pkg>        # also: remove, update, outdated, why
vp run <name>       # run a package.json script (shorthand: vpr)
```

`vp add` and friends auto-detect the project's package manager and delegate to it.

### Starting / migrating a project

```bash
vp create                                  # scaffold
vp migrate                                 # convert an existing project
vp install && vp check && vp test && vp build   # validate a migration, then read the diff
```

## vite.config.ts

`defineConfig` from `'vite-plus'` takes everything standard Vite takes, plus per-tool blocks:

```ts
import { defineConfig } from 'vite-plus';

export default defineConfig({
  // ...ordinary Vite config: server, build, preview, plugins

  test: {},   // Vitest        - https://vitest.dev/config/
  lint: {     // Oxlint
    rules: {},
    options: { typeAware: true, typeCheck: true },
  },
  fmt: {      // Oxfmt         - Prettier-like: semi, singleQuote, sortPackageJson, ...
    singleQuote: true,
  },
});
```

Other blocks, same idea: `check`, `pack` (tsdown), `staged` (glob -> command, e.g. `{ '*.{js,ts}': 'vp check --fix' }`), `create`. In a monorepo, `lint.overrides` / `fmt.overrides` scope rules per package.

## Gotchas

**A `package.json` script cannot override a built-in command.** `"dev": "astro dev"` has zero effect on `vp dev`, which always starts Vite's own dev server. Use `vp run dev` to get the script. Same split for `build`, `test`, `preview`, `lint`, `fmt`, `check`, `pack` - so check `package.json` before assuming what a command will execute.

**Type-aware linting is silently skipped, not an error,** when `tsconfig.json` sets `compilerOptions.baseUrl` - `tsgolint` doesn't support it (`baseUrl` is removed in TypeScript 7). `vp check` then passes while `typeAware` and `typeCheck` never ran. `vp migrate` and `vp lint --init` offer to fix it by running `vp dlx @andrewbranch/ts5to6 --fixBaseUrl .`; if that fails or is declined, Vite+ silently drops both options.

**`check.fmt` / `check.lint` only gate the composite `vp check`** - standalone `vp fmt` / `vp lint` still run normally when they're `false`. There is no positive `--fmt` / `--lint` flag, only `--no-fmt` / `--no-lint`, so `vp check --no-fmt --no-lint` is how you get a type-check-only run.

## Beyond this file

These exist; read the docs when they come up rather than guessing at flags:

- **Maintenance** - `vp upgrade`, `vp implode`
- **`lazyPlugins()`** - defers plugin construction for commands that only read metadata (`lint`/`fmt`/`check`/`pack`)
- **Binaries** - `vp exec`, `vp dlx`, `vpx`, `vp node`
- **Workflow guides** - IDE integration, CI, Docker, commit hooks, monorepo, troubleshooting
- **`vp env`** - Vite+ manages the global Node runtime and package manager; `vp env off` opts out, `vp env doctor` diagnoses a broken setup
- **Vite Task** - a cached, dependency-aware task runner configured under `run.tasks` in `vite.config.ts`, driven by the same `vp run`
