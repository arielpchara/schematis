import { brandSchema } from '../core/brand-schema.js'
import { createOutcome } from '../core/create-outcome.js'
import { getOutcome } from '../core/get-outcome.js'
import { isField } from '../core/is-field.js'
import { isRule } from '../core/is-rule.js'
import { isSchema } from '../core/is-schema.js'
import { prefixPath } from '../core/prefix-path.js'
import { runRules } from '../core/run-rules.js'
import type { Field, Issue, Rule, Schema } from '../core/result.js'
import { toIndex } from '../core/to-index.js'

/** Array schema. First schema is the item type; rules and `map(index)` follow. */
export function isArray<T>(
  ...args: Array<Schema<T> | Rule | Field<string | number, unknown>>
): Schema<T[]> {
  let item: Schema<T> | undefined
  const rules: Rule[] = []
  const indexMaps: Field<string | number, unknown>[] = []

  for (const arg of args) {
    if (isField(arg)) {
      indexMaps.push(arg)
    } else if (isRule(arg)) {
      rules.push(arg)
    } else if (isSchema(arg) && item === undefined) {
      item = arg as Schema<T>
    }
  }

  return brandSchema((value: unknown) => {
    if (!Array.isArray(value)) {
      return createOutcome(value as unknown as T[], [
        { code: 'array', message: 'Expected array', path: [] }
      ])
    }
    const issues: Issue[] = [...runRules(rules, value)]
    const parsed = [...value] as T[]
    const itemSchema = item
    if (itemSchema) {
      value.forEach((element, index) => {
        const outcome = getOutcome(itemSchema(element))
        issues.push(...prefixPath(outcome.issues, index))
        parsed[index] = outcome.value
      })
    }
    for (const field of indexMaps) {
      const index = toIndex(field.key)
      const element = typeof index === 'number' ? parsed[index] : undefined
      const outcome = getOutcome(field.schema(element))
      issues.push(...prefixPath(outcome.issues, index))
      if (typeof index === 'number' && outcome.value !== undefined) {
        parsed[index] = outcome.value as T
      }
    }
    return createOutcome(parsed, issues)
  })
}
