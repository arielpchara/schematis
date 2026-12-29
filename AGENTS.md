# Agents

Instructions for coding agents working on schematis.

## What this is

Zero-dep functional JSON validator. Types and rules are functions. Bind keys with `map`. A schema call returns a check object, not `{ ok, value }`.

Read [`GUIDELINES.md`](GUIDELINES.md) and [`docs/`](docs/README.md) before changing API.

## Commands

```
npm test          # vitest
npm run typecheck
npm run lint
npm run build     # vite lib, ESM + CJS
npm run test:cjs  # require() smoke test (after build)
npm run test:types # builds, packs, type-checks a NodeNext consumer
```

Node LTS (`lts/*`, engines `>=24`). `"type": "module"` with dual `import` / `require` exports.

## Layout

```
src/core/     pipeline, Check, brands
src/types/    isString, isObject, isUnion, …
src/rules/    hasMin, isEmail, …
src/tool/     map, transform, refine, strict, coerce*, optional
docs/         function reference (types, rules, tools, core)
```

Public entry: `schematis` plus subpaths `schematis/types`, `schematis/rules`, `schematis/tool`.

## How to add something

1. One new file, one exported function, kebab-case filename (`is-email.ts` → `isEmail`).
2. JSDoc on the export.
3. Colocated `*.test.ts` using the check API (`isValid`, `assert`, `getParsed`, `getErrors`).
4. Named re-export from the domain `index.ts` and `src/index.ts`.
5. Document in the matching `docs/*.md` page.
6. Run `typecheck`, `lint`, `test`.

**Type** (`src/types`): use `defineType` for primitives; `brandSchema` + `getOutcome` for composition.

**Rule** (`src/rules`): `brandRule`, skip wrong-typed values, skip `undefined`.

**Tool** (`src/tool`): wrap or bind schemas (`map`, `transform`, `nullable`, `strict`). Tools take types; `strict` takes `ObjectSchema`.

## Pipeline (`defineType`)

1. Guard fails → one type issue; stop.
2. Run rules; keep parsed input even if they fail.

`transform` wraps a schema; it is not a `defineType` argument.

## Constraints

- No `export default`.
- No fluent builders.
- Do not commit unless asked. Do not force-push.
- Do not add runtime dependencies.
- Keep the public check method names: `isValid`, `assert`, `getParsed`, `getErrors`.

## OpenCode flows

- `/commit` — commit current work (never unless asked)
- `/pr` — bump semver if needed, then open a pull request
- `/bump` — bump `package.json` (major / minor / patch)
- `/docs` — sync function catalog after API changes
- `/review` — GUIDELINES review (read-only)

## Merging

Merging a PR to `main` triggers CI. A Tag job reads `package.json` and pushes `v{version}` if it does not yet exist, then starts Publish on that tag. Agents must not create tags.
