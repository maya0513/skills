---
name: vite-plus-usage
description: "Use for Vite+ (vp): VoidZero's Vite/Vitest/Oxlint/Oxfmt/Rolldown/tsdown/Vite Task toolchain and runtime/package manager. Covers CLI, vite.config.ts, and gotchas; task definitions go in vite.tasks.ts."
---

# Vite+ (vite-plus)

One CLI (`vp`) and a central `vite.config.ts` unify Vite, Vitest, Oxlint, Oxfmt, Rolldown, tsdown, Vite Task, lint-staged, and Node/package-manager version management; Vite Task definitions live in `vite.tasks.ts`.

Ships very frequently, so flags and config keys below can drift. **If something doesn't work, the installed version is the authority:**

- `vp help` - command list
- `vp <command> --help` - one command in detail
- `node_modules/vite-plus/docs` - full docs, offline, in the project
- https://viteplus.dev/guide/ - same docs online

## CLI

Common commands: `vp install`, `vp dev`, `vp build`, `vp preview`, `vp test`, `vp check`, `vp lint`, `vp fmt`, `vp add`, and `vp run`.

Dependency commands such as `vp add` auto-detect the project's package manager and delegate to it.

## vite.config.ts

`defineConfig` from `'vite-plus'` takes everything standard Vite takes, plus per-tool blocks:

```ts
import { defineConfig } from 'vite-plus';

export default defineConfig({
  // ...ordinary Vite config: server, build, preview, plugins

  test: {},   // Vitest
  lint: {     // Oxlint
    rules: {},
    options: { typeAware: true, typeCheck: true },
  },
  fmt: {      // Oxfmt
    singleQuote: true,
  },
});
```

Other blocks, same idea: `check`, `pack` (tsdown), `staged` (glob -> command, e.g. `{ '*.{js,ts}': 'vp check --fix' }`), `create`. In a monorepo, `lint.overrides` / `fmt.overrides` scope rules per package.

## Vite Task

`vp run <name>` runs a `package.json` script or a task under `run.tasks`; the names cannot overlap. Tasks are cached by default and automatically track files they read and write. Use `dependsOn` to order related tasks.

Always keep task definitions in a separate `vite.tasks.ts`:

```ts
// vite.tasks.ts
export const tasks = {
  build: 'vp build',
  deploy: {
    command: 'deploy-script --prod',
    dependsOn: ['build'],
    cache: false,
  },
};
```

```ts
// vite.config.ts
import { defineConfig } from 'vite-plus';
import { tasks } from './vite.tasks';

export default defineConfig({
  run: { tasks },
});
```

## Gotchas

**A `package.json` script cannot override a built-in command.** `"dev": "astro dev"` has zero effect on `vp dev`, which always starts Vite's own dev server. Use `vp run dev` to get the script. Same split for `build`, `test`, `preview`, `lint`, `fmt`, `check`, `pack` - so check `package.json` before assuming what a command will execute.

**Type-aware linting is silently skipped, not an error,** when `tsconfig.json` sets `compilerOptions.baseUrl` - `tsgolint` doesn't support it (`baseUrl` is removed in TypeScript 7). `vp lint --init` offers to fix it by running `vp dlx @andrewbranch/ts5to6 --fixBaseUrl .`; if that fails or is declined, Vite+ silently drops both options.

**`check.fmt` / `check.lint` only gate the composite `vp check`** - standalone `vp fmt` / `vp lint` still run normally when they're `false`. There is no positive `--fmt` / `--lint` flag, only `--no-fmt` / `--no-lint`, so `vp check --no-fmt --no-lint` is how you get a type-check-only run.

## Beyond this file

For maintenance, `lazyPlugins()`, binaries, `vp env`, workflow guides, and troubleshooting, read the docs instead of guessing flags or config.
