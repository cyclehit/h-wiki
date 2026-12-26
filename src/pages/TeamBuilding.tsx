import { useMemo, useState } from 'react'
import { Check, ChevronDown, HardDrive, Plus, Search, Sparkles, Trash2, Users, X } from 'lucide-react'
import type { CharacterListItem } from '../types'
import { useTranslation } from 'react-i18next'
import DataImage from '../components/DataImage'
import { useGame } from '../hooks/useGame'
import RoleIcon from '../components/RoleIcon'

const emptyTeam = () => [null, null, null, null] as (CharacterListItem | null)[]

type Team = { id: number; slots: (CharacterListItem | null)[] }
type SavedTeam = { id: number; slots: (string | null)[] }
type TeamState = { teams: Team[]; activeTeamId: number }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function loadTeams(storageKey: string, characterById: Map<string, CharacterListItem>): { state: TeamState; notice: string } {
  const defaults = { teams: [{ id: 1, slots: emptyTeam() }], activeTeamId: 1 }

  try {
    const stored = localStorage.getItem(storageKey)
    if (!stored) return { state: defaults, notice: '' }

    const parsed: unknown = JSON.parse(stored)
    if (
      !isRecord(parsed) ||
      !Array.isArray(parsed.teams) ||
      typeof parsed.activeTeamId !== 'number' ||
      !Number.isInteger(parsed.activeTeamId)
    ) {
      return { state: defaults, notice: 'team.loadError' }
    }

    const ids = new Set<number>()
    const teams: Team[] = []
    for (const savedTeam of parsed.teams) {
      if (
        !isRecord(savedTeam) ||
        typeof savedTeam.id !== 'number' ||
        !Number.isInteger(savedTeam.id) ||
        savedTeam.id < 1 ||
        ids.has(savedTeam.id) ||
        !Array.isArray(savedTeam.slots) ||
        savedTeam.slots.length !== 4
      ) {
        return { state: defaults, notice: 'team.loadError' }
      }

      const teamId = savedTeam.id
      const slots: (CharacterListItem | null)[] = []
      const characterIds = new Set<string>()
      for (const id of savedTeam.slots) {
        if (id === null) {
          slots.push(null)
        } else if (typeof id === 'string' && characterById.has(id) && !characterIds.has(id)) {
          slots.push(characterById.get(id) ?? null)
          characterIds.add(id)
        } else {
          return { state: defaults, notice: 'team.loadError' }
        }
      }

      ids.add(teamId)
      teams.push({ id: teamId, slots })
    }

    if (!teams.length || !ids.has(parsed.activeTeamId)) {
      return { state: defaults, notice: 'team.loadError' }
    }

    return {
      state: { teams, activeTeamId: parsed.activeTeamId },
      notice: '',
    }
  } catch {
    return { state: defaults, notice: 'team.loadError' }
  }
}

