import type { SortDirection } from '../types'

export function compareReleaseOrders(left: number | undefined, right: number | undefined, direction: SortDirection) {
  const result = (left ?? 0) - (right ?? 0)
  return direction === 'asc' ? result : -result
}
