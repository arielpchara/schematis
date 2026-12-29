import { SCHEMA } from './brand.js'
import { createCheck } from './create-check.js'
import type { Outcome, Schema } from './result.js'

/** Wrap an outcome function as a branded {@link Schema}. */
export function brandSchema<T>(
  run: (value: unknown) => Outcome<T>
): Schema<T> {
  const schema = (value: unknown) => createCheck(run(value))
  return Object.assign(schema, { [SCHEMA]: true as const })
}
