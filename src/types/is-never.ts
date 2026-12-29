import { brandSchema } from '../core/brand-schema.js'
import { createOutcome } from '../core/create-outcome.js'
import type { Schema } from '../core/result.js'

/** Schema that rejects every value. */
export function isNever(): Schema<never> {
  return brandSchema(value =>
    createOutcome(value as never, [
      { code: 'never', message: 'Expected never', path: [] }
    ])
  )
}
