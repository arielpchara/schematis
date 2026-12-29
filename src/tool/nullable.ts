import { brandSchema } from '../core/brand-schema.js'
import { createOutcome } from '../core/create-outcome.js'
import { getOutcome } from '../core/get-outcome.js'
import type { Schema } from '../core/result.js'

/** Allow `null` in addition to the inner schema. */
export function nullable<T>(schema: Schema<T>): Schema<T | null> {
  return brandSchema(value => {
    if (value === null) {
      return createOutcome<T | null>(null)
    }
    const outcome = getOutcome(schema(value))
    return createOutcome<T | null>(outcome.value, outcome.issues)
  })
}
