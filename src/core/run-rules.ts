import type { Issue, Rule } from './result.js'

/** Run every rule and concatenate issues. */
export function runRules(rules: Rule[], value: unknown): Issue[] {
  return rules.flatMap(rule => rule(value))
}
