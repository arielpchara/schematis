import { defineType } from '../core/define-type.js'

/** Schema for JSON strings. */
export const isString = defineType(
  'string',
  (value: unknown): value is string => typeof value === 'string',
  'Expected string'
)
