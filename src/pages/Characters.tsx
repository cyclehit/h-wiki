import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MoveHorizontal, Search, SlidersHorizontal, Users } from 'lucide-react'
import SortableHeader from '../components/SortableHeader'
import type { Character, SortDirection } from '../types'
import { useTranslation } from 'react-i18next'
import { compareReleaseOrders } from '../utils/releaseOrder'
import { compareIds } from '../utils/sort'
import { formatSteamReleaseDate } from '../utils/steamReleaseDate'
import DataImage from '../components/DataImage'
import { useGame } from '../hooks/useGame'
import RoleIcon from '../components/RoleIcon'

type CharacterSortKey = 'name' | 'element' | 'rarity' | 'faction' | 'hp' | 'atk' | 'def' | 'critRate' | 'critDamage' | 'expectedSteamReleaseDate' | 'releaseOrder'

export default function Characters() {
  const { t } = useTranslation()
  const game = useGame()
  const chars = game.characters as Character[]
  const hasReleaseOrder = chars.some((item) => item.releaseOrder !== undefined)
  const hasSteamReleaseDate = game.hasSteamReleaseDate && chars.some((item) =>
    item.expectedSteamReleaseDate !== undefined,
  )
  const [search, setSearch] = useState('')
  const [element, setElement] = useState('')
  const [role, setRole] = useState('')
  const [faction, setFaction] = useState('')
  const [rarity, setRarity] = useState('')
  const [sortKey, setSortKey] = useState<CharacterSortKey>(hasReleaseOrder ? 'releaseOrder' : 'name')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  const filtered = useMemo(() => chars.filter((item) =>
    [item.name, item.element, item.faction].some((value) => value.toLowerCase().includes(search.toLowerCase())) &&
    (!element || item.element === element) &&
    (!role || item.role === role) &&
    (!faction || item.faction === faction) &&
    (!rarity || item.rarity === rarity)), [chars, search, element, role, faction, rarity])

  const sorted = useMemo(() => [...filtered].sort((left, right) => {
    if (sortKey === 'releaseOrder') {
      return compareReleaseOrders(left.releaseOrder, right.releaseOrder, sortDirection) || compareIds(left.id, right.id, sortDirection)
    }

    const values: Record<CharacterSortKey, string | number | null> = {
      name: left.name,
      element: left.element,
      rarity: left.rarity,
      faction: left.faction,
      hp: left.baseStats.max.hp,
      atk: left.baseStats.max.atk,
      def: left.baseStats.max.def,
      critRate: left.baseStats.max.critRate,
      critDamage: left.baseStats.max.critDamage,
      expectedSteamReleaseDate: left.expectedSteamReleaseDate ?? null,
      releaseOrder: left.releaseOrder ?? 0,
    }
    const otherValues: Record<CharacterSortKey, string | number | null> = {
      name: right.name,
      element: right.element,
      rarity: right.rarity,
      faction: right.faction,
      hp: right.baseStats.max.hp,
      atk: right.baseStats.max.atk,
      def: right.baseStats.max.def,
      critRate: right.baseStats.max.critRate,
      critDamage: right.baseStats.max.critDamage,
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

  const handleSort = (key: CharacterSortKey) => {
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
          <h1>{t('game.characters')}</h1>
          <p className="page-intro">{t('database.charactersDescription')}</p>
        </div>
        <span className="tier-page-emblem" aria-hidden="true"><Users size={30} /></span>
      </header>
      <section className="database-filters" aria-label={t('common.filters')}>
        <div className="database-filter-heading">
          <span><SlidersHorizontal size={16} aria-hidden="true" />{t('common.filters')}</span>
          <span className="database-count" aria-live="polite">{t('database.results', { count: sorted.length })}</span>
        </div>
        <div className="toolbar">
          <label className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('common.search')} aria-label={t('common.search')} /></label>
          <select value={element} onChange={(event) => setElement(event.target.value)} aria-label={t('common.element')}>
            <option value="">{t('common.allElements')}</option>
            {[...new Set(chars.map((item) => item.element))].map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={role} onChange={(event) => setRole(event.target.value)} aria-label={t('common.role')}>
            <option value="">{t('common.allRoles')}</option>
            {[...new Set(chars.map((item) => item.role))].map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={faction} onChange={(event) => setFaction(event.target.value)} aria-label={t('common.faction')}>
            <option value="">{t('common.allFactions')}</option>
            {[...new Set(chars.map((item) => item.faction))].map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={rarity} onChange={(event) => setRarity(event.target.value)} aria-label={t('common.rarity')}>
            <option value="">{t('common.allRarities')}</option>
            {[...new Set(chars.map((item) => item.rarity))].map((item) => <option key={item}>{item}</option>)}
          </select>
          {(search || element || role || faction || rarity) && <button className="clear-button" onClick={() => { setSearch(''); setElement(''); setRole(''); setFaction(''); setRarity('') }}>{t('common.clear')}</button>}
        </div>
      </section>
      <p className="database-scroll-hint"><MoveHorizontal size={15} aria-hidden="true" />{t('database.scrollHint')}</p>
      <div className="data-table-wrap" role="region" aria-label={t('game.characters')} tabIndex={0}>
        <table className="data-table character-table">
          <thead><tr>
            <SortableHeader label={t('game.characters')} sortKey="name" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.element')} sortKey="element" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.rarity')} sortKey="rarity" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.faction')} sortKey="faction" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.hp')} sortKey="hp" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.atk')} sortKey="atk" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.def')} sortKey="def" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.critRate')} sortKey="critRate" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            <SortableHeader label={t('common.critDamage')} sortKey="critDamage" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
            {hasSteamReleaseDate && <SortableHeader label={t('common.expectedSteamReleaseDate')} sortKey="expectedSteamReleaseDate" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />}
            {hasReleaseOrder && <SortableHeader label={t('common.releaseOrder')} sortKey="releaseOrder" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />}
          </tr></thead>
          <tbody>
            {sorted.map((char) => (
              <tr key={char.id}>
                <td><Link className="table-character" to={`/${game.id}/characters/${char.id}`}><DataImage image={char.image} type="character" variant="s" alt="" /><span>{char.name}<small className="database-role"><RoleIcon role={char.role} />{char.role}</small></span></Link></td>
                <td>{char.element}</td>
                <td>
                  <div className="table-tags">
                    <span className={`rarity ${char.rarity.toLowerCase()}`}>{char.rarity}</span>
                    {char.isAnomalist && <span className="anomalist-tag">{t('common.anomalist')}</span>}
                    {char.isEvent && <span className="event-tag">{t('common.event')}</span>}
                  </div>
                </td>
                <td>{char.faction}</td>
                <td>{char.baseStats.max.hp.toLocaleString()}</td>
                <td>{char.baseStats.max.atk.toLocaleString()}</td>
                <td>{char.baseStats.max.def.toLocaleString()}</td>
                <td>{char.baseStats.max.critRate}%</td>
                <td>{char.baseStats.max.critDamage}%</td>
                {hasSteamReleaseDate && <td>{formatSteamReleaseDate(char.expectedSteamReleaseDate)}</td>}
                {hasReleaseOrder && <td>{char.releaseOrder ?? '?'}</td>}
              </tr>
            ))}
            {sorted.length === 0 && <tr><td className="no-results" colSpan={9 + Number(hasSteamReleaseDate) + Number(hasReleaseOrder)}><span>{t('common.noResults')}</span></td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
