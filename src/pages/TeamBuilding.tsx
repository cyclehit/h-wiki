import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import { characters } from '../data/zone-nova'
import type { Character } from '../types'
import { useTranslation } from 'react-i18next'
import DataImage from '../components/DataImage'

const chars = characters as Character[]

export default function TeamBuilding() {
  const { t } = useTranslation()
  const [team, setTeam] = useState<(Character | null)[]>([null, null, null, null])
  const [selectedSlot, setSelectedSlot] = useState(0)
  const [search, setSearch] = useState('')
  const [element, setElement] = useState('')
  const [faction, setFaction] = useState('')
  const [role, setRole] = useState('')

  const filtered = useMemo(() => chars.filter((char) =>
    [char.name, char.element, char.faction].some((value) => value.toLowerCase().includes(search.toLowerCase())) &&
    (!element || char.element === element) &&
    (!faction || char.faction === faction) &&
    (!role || char.role === role)), [search, element, faction, role])

  const addCharacter = (char: Character) => {
    setTeam((old) => old.map((item, index) => {
      if (index === selectedSlot) return char
      return item?.id === char.id ? null : item
    }))
  }

  const clear = () => { setSearch(''); setElement(''); setFaction(''); setRole('') }

  return (
    <div className="page team-page">
      <span className="eyebrow">{t('common.zoneNova')}</span>
      <h1>{t('team.title')}</h1>
      <p className="page-intro">{t('team.subtitle')}</p>
      <section className="team-slots">
        {team.map((char, index) => (
          <div
            className={`team-slot ${char ? 'filled' : ''} ${selectedSlot === index ? 'selected' : ''}`}
            key={index}
          >
            <button
              type="button"
              className="slot-select"
              aria-pressed={selectedSlot === index}
              aria-label={`${t('team.selectSlot')} ${index + 1}`}
              onClick={() => setSelectedSlot(index)}
            >
              {char ? (
                <>
                  <DataImage image={char.image} type="character" alt="" />
                  <strong>{char.name}</strong>
                </>
              ) : (
                <><Plus size={22} /><span>{t('team.empty')}</span></>
              )}
              {selectedSlot === index && <small className="slot-selected-label">{t('team.selectedSlot')} {index + 1}</small>}
            </button>
            {char && <button className="remove-character" onClick={() => setTeam((old) => old.map((item, itemIndex) => itemIndex === index ? null : item))} aria-label={`${t('common.remove')} ${char.name}`}><X size={14} /></button>}
          </div>
        ))}
      </section>
      <section className="roster">
        <h2>{t('team.roster')}</h2>
        <div className="toolbar team-toolbar">
          <label className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('common.search')} /></label>
          <select value={element} onChange={(event) => setElement(event.target.value)}><option value="">{t('common.allElements')}</option>{[...new Set(chars.map((item) => item.element))].map((item) => <option key={item}>{item}</option>)}</select>
          <select value={faction} onChange={(event) => setFaction(event.target.value)}><option value="">{t('common.allFactions')}</option>{[...new Set(chars.map((item) => item.faction))].map((item) => <option key={item}>{item}</option>)}</select>
          <select value={role} onChange={(event) => setRole(event.target.value)}><option value="">{t('common.allRoles')}</option>{[...new Set(chars.map((item) => item.role))].map((item) => <option key={item}>{item}</option>)}</select>
          {(search || element || faction || role) && <button className="clear-button" onClick={clear}>{t('common.clear')}</button>}
        </div>
        <div className="team-roster-grid">
          {filtered.map((char) => {
            const selected = team[selectedSlot]?.id === char.id
            return (
              <button className={`roster-card ${selected ? 'selected' : ''}`} key={char.id} onClick={() => addCharacter(char)}>
                <DataImage image={char.image} type="character" variant="s" alt={char.name} />
                <div><strong>{char.name}</strong><small>{char.element} · {char.role}</small><small>{char.faction}</small></div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
