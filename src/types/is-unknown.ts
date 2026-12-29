import { defineType } from '../core/define-type.js'

/** Schema that accepts any value. */
export const isUnknown = defineType(
  'unknown',
  (_value: unknown): _value is unknown => true,
  'Expected value'
)
