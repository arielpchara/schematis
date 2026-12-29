import { brandSchema } from '../core/brand-schema.js'
import { createOutcome } from '../core/create-outcome.js'
import type { Schema } from '../core/result.js'

/** Schema that accepts only `undefined`. */
export function isUndefined(): Schema<undefined> {
  return brandSchema(value => {
    if (value === undefined) {
      return createOutcome(undefined)
    }
    return createOutcome(undefined, [
      { code: 'undefined', message: 'Expected undefined', path: [] }
    ])
  })
}
