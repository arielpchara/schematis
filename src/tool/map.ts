import { FIELD } from '../core/brand.js'
import type { Field, Schema } from '../core/result.js'

/** Bind an object key or array index to a schema. */
export function map<K extends string | number, T>(
  key: K,
  schema: Schema<T>
): Field<K, T> {
  return {
    [FIELD]: true,
    key,
    schema
  }
}
