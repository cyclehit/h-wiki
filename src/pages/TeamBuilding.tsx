import { useMemo, useState } from 'react'
import { ChevronDown, Plus, Search, X } from 'lucide-react'
import { characters } from '../data/zone-nova'
import type { Character } from '../types'
import { useTranslation } from 'react-i18next'
import DataImage from '../components/DataImage'

const chars = characters as Character[]

export default function TeamBuilding() {
  const { t } = useTranslation()
  const [team, setTeam] = useState<(Character | null)[]>([null, null, null, null])
  const [selectedSlot, setSelectedSlot] = useState(0)
  const [combosOpen, setCombosOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [element, setElement] = useState('')
  const [faction, setFaction] = useState('')
  const [role, setRole] = useState('')

  const filtered = useMemo(() => chars.filter((char) =>
    [char.name, char.element, char.faction].some((value) => value.toLowerCase().includes(search.toLowerCase())) &&
    (!element || char.element === element) &&
    (!faction || char.faction === faction) &&
    (!role || char.role === role)), [search, element, faction, role])

  const activeComboCharacters = useMemo(() => {
    const selectedCharacters = team.filter((char): char is Character => char !== null)
    const elementCounts = new Map<string, number>()
    const factionCounts = new Map<string, number>()

    selectedCharacters.forEach((char) => {
      elementCounts.set(char.element, (elementCounts.get(char.element) ?? 0) + 1)
      factionCounts.set(char.faction, (factionCounts.get(char.faction) ?? 0) + 1)
    })

    return selectedCharacters
      .map((char) => ({
        character: char,
        elementTriggered: (elementCounts.get(char.element) ?? 0) >= 2,
        factionTriggered: (factionCounts.get(char.faction) ?? 0) >= 2,
      }))
      .filter(({ elementTriggered, factionTriggered }) => elementTriggered || factionTriggered)
  }, [team])

  const addCharacter = (char: Character) => {
    const existingSlot = team.findIndex((item) => item?.id === char.id)
    if (existingSlot === selectedSlot) return
    if (existingSlot !== -1 && team[selectedSlot] === null) {
      setSelectedSlot(existingSlot)
      return
    }

    const firstEmptySlot = team.findIndex((item) => item === null)
    const targetSlot = team[selectedSlot] !== null || firstEmptySlot === -1
      ? selectedSlot
      : firstEmptySlot
    const nextTeam = team.map((item, index) => {
      if (index === targetSlot) return char
      return item?.id === char.id ? null : item
    })
    const nextEmptySlot = nextTeam.findIndex((item) => item === null)

    setTeam(nextTeam)
    setSelectedSlot(nextEmptySlot === -1 ? targetSlot : nextEmptySlot)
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
                  <div className="slot-character-details">
                    <strong>{char.name}</strong>
                    <small>{char.element} · {char.faction}</small>
                  </div>
                </>
              ) : (
                <><Plus size={22} /><span>{t('team.empty')}</span></>
              )}
              {selectedSlot === index && <small className="slot-selected-label">{t('team.selectedSlot')} {index + 1}</small>}
            </button>
            {char && <button className="remove-character" onClick={() => {
              setTeam((old) => old.map((item, itemIndex) => itemIndex === index ? null : item))
              const firstEmptySlot = team.findIndex((item, itemIndex) => itemIndex === index || item === null)
              setSelectedSlot(firstEmptySlot)
            }} aria-label={`${t('common.remove')} ${char.name}`}><X size={14} /></button>}
          </div>
        ))}
      </section>
      <section className="active-combos">
        <button
          type="button"
          className="active-combos-toggle"
          aria-expanded={combosOpen}
          onClick={() => setCombosOpen((open) => !open)}
        >
          <span>{t('team.activeCombos')}</span>
          <small>{t(combosOpen ? 'team.clickToHide' : 'team.clickToShow')}</small>
          <ChevronDown className={combosOpen ? 'expanded' : ''} size={18} aria-hidden="true" />
        </button>
        {combosOpen && (activeComboCharacters.length === 0 ? (
          <p className="no-active-combos">{t('team.noActiveCombos')}</p>
        ) : (
          <div className="active-combo-list">
            {activeComboCharacters.map(({ character: char, elementTriggered, factionTriggered }) => (
              <article className="active-combo-card" key={char.id}>
                <div className="active-combo-heading">
                  <DataImage image={char.image} type="character" variant="s" alt="" />
                  <div>
                    <strong>{char.name}</strong>
                    <small>
                      <span className={elementTriggered ? 'combo-trigger-active' : ''}>{char.element}</span>
                      {' · '}
                      <span className={factionTriggered ? 'combo-trigger-active' : ''}>{char.faction}</span>
                    </small>
                  </div>
                </div>
                <p>{char.talents.combo?.levels['1'] ?? t('team.comboUnavailable')}</p>
              </article>
            ))}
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
            const selected = team.some((item) => item?.id === char.id)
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
