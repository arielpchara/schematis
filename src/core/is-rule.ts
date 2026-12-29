import { RULE } from './brand.js'
import type { Rule } from './result.js'

/** Type guard for branded rules. */
export function isRule(value: unknown): value is Rule {
  return typeof value === 'function' && RULE in value
}
