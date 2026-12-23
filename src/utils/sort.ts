import type { SortDirection } from '../types'

export function compareIds(left: string, right: string, direction: SortDirection) {
  const result = left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' })
  return direction === 'asc' ? result : -result
}
