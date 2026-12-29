import { SCHEMA } from './brand.js'
import type { Schema } from './result.js'

/** Type guard for branded schemas. */
export function isSchema(value: unknown): value is Schema<unknown> {
  return typeof value === 'function' && SCHEMA in value
}
