import { FIELD } from './brand.js'
import type { Field } from './result.js'

/** Type guard for {@link Field} from `map`. */
export function isField(
  value: unknown
): value is Field<string | number, unknown> {
  return typeof value === 'object' && value !== null && FIELD in value
}
