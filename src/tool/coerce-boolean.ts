import { brandSchema } from '../core/brand-schema.js'
import { getOutcome } from '../core/get-outcome.js'
import type { Schema } from '../core/result.js'
import { isBoolean } from '../types/is-boolean.js'

/** `Boolean(value)` then validate with `schema`. `undefined` is not converted. */
export function coerceBoolean(
  schema: Schema<boolean> = isBoolean()
): Schema<boolean> {
  return brandSchema(value => {
    if (value === undefined) {
      return getOutcome(schema(undefined))
    }
    return getOutcome(schema(Boolean(value)))
  })
}
