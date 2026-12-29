import { brandSchema } from './brand-schema.js'
import { createOutcome } from './create-outcome.js'
import type { Rule, Schema } from './result.js'
import { runRules } from './run-rules.js'

/**
 * Build a primitive type factory: `(...rules) => Schema`.
 * Guard fails then rules.
 */
export function defineType<T>(
  code: string,
  guard: (value: unknown) => value is T,
  defaultMessage: string
) {
  return (...rules: Rule[]): Schema<T> => {
    return brandSchema((value: unknown) => {
      if (!guard(value)) {
        return createOutcome(value as unknown as T, [
          { code, message: defaultMessage, path: [] }
        ])
      }
      return createOutcome(value, runRules(rules, value))
    })
  }
}