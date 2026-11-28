import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import type { SortDirection } from '../types'

interface SortableHeaderProps<Key extends string> {
  label: string
  sortKey: Key
  activeKey: Key
  direction: SortDirection
  onSort: (key: Key) => void
}

export default function SortableHeader<Key extends string>({
  label,
  sortKey,
  activeKey,
  direction,
  onSort,
}: SortableHeaderProps<Key>) {
  const active = sortKey === activeKey
  const Icon = active ? (direction === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown

  return (
    <th aria-sort={active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button className="sort-button" type="button" onClick={() => onSort(sortKey)}>
        {label}
        <Icon aria-hidden="true" size={14} />
      </button>
    </th>
  )
}
