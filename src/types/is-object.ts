import { SHAPE } from '../core/brand.js'
import { brandSchema } from '../core/brand-schema.js'
import { createOutcome } from '../core/create-outcome.js'
import { getOutcome } from '../core/get-outcome.js'
import { isField } from '../core/is-field.js'
import { isPlainObject } from '../core/is-plain-object.js'
import { isRule } from '../core/is-rule.js'
import { prefixPath } from '../core/prefix-path.js'
import { runRules } from '../core/run-rules.js'
import type { Field, Issue, ObjectSchema, Rule } from '../core/result.js'

type ObjectShape<A extends Array<Field<string, unknown> | Rule>> = {
  [F in Extract<A[number], Field<string, unknown>> as F['key']]: F extends Field<
    string,
    infer T
  >
    ? T
    : never
}

/** Plain object schema. Fields come from `map`; unknown keys are omitted from parse. */
export function isObject<
  const A extends Array<Field<string, unknown> | Rule>
>(...args: A): ObjectSchema<ObjectShape<A>> {
  const fields: Field<string, unknown>[] = []
  const rules: Rule[] = []

  for (const arg of args) {
    if (isField(arg)) {
      fields.push(arg as Field<string, unknown>)
    } else if (isRule(arg)) {
      rules.push(arg)
    }
  }

  const schema = brandSchema((value: unknown) => {
    if (!isPlainObject(value)) {
      return createOutcome(value as unknown as ObjectShape<A>, [
        { code: 'object', message: 'Expected object', path: [] }
      ])
    }
    const issues: Issue[] = [...runRules(rules, value)]
    const parsed: Record<string, unknown> = {}
    for (const field of fields) {
      const outcome = getOutcome(field.schema(value[field.key]))
      issues.push(...prefixPath(outcome.issues, field.key))
      if (outcome.value !== undefined) {
        parsed[field.key] = outcome.value
      }
    }
    return createOutcome(parsed as ObjectShape<A>, issues)
  })
  return Object.assign(schema, {
    [SHAPE]: fields.map(field => field.key)
  }) as ObjectSchema<ObjectShape<A>>
}
