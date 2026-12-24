import { useMemo, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { ArrowDown, ArrowUp, BookOpen, ChevronDown, Download, HardDrive, Layers3, Search, Trophy, Trash2, Upload, Users, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Character, Remembrance, Role, TierList } from '../types'
import DataImage from '../components/DataImage'
import { useGame } from '../hooks/useGame'
import RoleIcon from '../components/RoleIcon'

const ranks = ['UR', 'S', 'A', 'B', 'C'] as const
const categories = ['pvp', 'pve', 'remembrances'] as const

type Rank = typeof ranks[number]
type Category = typeof categories[number]
type DropReference = { id: string; position: 'before' | 'after' }
type PersonalTierList = Record<Rank, string[]>
type MakerTab = 'character' | 'remembrances' | 'full'
type SavedLists = {
  character: PersonalTierList
  remembrances: PersonalTierList
  full: TierList
}

const emptyPersonalList = (): PersonalTierList => ({
  UR: [],
  S: [],
  A: [],
  B: [],
  C: [],
})

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isRole(value: unknown, roles: Role[]): value is Role {
  return typeof value === 'string' && roles.some((role) => role === value)
}

function isPersonalTierList(value: unknown): value is PersonalTierList {
  return isRecord(value) && ranks.every((rank) =>
    Array.isArray(value[rank]) && value[rank].every((id) => typeof id === 'string'))
}

function isFullTierList(value: unknown, roles: Role[]): value is TierList {
  if (!isRecord(value)) return false

  return categories.every((category) => {
    const entries = value[category]
    if (!Array.isArray(entries) || entries.length !== roles.length) return false

    const validEntries = entries.every((entry) => {
      if (!isRecord(entry) || !isRole(entry.role, roles)) {
        return false
      }

      const entryRanks = entry.ranks
      return isRecord(entryRanks) && ranks.every((rank) =>
        Array.isArray(entryRanks[rank]) && entryRanks[rank].every((id) => typeof id === 'string'))
    })

    return validEntries && roles.every((role) => entries.some((entry) =>
      isRecord(entry) && entry.role === role))
  })
}

function cloneFullTierList(source: TierList): TierList {
  return {
    pvp: source.pvp.map(({ role, ranks: roleRanks }) => ({
      role,
      ranks: {
        UR: [...roleRanks.UR],
        S: [...roleRanks.S],
        A: [...roleRanks.A],
        B: [...roleRanks.B],
        C: [...roleRanks.C],
      },
    })),
    pve: source.pve.map(({ role, ranks: roleRanks }) => ({
      role,
      ranks: {
        UR: [...roleRanks.UR],
        S: [...roleRanks.S],
        A: [...roleRanks.A],
        B: [...roleRanks.B],
        C: [...roleRanks.C],
      },
    })),
    remembrances: source.remembrances.map(({ role, ranks: roleRanks }) => ({
      role,
      ranks: {
        UR: [...roleRanks.UR],
        S: [...roleRanks.S],
        A: [...roleRanks.A],
        B: [...roleRanks.B],
        C: [...roleRanks.C],
      },
    })),
  }
}

function createDefaultLists(tierList: TierList, roles: Role[]): SavedLists {
  const full = isFullTierList(tierList, roles) ? cloneFullTierList(tierList) : {
    pvp: roles.map((role) => ({ role, ranks: emptyPersonalList() })),
    pve: roles.map((role) => ({ role, ranks: emptyPersonalList() })),
    remembrances: roles.map((role) => ({ role, ranks: emptyPersonalList() })),
  }

  return {
    character: emptyPersonalList(),
    remembrances: emptyPersonalList(),
    full,
  }
}

function loadSavedLists(storageKey: string, tierList: TierList, roles: Role[]): { lists: SavedLists; notice: string } {
  const defaults = createDefaultLists(tierList, roles)

  try {
    const stored = localStorage.getItem(storageKey)
    if (!stored) return { lists: defaults, notice: '' }

    const parsed: unknown = JSON.parse(stored)
    if (
      !isRecord(parsed) ||
      !isPersonalTierList(parsed.character) ||
      !isPersonalTierList(parsed.remembrances) ||
      !isFullTierList(parsed.full, roles)
    ) {
      return { lists: defaults, notice: 'Saved tier lists could not be read. Starting with fresh lists.' }
    }

    return {
      lists: {
        character: parsed.character,
        remembrances: parsed.remembrances,
        full: parsed.full,
      },
      notice: '',
    }
  } catch {
    return { lists: defaults, notice: 'Saved tier lists could not be read. Starting with fresh lists.' }
  }
}

function placeInPersonalList(
  list: PersonalTierList,
  id: string,
  rank: Rank,
  reference?: DropReference,
): PersonalTierList {
  if (reference?.id === id) return list

  const updated = removeFromPersonalList(list, id)
  const destination = [...updated[rank]]
  const referenceIndex = reference ? destination.indexOf(reference.id) : -1
  const insertionIndex = referenceIndex < 0
    ? destination.length
    : referenceIndex + (reference?.position === 'after' ? 1 : 0)
  destination.splice(insertionIndex, 0, id)

  return { ...updated, [rank]: destination }
}

function removeFromPersonalList(list: PersonalTierList, id: string): PersonalTierList {
  return Object.fromEntries(ranks.map((rank) => [
    rank,
    list[rank].filter((current) => current !== id),
  ])) as PersonalTierList
}

function placeInFullList(
  list: TierList,
  category: Category,
  role: Role,
  id: string,
  rank: Rank,
  reference?: DropReference,
): TierList {
  if (reference?.id === id) return list

  const entries = list[category].map((entry) => ({
    role: entry.role,
    ranks: removeFromPersonalList(entry.ranks, id),
  }))
  if (!entries.some((entry) => entry.role === role)) return list

  return {
    ...list,
    [category]: entries.map((entry) => entry.role === role
      ? { ...entry, ranks: placeInPersonalList(entry.ranks, id, rank, reference) }
      : entry),
  }
}

function removeFromFullList(list: TierList, category: Category, id: string): TierList {
  return {
    ...list,
    [category]: list[category].map((entry) => ({
      role: entry.role,
      ranks: removeFromPersonalList(entry.ranks, id),
    })),
  }
}

function clearFullTierList(list: TierList): TierList {
  return {
    pvp: list.pvp.map(({ role }) => ({ role, ranks: emptyPersonalList() })),
    pve: list.pve.map(({ role }) => ({ role, ranks: emptyPersonalList() })),
    remembrances: list.remembrances.map(({ role }) => ({ role, ranks: emptyPersonalList() })),
  }
}

export default function TierListMaker() {
  const { t } = useTranslation()
  const game = useGame()
  const chars = game.characters as Character[]
  const remems = game.remembrances as Remembrance[]
  const roles = [...new Set([...chars, ...remems].map((item) => item.role))]
  const storageKey = `h-wiki-tier-list-maker-${game.id}-v1`
  const [initialState] = useState(() => loadSavedLists(storageKey, game.tierList, roles))
  const [lists, setLists] = useState(initialState.lists)
  const listsRef = useRef(lists)
  const [tab, setTab] = useState<MakerTab>('character')
  const [fullCategory, setFullCategory] = useState<Category>('pvp')
  const [selectedRank, setSelectedRank] = useState<Rank>('S')
  const [collapsedRoles, setCollapsedRoles] = useState<string[]>([])
  const [dropMarker, setDropMarker] = useState<{
    id: string
    rank: Rank
    role?: Role
    position: 'before' | 'after'
  } | null>(null)
  const [dropTarget, setDropTarget] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [elementFilter, setElementFilter] = useState('')
  const [factionFilter, setFactionFilter] = useState('')
  const [rarityFilter, setRarityFilter] = useState('')
  const [feedback, setFeedback] = useState(initialState.notice)
  const importInput = useRef<HTMLInputElement>(null)

  const commitLists = (next: SavedLists) => {
    listsRef.current = next
    setLists(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setFeedback('Could not save your lists in this browser. Check available storage.')
    }
  }

  const fullMode = tab === 'full'
  const remembranceMode = tab === 'remembrances' || (fullMode && fullCategory === 'remembrances')
  const category: Category = fullMode ? fullCategory : 'remembrances'
  const catalog = remembranceMode ? remems : chars
  const itemById = useMemo(() => new Map(catalog.map((item) => [item.id, item])), [catalog])
  const filteredRoster = useMemo(() => {
    const query = search.trim().toLowerCase()
    return catalog.filter((item) => {
      const isCharacter = 'element' in item
      const metadata = isCharacter ? `${item.element} ${item.faction}` : ''
      const matchesSearch = `${item.name} ${item.role} ${item.rarity} ${metadata}`.toLowerCase().includes(query)
      return matchesSearch &&
        (!roleFilter || item.role === roleFilter) &&
        (!rarityFilter || item.rarity === rarityFilter) &&
        (!elementFilter || !isCharacter || item.element === elementFilter) &&
        (!factionFilter || !isCharacter || item.faction === factionFilter)
    })
  }, [catalog, elementFilter, factionFilter, rarityFilter, roleFilter, search])

  const isPlaced = (id: string) => {
    if (!fullMode) {
      const personal = remembranceMode ? lists.remembrances : lists.character
      return ranks.some((rank) => personal[rank].includes(id))
    }
    return lists.full[category].some((entry) =>
      ranks.some((rank) => entry.ranks[rank].includes(id)))
  }

  const moveItem = (id: string, rank: Rank, role?: Role, reference?: DropReference) => {
    const item = itemById.get(id)
    if (!item) return

    if (!fullMode) {
      const key = remembranceMode ? 'remembrances' : 'character'
      const current = listsRef.current
      commitLists({
        ...current,
        [key]: placeInPersonalList(current[key], id, rank, reference),
      })
      return
    }

    const current = listsRef.current
    commitLists({
      ...current,
      full: placeInFullList(current.full, category, role ?? item.role, id, rank, reference),
    })
  }

  const addItem = (item: Character | Remembrance) => moveItem(item.id, selectedRank, item.role)

  const moveRole = (role: Role, direction: -1 | 1) => {
    const current = listsRef.current
    const currentRoles = current.full[category]
    const from = currentRoles.findIndex((entry) => entry.role === role)
    const to = from + direction
    if (from < 0 || to < 0 || to >= currentRoles.length) return

    const reordered = [...currentRoles]
    ;[reordered[from], reordered[to]] = [reordered[to], reordered[from]]
    commitLists({
      ...current,
      full: { ...current.full, [category]: reordered },
    })
  }

  const handleDragStart = (event: DragEvent<HTMLElement>, id: string) => {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', id)
  }

  const handleRowDragOver = (event: DragEvent<HTMLDivElement>, rank: Rank, role?: Role) => {
    event.preventDefault()
    setDropMarker(null)
    setDropTarget(`${fullMode ? category : 'single'}:${role ?? ''}:${rank}`)
  }

  const handleRowDrop = (event: DragEvent<HTMLDivElement>, rank: Rank, role?: Role) => {
    event.preventDefault()
    event.stopPropagation()
    const id = event.dataTransfer.getData('text/plain')
    if (id) moveItem(id, rank, role)
    setDropMarker(null)
    setDropTarget(null)
  }

  const removeItem = (id: string) => {
    if (!fullMode) {
      const key = remembranceMode ? 'remembrances' : 'character'
      const current = listsRef.current
      commitLists({
        ...current,
        [key]: removeFromPersonalList(current[key], id),
      })
      return
    }
    const current = listsRef.current
    commitLists({
      ...current,
      full: removeFromFullList(current.full, category, id),
    })
  }

  const exportFullList = () => {
    const blob = new Blob([`${JSON.stringify(lists.full, null, 2)}\n`], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'tier-list.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
    setFeedback(t('tierMaker.exportDone'))
  }

  const importFullList = async (file?: File) => {
    if (!file) return

    try {
      const parsed: unknown = JSON.parse(await file.text())
      if (!isFullTierList(parsed, roles)) {
        setFeedback(t('tierMaker.invalidFile'))
        return
      }
      commitLists({ ...listsRef.current, full: parsed })
      setFeedback(t('tierMaker.importDone'))
    } catch {
      setFeedback(t('tierMaker.invalidFile'))
    }
  }

  const clearCurrentList = () => {
    const listName = t(`tierMaker.${tab}`)
    if (!window.confirm(t('tierMaker.clearConfirm', { list: listName }))) return

    const current = listsRef.current
    setFeedback('')
    if (tab === 'character') {
      commitLists({ ...current, character: emptyPersonalList() })
    } else if (tab === 'remembrances') {
      commitLists({ ...current, remembrances: emptyPersonalList() })
    } else {
      commitLists({ ...current, full: clearFullTierList(current.full) })
    }
  }

  const renderEntry = (id: string, rank: Rank, role?: Role) => {
    const item = itemById.get(id)
    const dropPosition = dropMarker?.id === id &&
      dropMarker.rank === rank &&
      dropMarker.role === role
      ? dropMarker.position
      : ''
    return (
      <article
        className={`maker-tier-entry ${dropPosition ? `drop-${dropPosition}` : ''}`}
        title={item?.name ?? id}
        key={id}
        draggable
        onDragStart={(event) => handleDragStart(event, id)}
        onDragEnd={() => {
          setDropMarker(null)
          setDropTarget(null)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          event.stopPropagation()
          const bounds = event.currentTarget.getBoundingClientRect()
          setDropTarget(null)
          setDropMarker({
            id,
            rank,
            role,
            position: event.clientX < bounds.left + bounds.width / 2 ? 'before' : 'after',
          })
        }}
        onDrop={(event) => {
          event.preventDefault()
          event.stopPropagation()
          const draggedId = event.dataTransfer.getData('text/plain')
          if (draggedId) {
            const bounds = event.currentTarget.getBoundingClientRect()
            const position = event.clientX < bounds.left + bounds.width / 2 ? 'before' : 'after'
            moveItem(draggedId, rank, role, { id, position })
          }
          setDropMarker(null)
          setDropTarget(null)
        }}
      >
        {item ? (
          <DataImage
            image={item.image}
            type={remembranceMode ? 'remembrance' : 'character'}
            variant="s"
            alt={item.name}
            draggable={false}
          />
        ) : <span className="maker-missing-entry">{id}</span>}
        <span className="maker-entry-name">{item?.name ?? id}</span>
        <button
          type="button"
          className="maker-remove-entry"
          aria-label={`${t('common.remove')} ${item?.name ?? id}`}
          onClick={() => removeItem(id)}
        >
          <X size={13} />
        </button>
      </article>
    )
  }

  const renderRankRow = (rank: Rank, ids: string[], role?: Role) => (
    <div className={`tier-row maker-tier-row${ids.length === 0 ? ' is-empty' : ''}`} key={rank}>
      <button
        type="button"
        className={`tier-rank maker-tier-rank rank-${rank.toLowerCase()} ${selectedRank === rank ? 'selected' : ''}`}
        aria-label={t('tierMaker.selectRank', { rank })}
        aria-pressed={selectedRank === rank}
        onClick={() => setSelectedRank(rank)}
      >
        <span>{rank}</span>
      </button>
      <div
        className={`tier-items maker-tier-items ${
          dropTarget === `${fullMode ? category : 'single'}:${role ?? ''}:${rank}` ? 'drop-target' : ''
        }`}
        onDragOver={(event) => handleRowDragOver(event, rank, role)}
        onDrop={(event) => handleRowDrop(event, rank, role)}
      >
        {ids.length > 0
          ? ids.map((id) => renderEntry(id, rank, role))
          : <span className="empty-tier">{t('tierMaker.emptyRank')}</span>}
      </div>
    </div>
  )

  const personalList = remembranceMode ? lists.remembrances : lists.character
  const listCount = fullMode
    ? lists.full[category].reduce((count, entry) =>
      count + ranks.reduce((total, rank) => total + entry.ranks[rank].length, 0), 0)
    : ranks.reduce((count, rank) => count + personalList[rank].length, 0)
  const formatCount = (count: number) =>
    `${count} ${t(count === 1 ? 'tierMaker.entry' : 'tierMaker.entries')}`
  const hasVisibleFilters = search || roleFilter || rarityFilter || (!remembranceMode && (elementFilter || factionFilter))

  const tabs = [
    { id: 'character', label: t('tierMaker.character'), icon: Users },
    { id: 'remembrances', label: t('tierMaker.remembrances'), icon: BookOpen },
    { id: 'full', label: t('tierMaker.full'), icon: Layers3 },
  ] as const

  return (
    <div className="page tier-maker-page">
      <header className="tier-page-heading">
        <div>
          <span className="eyebrow">{t(game.translationKey)}</span>
          <h1>{t('tierMaker.title')}</h1>
          <p className="page-intro">{t('tierMaker.subtitle')}</p>
        </div>
        <span className="tier-page-emblem" aria-hidden="true"><Trophy size={30} /></span>
      </header>

      <p className="maker-cache-note"><HardDrive size={15} />{t('tierMaker.cacheNote')}</p>
      <div className="tier-tabs tier-maker-tabs" role="tablist" aria-label={t('tierMaker.title')}>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? 'active' : ''}
            key={id}
            onClick={() => setTab(id)}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {fullMode && (
        <section className="maker-file-tools">
          <div>
            <strong>{t('tierMaker.fullList')}</strong>
            <small>{t('tierMaker.fileDescription')}</small>
          </div>
          <div className="maker-file-actions">
            <button type="button" className="maker-secondary-button" onClick={exportFullList}>
              <Download size={16} />{t('tierMaker.export')}
            </button>
            <button type="button" className="maker-secondary-button" onClick={() => importInput.current?.click()}>
              <Upload size={16} />{t('tierMaker.import')}
            </button>
            <input
              ref={importInput}
              className="maker-file-input"
              type="file"
              accept=".json,application/json"
              onChange={(event) => {
                void importFullList(event.target.files?.[0])
                event.target.value = ''
              }}
            />
          </div>
        </section>
      )}

      {fullMode && (
        <div className="maker-subtabs" aria-label={t('tierMaker.fullCategory')}>
          {categories.map((mode) => (
            <button
              key={mode}
              type="button"
              className={fullCategory === mode ? 'active' : ''}
              aria-pressed={fullCategory === mode}
              onClick={() => setFullCategory(mode)}
            >
              {t(`common.${mode}`)}
            </button>
          ))}
        </div>
      )}

      <section className="maker-rank-toolbar">
        <div>
          <strong>{t('tierMaker.chooseRank')}</strong>
          <small>{t('tierMaker.addHint')}</small>
        </div>
        <div className="maker-rank-picker" aria-label={t('tierMaker.chooseRank')}>
          {ranks.map((rank) => (
            <button
              type="button"
              key={rank}
              className={`maker-rank-option rank-${rank.toLowerCase()} ${selectedRank === rank ? 'selected' : ''}`}
              aria-pressed={selectedRank === rank}
              onClick={() => setSelectedRank(rank)}
            >
              {rank}
            </button>
          ))}
        </div>
      </section>

      {feedback && <p className="maker-feedback" role="status">{feedback}</p>}

      <section className="maker-board-section">
        <div className="maker-section-heading">
          <div>
            <span className="eyebrow">{t('tierMaker.yourList')}</span>
            <h2>{fullMode ? t('tierMaker.fullList') : t('tierMaker.singleList')}</h2>
          </div>
          <div className="maker-board-actions">
            <button type="button" className="maker-secondary-button maker-clear-button" onClick={clearCurrentList}>
              <Trash2 size={15} />{t('tierMaker.clearList')}
            </button>
            <span className="maker-count">{formatCount(listCount)}</span>
          </div>
        </div>
        <div className="tier-list maker-board">
          {fullMode ? lists.full[category].map((entry, index) => {
            const roleKey = `${category}:${entry.role}`
            const collapsed = collapsedRoles.includes(roleKey)
            const roleCount = ranks.reduce((count, rank) => count + entry.ranks[rank].length, 0)
            return (
              <section className="tier-role maker-tier-role" key={entry.role}>
                <div className="maker-role-heading">
                  <button
                    type="button"
                    className="maker-role-toggle"
                    aria-expanded={!collapsed}
                    onClick={() => setCollapsedRoles((current) =>
                      collapsed ? current.filter((key) => key !== roleKey) : [...current, roleKey])}
                  >
                    <RoleIcon className="maker-role-icon" role={entry.role} />
                    <span className="maker-role-title">
                      <strong>{entry.role}</strong>
                      <small>{formatCount(roleCount)}</small>
                    </span>
                    <small className="maker-role-expand-hint">
                      {t(collapsed ? 'team.clickToShow' : 'team.clickToHide')}
                    </small>
                    <ChevronDown className={!collapsed ? 'expanded' : ''} size={18} aria-hidden="true" />
                  </button>
                  <div className="maker-role-order">
                    <button
                      type="button"
                      aria-label={t('tierMaker.moveRoleUp', { role: entry.role })}
                      title={t('tierMaker.moveRoleUp', { role: entry.role })}
                      disabled={index === 0}
                      onClick={() => moveRole(entry.role, -1)}
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={t('tierMaker.moveRoleDown', { role: entry.role })}
                      title={t('tierMaker.moveRoleDown', { role: entry.role })}
                      disabled={index === lists.full[category].length - 1}
                      onClick={() => moveRole(entry.role, 1)}
                    >
                      <ArrowDown size={15} />
                    </button>
                  </div>
                </div>
                {!collapsed && ranks.map((rank) => renderRankRow(rank, entry.ranks[rank], entry.role))}
              </section>
            )
          }) : (
            <section className="tier-role maker-tier-role">
              <header className="maker-role-heading maker-role-heading-single">
                <h3>{remembranceMode ? t('tierMaker.remembrances') : t('tierMaker.character')}</h3>
                <span>{formatCount(listCount)}</span>
              </header>
              {ranks.map((rank) => renderRankRow(rank, personalList[rank]))}
            </section>
          )}
        </div>
      </section>

      <section className="roster maker-roster">
        <div className="maker-section-heading">
          <div>
            <span className="eyebrow">{t('tierMaker.addFromRoster')}</span>
            <h2>{remembranceMode ? t('tierMaker.remembrances') : t('tierMaker.character')}</h2>
          </div>
        </div>
        <div className="toolbar team-toolbar">
          <label className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('common.search')}
            />
          </label>
          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
            <option value="">{t('common.allRoles')}</option>
            {roles.map((role) => <option key={role} value={role}>{role}</option>)}
          </select>
          {!remembranceMode && (
            <>
              <select value={elementFilter} onChange={(event) => setElementFilter(event.target.value)}>
                <option value="">{t('common.allElements')}</option>
                {[...new Set(chars.map((item) => item.element))].map((element) => (
                  <option key={element} value={element}>{element}</option>
                ))}
              </select>
              <select value={factionFilter} onChange={(event) => setFactionFilter(event.target.value)}>
                <option value="">{t('common.allFactions')}</option>
                {[...new Set(chars.map((item) => item.faction))].map((faction) => (
                  <option key={faction} value={faction}>{faction}</option>
                ))}
              </select>
            </>
          )}
          <select value={rarityFilter} onChange={(event) => setRarityFilter(event.target.value)}>
            <option value="">{t('common.allRarities')}</option>
            {[...new Set(catalog.map((item) => item.rarity))].map((rarity) => (
              <option key={rarity} value={rarity}>{rarity}</option>
            ))}
          </select>
          {hasVisibleFilters && (
            <button
              className="clear-button"
              onClick={() => {
                setSearch('')
                setRoleFilter('')
                setElementFilter('')
                setFactionFilter('')
                setRarityFilter('')
              }}
            >
              {t('common.clear')}
            </button>
          )}
        </div>
        {filteredRoster.length === 0 ? (
          <p className="no-results">{t('common.noResults')}</p>
        ) : (
          <div className="team-roster-grid maker-roster-grid">
            {filteredRoster.map((item) => {
              const selected = isPlaced(item.id)
              return (
                <button
                  type="button"
                  className={`roster-card maker-roster-card ${selected ? 'selected' : ''}`}
                  key={item.id}
                  draggable
                  aria-pressed={selected}
                  onDragStart={(event) => handleDragStart(event, item.id)}
                  onDragEnd={() => {
                    setDropMarker(null)
                    setDropTarget(null)
                  }}
                  onClick={() => addItem(item)}
                >
                  <DataImage
                    image={item.image}
                    type={remembranceMode ? 'remembrance' : 'character'}
                    variant="s"
                    alt=""
                  />
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.role} · {item.rarity}</small>
                    {'element' in item && <small>{item.element} · {item.faction}</small>}
                  </div>
                  {selected && <span className="maker-selected-mark">✓</span>}
                </button>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
