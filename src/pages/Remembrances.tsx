import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import SortableHeader from '../components/SortableHeader'
import { remembrances } from '../data/zone-nova'
import type { Remembrance, SortDirection } from '../types'
import { useTranslation } from 'react-i18next'
import { compareReleaseOrders } from '../utils/releaseOrder'
import { compareIds } from '../utils/sort'
import { formatSteamReleaseDate } from '../utils/steamReleaseDate'
import DataImage from '../components/DataImage'

const rems = remembrances as Remembrance[]
type RemembranceSortKey = 'name' | 'role' | 'rarity' | 'hp' | 'atk' | 'def' | 'expectedSteamReleaseDate' | 'releaseOrder'

export default function Remembrances() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [rarity, setRarity] = useState('')
  const [sortKey, setSortKey] = useState<RemembranceSortKey>('releaseOrder')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  const filtered = useMemo(() => rems.filter((item) =>
    [item.name, item.role].some((value) => value.toLowerCase().includes(search.toLowerCase())) &&
    (!role || item.role === role) &&
    (!rarity || item.rarity === rarity)), [search, role, rarity])

  const sorted = useMemo(() => [...filtered].sort((left, right) => {
    if (sortKey === 'releaseOrder') {
      return compareReleaseOrders(left.releaseOrder, right.releaseOrder, sortDirection) || compareIds(left.id, right.id, sortDirection)
    }

    const values: Record<RemembranceSortKey, string | number | null> = {
      name: left.name,
      role: left.role,
      rarity: left.rarity,
      hp: left.baseStats.hp,
      atk: left.baseStats.atk,
      def: left.baseStats.def,
      expectedSteamReleaseDate: left.expectedSteamReleaseDate,
      releaseOrder: left.releaseOrder,
    }
    const otherValues: Record<RemembranceSortKey, string | number | null> = {
      name: right.name,
      role: right.role,
      rarity: right.rarity,
      hp: right.baseStats.hp,
      atk: right.baseStats.atk,
      def: right.baseStats.def,
      expectedSteamReleaseDate: right.expectedSteamReleaseDate,
      releaseOrder: right.releaseOrder,
    }
    const leftValue = values[sortKey]
    const rightValue = otherValues[sortKey]
    const result = typeof leftValue === 'number' && typeof rightValue === 'number'
      ? leftValue - rightValue
      : String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true, sensitivity: 'base' })

    return (sortDirection === 'asc' ? result : -result) || compareIds(left.id, right.id, sortDirection)
  }), [filtered, sortKey, sortDirection])

  const handleSort = (key: RemembranceSortKey) => {
    if (sortKey === key) {
      setSortDirection((current) => current === 'asc' ? 'desc' : 'asc')
      return
    }
    setSortKey(key)
    setSortDirection('desc')
  }

  return (
    <div className="page">
      <span className="eyebrow">{t('common.zoneNova')}</span>
      <h1>{t('game.remembrances')}</h1>
      <div className="toolbar">
        <label className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('common.search')} /></label>
        <select value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="">{t('common.allRoles')}</option>
          {[...new Set(rems.map((item) => item.role))].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={rarity} onChange={(event) => setRarity(event.target.value)}>
          <option value="">{t('common.allRarities')}</option>
          {[...new Set(rems.map((item) => item.rarity))].map((item) => <option key={item}>{item}</option>)}
        </select>
        {(search || role || rarity) && <button className="clear-button" onClick={() => { setSearch(''); setRole(''); setRarity('') }}>{t('common.clear')}</button>}
      </div>
      <div className="data-table-wrap">
        <table className="data-table remembrance-table">
          <thead><tr>
            <SortableHeader label={t('game.remembrances')} sortKey="name" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.role')} sortKey="role" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.rarity')} sortKey="rarity" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.hp')} sortKey="hp" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.atk')} sortKey="atk" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.def')} sortKey="def" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.expectedSteamReleaseDate')} sortKey="expectedSteamReleaseDate" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.releaseOrder')} sortKey="releaseOrder" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
          </tr></thead>
          <tbody>
            {sorted.map((item) => (
              <tr key={item.id}>
                <td><Link className="table-character" to={`/zone-nova/remembrances/${item.id}`}><DataImage image={item.image} type="remembrance" variant="s" alt="" /><span>{item.name}</span></Link></td>
                <td>{item.role}</td>
                <td><span className={`rarity ${item.rarity.toLowerCase()}`}>{item.rarity}</span>{item.isEvent && <span className="event-tag">{t('common.event')}</span>}</td>
                <td>{item.baseStats.hp.toLocaleString()}</td>
                <td>{item.baseStats.atk.toLocaleString()}</td>
                <td>{item.baseStats.def.toLocaleString()}</td>
                <td>{formatSteamReleaseDate(item.expectedSteamReleaseDate)}</td>
                <td>{item.releaseOrder}</td>
              </tr>
            ))}
            {sorted.length === 0 && <tr><td className="no-results" colSpan={8}>{t('common.noResults')}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
