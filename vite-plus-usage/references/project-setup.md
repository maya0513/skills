# Project setup

Use the installed `vp` help and local Vite+ docs as the authority. This file records only project-wide choices that are easy to miss; consult the official guide for anything else.

## Configuration

Keep shared `lint`, `fmt`, `staged`, and task settings in the root `vite.config.ts`; do not add standalone Oxlint or Oxfmt configs. In a monorepo, keep app-specific dev/build/test settings near each app and express shared lint differences with root-relative overrides.

Keep Vite Task definitions in `vite.tasks.ts` and import them into `run.tasks`. Define each task as an object with an explicit `command`; task names cannot overlap `package.json` scripts.

## Strong project-specific linting

For React + Vitest with browser code in `src/**` and browser tests with Vitest globals in `tests/**`, use this complete shape and replace the root-relative paths, plugins, and environments to match the project:

```ts
import { defineConfig } from 'vite-plus';
import { tasks } from './vite.tasks';

export default defineConfig({
  lint: {
    ignorePatterns: ['dist/**', 'coverage/**'],
    options: {
      typeAware: true,
      typeCheck: true,
      denyWarnings: true,
      reportUnusedDisableDirectives: 'error',
    },
    categories: {
      correctness: 'error',
      suspicious: 'error',
      perf: 'error',
    },
    overrides: [
      {
        files: ['src/**/*.{ts,tsx}'],
        plugins: ['react'],
        env: { browser: true },
      },
      {
        files: ['tests/**/*.{ts,tsx}'],
        plugins: ['react', 'vitest'],
        env: { browser: true, vitest: true },
      },
    ],
  },
  run: { tasks },
});
```

Complete it from the actual project:

- Add native plugins and environments only for frameworks, runtimes, and test runners the project uses. Scope browser, Node, worker, and test globals with root-relative `overrides` rather than enabling them globally.
- Omit top-level `plugins` to preserve the defaults; `plugins` in an override are merged with them. Omit `env.vitest` when tests import the Vitest APIs instead of enabling globals.
- Ignore only generated, vendored, coverage, and build output. Use overrides instead of broad ignores for first-party code.
- Add `pedantic` or `style` rules only after checking representative code. Use `restriction` only for an explicit architecture policy, and leave `nursery` off.
- Disable a rule only for a demonstrated false positive or compatibility constraint; record the reason and use the narrowest possible override.
- Confirm type-aware linting actually ran; follow the `baseUrl` caveat in `SKILL.md`. Native Vue and Svelte linting may not cover template semantics.

Use `vp lint --print-config` on one representative file per override.

## Vite Task

The matching task module is complete and runs with `vp run verify:project`:

```ts
export const tasks = {
  'verify:project': {
    command: 'vp check',
  },
};
```

Rename the task if `package.json` already has `verify:project`. Tasks are cached and track inputs and outputs by default; add other fields only when the task needs different behavior.

For current options and rule coverage, read the official [Vite+ lint](https://viteplus.dev/guide/lint), [monorepo](https://viteplus.dev/guide/monorepo), [run](https://viteplus.dev/guide/run), and [Oxlint configuration](https://oxc.rs/docs/guide/usage/linter/config) docs.
