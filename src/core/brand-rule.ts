import { RULE } from './brand.js'
import type { Issue, Rule } from './result.js'

/** Mark a function as a branded {@link Rule}. */
export function brandRule(rule: (value: unknown) => Issue[]): Rule {
  return Object.assign(rule, { [RULE]: true as const })
}
