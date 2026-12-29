import { brandRule } from '../core/brand-rule.js'

/** Number must be `<= n`. */
export function hasMax(n: number) {
  return brandRule(value => {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return []
    }
    if (value <= n) {
      return []
    }
    return [
      {
        code: 'max',
        message: `Must be at most ${n}`,
        path: []
      }
    ]
  })
}
