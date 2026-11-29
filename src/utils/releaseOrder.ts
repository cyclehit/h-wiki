import type { SortDirection } from '../types'

export function compareReleaseOrders(left: number, right: number, direction: SortDirection) {
  const result = left - right
  return direction === 'asc' ? result : -result
}
