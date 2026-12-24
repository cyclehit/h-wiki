import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, MoveHorizontal, Search, SlidersHorizontal } from 'lucide-react'
import SortableHeader from '../components/SortableHeader'
import type { Remembrance, SortDirection } from '../types'
import { useTranslation } from 'react-i18next'
import { compareReleaseOrders } from '../utils/releaseOrder'
import { compareIds } from '../utils/sort'
import { formatSteamReleaseDate } from '../utils/steamReleaseDate'
import DataImage from '../components/DataImage'
import { useGame } from '../hooks/useGame'
import RoleIcon from '../components/RoleIcon'

type RemembranceSortKey = 'name' | 'role' | 'rarity' | 'hp' | 'atk' | 'def' | 'expectedSteamReleaseDate' | 'releaseOrder'

export default function Remembrances() {
  const { t } = useTranslation()
  const game = useGame()
  const rems = game.remembrances as Remembrance[]
  const hasReleaseOrder = rems.some((item) => item.releaseOrder !== undefined)
  const hasSteamReleaseDate = game.hasSteamReleaseDate && rems.some((item) =>
    item.expectedSteamReleaseDate !== undefined,
  )
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [rarity, setRarity] = useState('')
  const [sortKey, setSortKey] = useState<RemembranceSortKey>(hasReleaseOrder ? 'releaseOrder' : 'name')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  const filtered = useMemo(() => rems.filter((item) =>
    [item.name, item.role].some((value) => value.toLowerCase().includes(search.toLowerCase())) &&
    (!role || item.role === role) &&
    (!rarity || item.rarity === rarity)), [rems, search, role, rarity])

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
      expectedSteamReleaseDate: left.expectedSteamReleaseDate ?? null,
      releaseOrder: left.releaseOrder ?? 0,
    }
    const otherValues: Record<RemembranceSortKey, string | number | null> = {
      name: right.name,
      role: right.role,
      rarity: right.rarity,
      hp: right.baseStats.hp,
      atk: right.baseStats.atk,
      def: right.baseStats.def,
      expectedSteamReleaseDate: right.expectedSteamReleaseDate ?? null,
      releaseOrder: right.releaseOrder ?? 0,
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
    <div className="page database-page">
      <header className="tier-page-heading">
        <div>
          <span className="eyebrow">{t(game.translationKey)}</span>
          <h1>{t('game.remembrances')}</h1>
          <p className="page-intro">{t('database.remembrancesDescription')}</p>
        </div>
        <span className="tier-page-emblem" aria-hidden="true"><BookOpen size={30} /></span>
      </header>
      <section className="database-filters" aria-label={t('common.filters')}>
        <div className="database-filter-heading">
          <span><SlidersHorizontal size={16} aria-hidden="true" />{t('common.filters')}</span>
          <span className="database-count" aria-live="polite">{t('database.results', { count: sorted.length })}</span>
        </div>
        <div className="toolbar">
          <label className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('common.search')} aria-label={t('common.search')} /></label>
          <select value={role} onChange={(event) => setRole(event.target.value)} aria-label={t('common.role')}>
            <option value="">{t('common.allRoles')}</option>
            {[...new Set(rems.map((item) => item.role))].map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={rarity} onChange={(event) => setRarity(event.target.value)} aria-label={t('common.rarity')}>
            <option value="">{t('common.allRarities')}</option>
            {[...new Set(rems.map((item) => item.rarity))].map((item) => <option key={item}>{item}</option>)}
          </select>
          {(search || role || rarity) && <button className="clear-button" onClick={() => { setSearch(''); setRole(''); setRarity('') }}>{t('common.clear')}</button>}
        </div>
      </section>
      <p className="database-scroll-hint"><MoveHorizontal size={15} aria-hidden="true" />{t('database.scrollHint')}</p>
      <div className="data-table-wrap" role="region" aria-label={t('game.remembrances')} tabIndex={0}>
        <table className="data-table remembrance-table">
          <thead><tr>
            <SortableHeader label={t('game.remembrances')} sortKey="name" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.role')} sortKey="role" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.rarity')} sortKey="rarity" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.hp')} sortKey="hp" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.atk')} sortKey="atk" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.def')} sortKey="def" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            {hasSteamReleaseDate && <SortableHeader label={t('common.expectedSteamReleaseDate')} sortKey="expectedSteamReleaseDate" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />}
            {hasReleaseOrder && <SortableHeader label={t('common.releaseOrder')} sortKey="releaseOrder" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />}
          </tr></thead>
          <tbody>
            {sorted.map((item) => (
              <tr key={item.id}>
                <td><Link className="table-character" to={`/${game.id}/remembrances/${item.id}`}><DataImage image={item.image} type="remembrance" variant="s" alt="" /><span>{item.name}</span></Link></td>
                <td><span className="database-role"><RoleIcon role={item.role} />{item.role}</span></td>
                <td>
                  <div className="table-tags">
                    <span className={`rarity ${item.rarity.toLowerCase()}`}>{item.rarity}</span>
                    {item.isAnomalist && <span className="anomalist-tag">{t('common.anomalist')}</span>}
                    {item.isEvent && <span className="event-tag">{t('common.event')}</span>}
                  </div>
                </td>
                <td>{item.baseStats.hp.toLocaleString()}</td>
                <td>{item.baseStats.atk.toLocaleString()}</td>
                <td>{item.baseStats.def.toLocaleString()}</td>
                {hasSteamReleaseDate && <td>{formatSteamReleaseDate(item.expectedSteamReleaseDate)}</td>}
                {hasReleaseOrder && <td>{item.releaseOrder ?? '?'}</td>}
              </tr>
            ))}
            {sorted.length === 0 && <tr><td className="no-results" colSpan={6 + Number(hasSteamReleaseDate) + Number(hasReleaseOrder)}><span>{t('common.noResults')}</span></td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
