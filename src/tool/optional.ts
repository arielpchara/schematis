import { brandSchema } from '../core/brand-schema.js'
import { createOutcome } from '../core/create-outcome.js'
import { getOutcome } from '../core/get-outcome.js'
import type { Schema } from '../core/result.js'

/** Allow `undefined` in addition to the inner schema. */
export function optional<T>(schema: Schema<T>): Schema<T | undefined> {
  return brandSchema(value => {
    if (value === undefined) {
      return createOutcome(undefined as T | undefined)
    }
    const outcome = getOutcome(schema(value))
    return createOutcome<T | undefined>(outcome.value, outcome.issues)
  })
}