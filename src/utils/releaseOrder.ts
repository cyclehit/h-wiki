import type { SortDirection } from '../types'

export function compareReleaseOrders(left: string, right: string, direction: SortDirection) {
  const leftIsEvent = left.toLowerCase() === 'event'
  const rightIsEvent = right.toLowerCase() === 'event'

  if (leftIsEvent && rightIsEvent) return 0
  if (leftIsEvent !== rightIsEvent) {
    return direction === 'desc' ? (leftIsEvent ? -1 : 1) : (leftIsEvent ? 1 : -1)
  }

  const leftNumber = Number(left)
  const rightNumber = Number(right)
  const result = Number.isFinite(leftNumber) && Number.isFinite(rightNumber)
    ? leftNumber - rightNumber
    : left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' })

  return direction === 'asc' ? result : -result
}
