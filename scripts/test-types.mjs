// Builds, packs and installs schematis into a temporary NodeNext consumer, then
// type-checks it. Fails if the published types do not resolve or become `any`.
import { execFileSync } from 'node:child_process'
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc')
const consumer = mkdtempSync(join(tmpdir(), 'schematis-types-'))

function npm(args, cwd) {
  // `npm publish --dry-run` would otherwise stop the nested pack from writing.
  const env = { ...process.env, npm_config_dry_run: 'false' }
  return execFileSync('npm', args, {
    cwd,
    env,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit']
  })
}

const probe = `
import * as main from 'schematis'
import * as types from 'schematis/types'
import * as rules from 'schematis/rules'
import * as tool from 'schematis/tool'
import type { Check, Infer, Rule, Schema } from 'schematis'

type IsAny<T> = 0 extends 1 & T ? true : false
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false
type Expect<T extends true> = T

// Names of the exports that are \`any\`, take \`any\` or return \`any\`.
type AnyExports<M> = {
  [K in keyof M]: IsAny<M[K]> extends true
    ? K
    : M[K] extends (...args: infer A) => infer R
      ? IsAny<R> extends true
        ? K
        : IsAny<A[number]> extends true
          ? K
          : never
      : never
}[keyof M]

const user = main.isObject(
  main.map('id', main.isString()),
  main.map('age', main.isNumber(rules.hasMin(0)))
)

export type Assertions = [
  Expect<Equal<AnyExports<typeof main>, never>>,
  Expect<Equal<AnyExports<typeof types>, never>>,
  Expect<Equal<AnyExports<typeof rules>, never>>,
  Expect<Equal<AnyExports<typeof tool>, never>>,
  Expect<Equal<ReturnType<typeof main.isString>, Schema<string>>>,
  Expect<Equal<ReturnType<typeof types.isString>, Schema<string>>>,
  Expect<Equal<ReturnType<typeof rules.hasMin>, Rule>>,
  Expect<Equal<IsAny<Rule>, false>>,
  Expect<Equal<IsAny<Schema<string>>, false>>,
  Expect<Equal<IsAny<Check<string>>, false>>,
  Expect<Equal<IsAny<Infer<typeof user>>, false>>
]

// @ts-expect-error a schema is not a number
export const n: number = types.isString()
`

function findExtensionless(dir) {
  const relative = /(?:from\s+|import\(\s*|import\s+)(['"])(\.{1,2}(?:\/[^'"]*)?)\1/g
  return readdirSync(dir, { recursive: true })
    .filter(file => /\.d\.c?ts$/.test(file))
    .flatMap(file =>
      [...readFileSync(join(dir, file), 'utf8').matchAll(relative)]
        .filter(([, , specifier]) => !specifier.endsWith('.js'))
        .map(([, , specifier]) => `${file}: ${specifier}`)
    )
}

try {
  npm(['run', 'build'], root)
  const [{ filename }] = JSON.parse(
    npm(['pack', '--json', '--pack-destination', consumer], root)
  )

  writeFileSync(
    join(consumer, 'package.json'),
    JSON.stringify({ type: 'module', private: true })
  )
  npm(['install', '--no-audit', '--no-fund', `./${filename}`], consumer)
  writeFileSync(join(consumer, 'probe.ts'), probe)

  const extensionless = findExtensionless(
    join(consumer, 'node_modules/schematis/dist')
  )
  if (extensionless.length > 0) {
    throw new Error(
      `relative specifiers without extension:\n${extensionless.join('\n')}`
    )
  }

  for (const mode of ['nodenext', 'node16']) {
    for (const skipLibCheck of [true, false]) {
      console.log(`tsc --module ${mode} --skipLibCheck ${skipLibCheck}`)
      writeFileSync(
        join(consumer, 'tsconfig.json'),
        JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: mode,
            moduleResolution: mode,
            strict: true,
            noEmit: true,
            types: [],
            skipLibCheck
          },
          files: ['probe.ts']
        })
      )
      execFileSync(process.execPath, [tsc, '-p', consumer], {
        stdio: 'inherit'
      })
    }
  }

  console.log('types ok')
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
} finally {
  rmSync(consumer, { recursive: true, force: true })
}
