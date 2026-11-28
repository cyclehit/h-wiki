import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import SortableHeader from '../components/SortableHeader'
import { characters } from '../data/zone-nova'
import type { Character, SortDirection } from '../types'
import { useTranslation } from 'react-i18next'
import { compareReleaseOrders } from '../utils/releaseOrder'
import DataImage from '../components/DataImage'

const chars = characters as Character[]
type CharacterSortKey = 'name' | 'element' | 'rarity' | 'faction' | 'hp' | 'atk' | 'def' | 'critRate' | 'critDamage' | 'releaseOrder'

export default function Characters() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [element, setElement] = useState('')
  const [role, setRole] = useState('')
  const [faction, setFaction] = useState('')
  const [rarity, setRarity] = useState('')
  const [sortKey, setSortKey] = useState<CharacterSortKey>('releaseOrder')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  const filtered = useMemo(() => chars.filter((item) =>
    [item.name, item.element, item.faction].some((value) => value.toLowerCase().includes(search.toLowerCase())) &&
    (!element || item.element === element) &&
    (!role || item.role === role) &&
    (!faction || item.faction === faction) &&
    (!rarity || item.rarity === rarity)), [search, element, role, faction, rarity])

  const sorted = useMemo(() => [...filtered].sort((left, right) => {
    if (sortKey === 'releaseOrder') {
      return compareReleaseOrders(left.releaseOrder, right.releaseOrder, sortDirection)
    }

    const values: Record<CharacterSortKey, string | number> = {
      name: left.name,
      element: left.element,
      rarity: left.rarity,
      faction: left.faction,
      hp: left.baseStats.min.hp,
      atk: left.baseStats.min.atk,
      def: left.baseStats.min.def,
      critRate: left.baseStats.min.critRate,
      critDamage: left.baseStats.min.critDamage,
      releaseOrder: left.releaseOrder,
    }
    const otherValues: Record<CharacterSortKey, string | number> = {
      name: right.name,
      element: right.element,
      rarity: right.rarity,
      faction: right.faction,
      hp: right.baseStats.min.hp,
      atk: right.baseStats.min.atk,
      def: right.baseStats.min.def,
      critRate: right.baseStats.min.critRate,
      critDamage: right.baseStats.min.critDamage,
      releaseOrder: right.releaseOrder,
    }
    const leftValue = values[sortKey]
    const rightValue = otherValues[sortKey]
    const result = typeof leftValue === 'number' && typeof rightValue === 'number'
      ? leftValue - rightValue
      : String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true, sensitivity: 'base' })

    return sortDirection === 'asc' ? result : -result
  }), [filtered, sortKey, sortDirection])

  const handleSort = (key: CharacterSortKey) => {
    if (sortKey === key) {
      setSortDirection((current) => current === 'asc' ? 'desc' : 'asc')
      return
    }
    setSortKey(key)
    setSortDirection(key === 'releaseOrder' ? 'desc' : 'asc')
  }

  return (
    <div className="page">
      <span className="eyebrow">{t('common.zoneNova')}</span>
      <h1>{t('game.characters')}</h1>
      <div className="toolbar">
        <label className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('common.search')} /></label>
        <select value={element} onChange={(event) => setElement(event.target.value)}>
          <option value="">{t('common.allElements')}</option>
          {[...new Set(chars.map((item) => item.element))].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="">{t('common.allRoles')}</option>
          {[...new Set(chars.map((item) => item.role))].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={faction} onChange={(event) => setFaction(event.target.value)}>
          <option value="">{t('common.allFactions')}</option>
          {[...new Set(chars.map((item) => item.faction))].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={rarity} onChange={(event) => setRarity(event.target.value)}>
          <option value="">{t('common.allRarities')}</option>
          {[...new Set(chars.map((item) => item.rarity))].map((item) => <option key={item}>{item}</option>)}
        </select>
        {(search || element || role || faction || rarity) && <button className="clear-button" onClick={() => { setSearch(''); setElement(''); setRole(''); setFaction(''); setRarity('') }}>{t('common.clear')}</button>}
      </div>
      <div className="data-table-wrap">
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
            <SortableHeader label={t('common.releaseOrder')} sortKey="releaseOrder" activeKey={sortKey} direction={sortDirection} onSort={handleSort} />
          </tr></thead>
          <tbody>
            {sorted.map((char) => (
              <tr key={char.id}>
                <td><Link className="table-character" to={`/zone-nova/characters/${char.id}`}><DataImage image={char.image} type="character" variant="s" alt="" /><span>{char.name}<small>{char.role}</small></span></Link></td>
                <td>{char.element}</td>
                <td><span className={`rarity ${char.rarity.toLowerCase()}`}>{char.rarity}</span></td>
                <td>{char.faction}</td>
                <td>{char.baseStats.min.hp.toLocaleString()} - {char.baseStats.max.hp.toLocaleString()}</td>
                <td>{char.baseStats.min.atk.toLocaleString()} - {char.baseStats.max.atk.toLocaleString()}</td>
                <td>{char.baseStats.min.def.toLocaleString()} - {char.baseStats.max.def.toLocaleString()}</td>
                <td>{char.baseStats.min.critRate}% - {char.baseStats.max.critRate}%</td>
                <td>{char.baseStats.min.critDamage}% - {char.baseStats.max.critDamage}%</td>
                <td>{char.releaseOrder.toLowerCase() === 'event' ? t('common.event') : char.releaseOrder}</td>
              </tr>
            ))}
            {sorted.length === 0 && <tr><td className="no-results" colSpan={10}>{t('common.noResults')}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
