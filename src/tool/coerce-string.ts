import { brandSchema } from '../core/brand-schema.js'
import { getOutcome } from '../core/get-outcome.js'
import type { Schema } from '../core/result.js'
import { isString } from '../types/is-string.js'

/** `String(value)` then validate with `schema`. `undefined` is not converted. */
export function coerceString(
  schema: Schema<string> = isString()
): Schema<string> {
  return brandSchema(value => {
    const converted = value === undefined ? undefined : String(value)
    return getOutcome(schema(converted))
  })
}
