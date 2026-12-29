import { formatPath } from './format-path.js'
import type { Issue, PublicError } from './result.js'

/** Convert an {@link Issue} to a public `{ path, message }` error. */
export function toPublicError(issue: Issue): PublicError {
  return {
    path: formatPath(issue.path),
    message: issue.message
  }
}