export default function TeamBuilding() {
  const { t } = useTranslation()
  const game = useGame()
  const chars = game.characters
  const storageKey = `h-wiki-team-building-${game.id}-v1`
  const characterById = new Map(chars.map((char) => [char.id, char]))
  const [initialState] = useState(() => loadTeams(storageKey, characterById))
  const [teams, setTeams] = useState(initialState.state.teams)
  const [activeTeamId, setActiveTeamId] = useState(initialState.state.activeTeamId)
  const [selectedSlot, setSelectedSlot] = useState(0)
  const [combosOpen, setCombosOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [element, setElement] = useState('')
  const [faction, setFaction] = useState('')
  const [role, setRole] = useState('')
  const [storageNotice, setStorageNotice] = useState(initialState.notice)
  const activeTeam = teams.find(({ id }) => id === activeTeamId) ?? teams[0]
  const team = activeTeam.slots

  const saveTeams = (nextTeams: Team[], nextActiveTeamId: number) => {
    setTeams(nextTeams)
    setActiveTeamId(nextActiveTeamId)
    try {
      const savedTeams: SavedTeam[] = nextTeams.map(({ id, slots }) => ({
        id,
        slots: slots.map((char) => char?.id ?? null),
      }))
      localStorage.setItem(storageKey, JSON.stringify({
        teams: savedTeams,
        activeTeamId: nextActiveTeamId,
      }))
      setStorageNotice('')
    } catch {
      setStorageNotice('team.saveError')
    }
  }

  const filtered = useMemo(() => chars.filter((char) =>
    [char.name, char.element, char.faction].some((value) => value.toLowerCase().includes(search.toLowerCase())) &&
    (!element || char.element === element) &&
    (!faction || char.faction === faction) &&
    (!role || char.role === role)), [chars, search, element, faction, role])

  const activeComboCharacters = useMemo(() => {
    const selectedCharacters = team.filter((char): char is CharacterListItem => char !== null)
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

  const addCharacter = (char: CharacterListItem) => {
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

    saveTeams(teams.map((item) => item.id === activeTeamId ? { ...item, slots: nextTeam } : item), activeTeamId)
    setSelectedSlot(nextEmptySlot === -1 ? targetSlot : nextEmptySlot)
  }

  const addTeam = () => {
    const id = Math.max(...teams.map((item) => item.id), 0) + 1
    saveTeams([...teams, { id, slots: emptyTeam() }], id)
    setSelectedSlot(0)
  }

  const removeTeam = (id: number) => {
    if (teams.length <= 1) return

    const removedIndex = teams.findIndex((item) => item.id === id)
    const nextTeams = teams.filter((item) => item.id !== id)
    const nextActiveTeamId = activeTeamId === id
      ? nextTeams[Math.max(0, removedIndex - 1)].id
      : activeTeamId
    saveTeams(nextTeams, nextActiveTeamId)
    if (activeTeamId === id) setSelectedSlot(0)
  }

  const clearTeam = () => {
    saveTeams(teams.map((item) => item.id === activeTeamId ? { ...item, slots: emptyTeam() } : item), activeTeamId)
    setSelectedSlot(0)
  }

  const clearFilters = () => { setSearch(''); setElement(''); setFaction(''); setRole('') }

  return (
    <div className="page team-page">
      <header className="tier-page-heading">
        <div>
          <span className="eyebrow">{t(game.translationKey)}</span>
          <h1>{t('team.title')}</h1>
          <p className="page-intro">{t('team.subtitle')}</p>
        </div>
        <span className="tier-page-emblem" aria-hidden="true"><Users size={30} /></span>
      </header>
      <p className="maker-cache-note"><HardDrive size={15} />{t('team.cacheNote')}</p>
      {storageNotice && <p className="team-storage-notice" role="status">{t(storageNotice)}</p>}
      <section className="team-workspace" aria-label={t('team.savedTeams')}>
        <div className="team-manager">
          <div className="team-manager-heading">
            <span className="eyebrow">{t('team.savedTeams')}</span>
            <h2>{t('team.teamNumber', { number: activeTeamId })}</h2>
          </div>
          <button type="button" className="clear-button team-clear-button" onClick={clearTeam}>
            <Trash2 size={15} /> {t('team.clearTeam')}
          </button>
        </div>
        <div className="team-tabs" role="group" aria-label={t('team.savedTeams')}>
          {teams.map(({ id }) => (
            <div className="team-tab-group" key={id}>
              <button
                type="button"
                className={`team-tab ${activeTeamId === id ? 'active' : ''}`}
                aria-pressed={activeTeamId === id}
                onClick={() => {
                  saveTeams(teams, id)
                  setSelectedSlot(0)
                }}
              >
                {t('team.teamNumber', { number: id })}
              </button>
              {teams.length > 1 && (
                <button
                  type="button"
                  className="team-tab-remove"
                  aria-label={t('team.removeTeam', { number: id })}
                  onClick={() => removeTeam(id)}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
          <button type="button" className="team-add-button" onClick={addTeam}>
            <Plus size={16} /> {t('team.addTeam')}
          </button>
        </div>
        <section className="team-slots" aria-label={t('team.slots')}>
          {team.map((char, index) => (
            <div
              className={`team-slot ${char ? 'filled' : ''} ${selectedSlot === index ? 'selected' : ''}`}
              key={index}
            >
              <span className="slot-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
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
                      <small className="slot-role">
                        <RoleIcon role={char.role} />
                        {char.role}
                      </small>
                      <small>{char.element} · {char.faction}</small>
                    </div>
                  </>
                ) : (
                  <><Plus size={22} /><span>{t('team.empty')}</span></>
                )}
                {selectedSlot === index && <small className="slot-selected-label">{t('team.selectedSlot')} {index + 1}</small>}
              </button>
              {char && <button className="remove-character" onClick={() => {
                const nextTeam = team.map((item, itemIndex) => itemIndex === index ? null : item)
                saveTeams(teams.map((item) => item.id === activeTeamId ? { ...item, slots: nextTeam } : item), activeTeamId)
                const firstEmptySlot = team.findIndex((item, itemIndex) => itemIndex === index || item === null)
                setSelectedSlot(firstEmptySlot)
              }} aria-label={`${t('common.remove')} ${char.name}`}><X size={14} /></button>}
            </div>
          ))}
        </section>
      </section>
      {game.hasComboPassives && <section className="active-combos">
        <button
          type="button"
          className="active-combos-toggle"
          aria-expanded={combosOpen}
          onClick={() => setCombosOpen((open) => !open)}
        >
          <span className="active-combos-title"><Sparkles size={18} aria-hidden="true" />{t('team.activeCombos')}</span>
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
                <p>{char.talents?.combo?.levels['1'] ?? t('team.comboUnavailable')}</p>
              </article>
            ))}
          </div>
        ))}
      </section>}
      <section className="roster">
        <h2>{t('team.roster')}</h2>
        <div className="toolbar team-toolbar">
          <label className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('common.search')} /></label>
          <select value={element} onChange={(event) => setElement(event.target.value)}><option value="">{t('common.allElements')}</option>{[...new Set(chars.map((item) => item.element))].map((item) => <option key={item}>{item}</option>)}</select>
          <select value={faction} onChange={(event) => setFaction(event.target.value)}><option value="">{t('common.allFactions')}</option>{[...new Set(chars.map((item) => item.faction))].map((item) => <option key={item}>{item}</option>)}</select>
          <select value={role} onChange={(event) => setRole(event.target.value)}><option value="">{t('common.allRoles')}</option>{[...new Set(chars.map((item) => item.role))].map((item) => <option key={item}>{item}</option>)}</select>
          {(search || element || faction || role) && <button className="clear-button" onClick={clearFilters}>{t('common.clear')}</button>}
        </div>
        <div className="team-roster-grid">
          {filtered.map((char) => {
            const selected = team.some((item) => item?.id === char.id)
            return (
              <button className={`roster-card ${selected ? 'selected' : ''}`} key={char.id} onClick={() => addCharacter(char)}>
                <DataImage image={char.image} type="character" variant="s" alt={char.name} />
                <div>
                  <strong>{char.name}</strong>
                  <small className="team-roster-role">
                    <RoleIcon role={char.role} />
                    {char.role} · {char.element}
                  </small>
                  <small>{char.faction}</small>
                </div>
                {selected && <span className="team-roster-selected" title={t('team.alreadyAssigned')}><Check size={12} aria-hidden="true" /></span>}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
