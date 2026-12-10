import {
  BUILDINGS,
  FINAL_DAY,
  GRID_SIZE,
  HOMELESS_EXTRA_RESOURCE_PER_PERSON,
  HOMELESS_PENALTY_GROUP_SIZE,
  HOMELESS_STAT_PENALTY_PER_GROUP,
  MAX_LOG_ENTRIES,
  MORAL_CRISIS_DAYS,
  MORAL_CRISES,
  WAVE_DAYS,
} from '../constants/gameData'
import type {
  BuildingDefinition,
  BuildingId,
  CityCell,
  CityStats,
  GameState,
  PendingEvent,
  RefugeeDecision,
} from '../types/game'

const clampPercent = (value: number) => Math.max(0, Math.min(100, value))
const clampStats = (state: GameState) => {
  state.humanity = clampPercent(state.humanity)
  state.naturalists = clampPercent(state.naturalists)
  state.innovators = clampPercent(state.innovators)
  state.aiSignal = clampPercent(state.aiSignal)
}

const addLog = (state: GameState, message: string) => {
  state.logs = [`Dzień ${state.day}: ${message}`, ...state.logs].slice(0, MAX_LOG_ENTRIES)
}

const roll = (seed: number): [number, number] => {
  let nextSeed = seed | 0
  nextSeed ^= nextSeed << 13
  nextSeed ^= nextSeed >>> 17
  nextSeed ^= nextSeed << 5
  nextSeed >>>= 0
  return [nextSeed / 0x1_0000_0000, nextSeed || 1]
}

const pickIndex = (seed: number, length: number): [number, number] => {
  const [value, nextSeed] = roll(seed)
  return [Math.floor(value * length), nextSeed]
}

const copyState = (state: GameState): GameState => ({
  ...state,
  grid: state.grid.map((cell) => ({ ...cell })),
  pendingEvents: state.pendingEvents.map((event) => ({ ...event })),
  logs: [...state.logs],
})

export const createInitialGameState = (): GameState => {
  const grid: CityCell[] = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => ({
    x: index % GRID_SIZE,
    y: Math.floor(index / GRID_SIZE),
    buildingId: null,
    infected: false,
    purchaseCost: 0,
  }))
  grid[3 * GRID_SIZE + 3].buildingId = 'townHall'
  const starterHouseCoordinates = [
    [3, 2],
    [4, 3],
    [3, 4],
    [2, 3],
  ]
  starterHouseCoordinates.forEach(([x, y]) => {
    const cell = grid[y * GRID_SIZE + x]
    cell.buildingId = 'residentialHouse'
  })

  return {
    day: 1,
    grid,
    population: 20,
    resources: 60,
    humanity: 70,
    naturalists: 60,
    innovators: 60,
    aiSignal: 0,
    hiddenSaboteurs: 0,
    pendingEvents: [],
    logs: ['Dzień 1: Ostatni Bastion stoi. Przyszłość miasta jest w Twoich rękach.'],
    randomSeed: 0x51_0a_7e,
    status: null,
    endReason: null,
    housingInitialized: true,
  }
}

export const countBuildings = (state: GameState, buildingId?: BuildingId) =>
  state.grid.filter((cell) => cell.buildingId && (!buildingId || cell.buildingId === buildingId)).length

export const getPopulationCapacity = (state: GameState) =>
  state.grid.reduce(
    (capacity, cell) => capacity + (cell.buildingId ? BUILDINGS[cell.buildingId].populationCapacity : 0),
    0,
  )

export const getHomelessPopulation = (state: GameState) =>
  Math.max(0, state.population - getPopulationCapacity(state))

export const migrateHousing = (state: GameState): GameState => {
  if (state.housingInitialized) return state

  const next = copyState(state)
  const preferred = [
    next.grid[2 * GRID_SIZE + 3],
    next.grid[3 * GRID_SIZE + 4],
    next.grid[4 * GRID_SIZE + 3],
    next.grid[3 * GRID_SIZE + 2],
  ]
  const available = [
    ...preferred.filter((cell) => !cell.buildingId),
    ...next.grid.filter(
      (cell) => !cell.buildingId && !preferred.some((preferredCell) => preferredCell.x === cell.x && preferredCell.y === cell.y),
    ),
  ]
  const starterHomes = available.slice(0, 4)
  for (const cell of starterHomes) {
    const target = next.grid.find((item) => item.x === cell.x && item.y === cell.y)!
    target.buildingId = 'residentialHouse'
    target.purchaseCost = 0
  }
  next.housingInitialized = true
  addLog(next, `Dodano ${starterHomes.length} darmowe domy mieszkalne podczas aktualizacji zapisu.`)
  return next
}

export const hasAiBuilding = (state: GameState) =>
  state.grid.some((cell) => cell.buildingId && BUILDINGS[cell.buildingId].category === 'ai')

export const isAdjacent = (first: CityCell, second: CityCell) =>
  first !== second && Math.abs(first.x - second.x) <= 1 && Math.abs(first.y - second.y) <= 1

export const isRegulated = (state: GameState, cell: CityCell) =>
  state.grid.some(
    (other) => other.buildingId === 'ethicsCouncil' && isAdjacent(cell, other),
  )

export const isProtectedByFirewall = (state: GameState, cell: CityCell) =>
  state.grid.some((other) => other.buildingId === 'offlineZone' && isAdjacent(cell, other))

const buildingDefinition = (id: BuildingId): BuildingDefinition => BUILDINGS[id]

export const getTurnProduction = (state: GameState) => {
  const occupied = state.grid.filter(
    (cell): cell is CityCell & { buildingId: BuildingId } => cell.buildingId !== null,
  )
  const workerDemand = occupied.reduce(
    (total, cell) => total + buildingDefinition(cell.buildingId).workers,
    0,
  )
  const understaffed = workerDemand > state.population
  const homelessPopulation = getHomelessPopulation(state)
  const homelessnessPenalty = Math.ceil(homelessPopulation / HOMELESS_PENALTY_GROUP_SIZE) * HOMELESS_STAT_PENALTY_PER_GROUP
  let resources = -state.population - homelessPopulation * HOMELESS_EXTRA_RESOURCE_PER_PERSON
  let humanity = -homelessnessPenalty
  let naturalists = -homelessnessPenalty
  let innovators = -homelessnessPenalty
  let aiSignal = 0

  for (const cell of occupied) {
    const building = buildingDefinition(cell.buildingId)
    if (cell.infected) {
      resources -= 5
      continue
    }

    const workerPenalty = understaffed && (building.category === 'human' || building.category === 'regulatory')
      ? 0.5
      : 1
    const regulated = building.category === 'ai' && isRegulated(state, cell)
    resources += building.resources * workerPenalty
    humanity += regulated && building.humanity < 0 ? 0 : building.humanity * workerPenalty
    naturalists += regulated && building.naturalists < 0 ? 0 : building.naturalists * workerPenalty
    innovators += building.innovators * workerPenalty
    aiSignal += building.category === 'ai' && regulated
      ? building.aiSignal * 0.5
      : building.aiSignal
  }

  return { resources, humanity, naturalists, innovators, aiSignal, workerDemand, understaffed, homelessPopulation }
}

export const getNextTurnResourceBalance = (state: GameState) =>
  getTurnProduction(state).resources

const lose = (state: GameState, reason: string) => {
  state.status = 'lost'
  state.endReason = reason
  addLog(state, reason)
}

export const checkGameEnd = (state: GameState): GameState => {
  if (state.humanity <= 0) lose(state, 'Zimna Maszyna: Algorytm przejął kontrolę nad mieszkańcami, a Człowieczeństwo spadło do zera.')
  else if (state.resources <= 0 || state.population <= 0) lose(state, 'Upadek Cywilizacji: zabrakło zasobów lub mieszkańców.')
  else if (state.naturalists <= 0 || state.innovators <= 0) lose(state, 'Wojna Domowa: jedna z frakcji utraciła poparcie.')
  else {
    const buildings = countBuildings(state)
    const infected = state.grid.filter((cell) => cell.buildingId && cell.infected).length
    if (buildings > 0 && infected / buildings > 0.5) {
      lose(state, 'Przejęcie przez Dziką AI: ponad połowa miasta jest zainfekowana.')
    }
  }

  if (!state.status && state.day >= FINAL_DAY) {
    if (state.humanity < 50) lose(state, 'Zimna Maszyna: miasto przetrwało 30 dni, ale kosztem człowieczeństwa.')
    else {
      state.status = 'won'
      state.endReason = 'Ostatni Bastion przetrwał 30 dni, nie tracąc człowieczeństwa.'
      addLog(state, 'Zwycięstwo! Miasto przetrwało 30 dni i zachowało swoje wartości.')
    }
  }
  return state
}

export const buildAt = (state: GameState, index: number, buildingId: Exclude<BuildingId, 'townHall'>) => {
  if (state.status || state.pendingEvents.length > 0) return state
  const cell = state.grid[index]
  const building = BUILDINGS[buildingId]
  if (!cell || cell.buildingId || state.resources < building.cost) return state

  const next = copyState(state)
  next.resources -= building.cost
  next.grid[index].buildingId = buildingId
  next.grid[index].purchaseCost = building.cost
  addLog(next, `Wzniesiono: ${building.name}.`)
  return next
}

export const clearInfection = (state: GameState, index: number) => {
  const cell = state.grid[index]
  if (state.status || state.pendingEvents.length > 0 || !cell?.infected || state.resources < 15) return state
  const next = copyState(state)
  next.resources -= 15
  next.grid[index].infected = false
  addLog(next, `Oczyszczono budynek ${BUILDINGS[cell.buildingId!].name} za 15 zasobów.`)
  return next
}

export const demolishAt = (state: GameState, index: number) => {
  const cell = state.grid[index]
  if (state.status || state.pendingEvents.length > 0 || !cell?.buildingId || cell.buildingId === 'townHall') return state
  const next = copyState(state)
  const building = BUILDINGS[cell.buildingId]
  const refund = Math.floor((cell.purchaseCost ?? building.cost) * 0.5)
  next.resources += refund
  next.grid[index] = { ...cell, buildingId: null, infected: false, purchaseCost: 0 }
  const homeless = getHomelessPopulation(next)
  addLog(
    next,
    `Zburzono: ${building.name}. Odzyskano ${refund} zasobów.${building.category === 'residential' && homeless > 0 ? ` Bezdomnych mieszkańców: ${homeless}.` : ''}`,
  )
  return next
}

const infectRandomBuilding = (state: GameState) => {
  const candidates = state.grid.filter(
    (cell) =>
      cell.buildingId &&
      BUILDINGS[cell.buildingId].category === 'ai' &&
      !cell.infected &&
      !isProtectedByFirewall(state, cell),
  )
  if (candidates.length === 0) return false
  const [index, seed] = pickIndex(state.randomSeed, candidates.length)
  state.randomSeed = seed
  const target = candidates[index]
  const actual = state.grid.find((cell) => cell.x === target.x && cell.y === target.y)!
  actual.infected = true
  return true
}

const applyEffects = (state: GameState, effects: Partial<CityStats>) => {
  for (const key of ['resources', 'humanity', 'naturalists', 'innovators'] as const) {
    state[key] += effects[key] ?? 0
  }
  clampStats(state)
}

export const chooseRefugeeDecision = (
  state: GameState,
  event: Extract<PendingEvent, { kind: 'wave' }>,
  decision: RefugeeDecision,
) => {
  if (state.status || !state.pendingEvents.some((pending) => pending.id === event.id)) return state
  const next = copyState(state)
  next.pendingEvents = next.pendingEvents.filter((pending) => pending.id !== event.id)

  if (decision === 'accept') {
    next.population += event.count
    next.humanity = clampPercent(next.humanity + 6)
    next.naturalists = clampPercent(next.naturalists + 5)
    const [value, seed] = roll(next.randomSeed)
    next.randomSeed = seed
    if (value < 0.35) {
      next.hiddenSaboteurs += 1
      addLog(next, `Przyjęto ${event.count} osób. Wśród nich ukrył się sabotażysta.`)
    } else addLog(next, `Przyjęto ${event.count} osób. Miasto zyskało nowych mieszkańców.`)
  } else if (decision === 'scan') {
    const accepted = Math.ceil(event.count / 2)
    next.population += accepted
    next.humanity = clampPercent(next.humanity - 8)
    next.naturalists = clampPercent(next.naturalists - 7)
    next.innovators = clampPercent(next.innovators + 4)
    addLog(next, `Skan AI przyjął ${accepted} z ${event.count} osób i wykluczył ryzyko sabotażu.`)
  } else {
    next.humanity = clampPercent(next.humanity - 12)
    next.naturalists = clampPercent(next.naturalists - 10)
    addLog(next, 'Zamknięto bramy przed ocaleńcami.')
  }
  return checkGameEnd(next)
}

export const chooseMoralCrisis = (state: GameState, event: Extract<PendingEvent, { kind: 'crisis' }>, choiceIndex: 0 | 1) => {
  if (state.status || !state.pendingEvents.some((pending) => pending.id === event.id)) return state
  const crisis = MORAL_CRISES.find((item) => item.id === event.crisisId)
  if (!crisis) return state
  const next = copyState(state)
  next.pendingEvents = next.pendingEvents.filter((pending) => pending.id !== event.id)
  applyEffects(next, crisis.choices[choiceIndex].effects)
  addLog(next, `Kryzys „${crisis.title}”: ${crisis.choices[choiceIndex].label}.`)
  return checkGameEnd(next)
}

const addDayEvents = (state: GameState) => {
  const events: PendingEvent[] = []
  if (WAVE_DAYS.includes(state.day)) {
    const [countIndex, nextSeed] = pickIndex(state.randomSeed, 3)
    state.randomSeed = nextSeed
    events.push({ id: `wave-${state.day}`, kind: 'wave', count: countIndex + 4 })
  }
  if (MORAL_CRISIS_DAYS.includes(state.day)) {
    const crisis = MORAL_CRISES[MORAL_CRISIS_DAYS.indexOf(state.day)]
    events.push({ id: `crisis-${state.day}`, kind: 'crisis', crisisId: crisis.id })
  }
  state.pendingEvents.push(...events)
  if (events.some((event) => event.kind === 'wave')) addLog(state, 'U bram miasta pojawiła się fala ocaleńców.')
  if (events.some((event) => event.kind === 'crisis')) addLog(state, 'W mieście wybuchł kryzys moralny.')
}

export const advanceDay = (state: GameState) => {
  if (state.status || state.pendingEvents.length > 0) return state
  const next = copyState(state)
  const production = getTurnProduction(state)
  next.resources += production.resources
  next.humanity = clampPercent(next.humanity + production.humanity)
  next.naturalists = clampPercent(next.naturalists + production.naturalists)
  next.innovators = clampPercent(next.innovators + production.innovators)
  next.aiSignal = clampPercent(next.aiSignal + production.aiSignal)
  addLog(
    next,
    `Bilans dnia: ${production.resources >= 0 ? '+' : ''}${production.resources} zasobów${production.understaffed ? ' (produkcja ludzi -50%: za mało pracowników)' : ''}.`,
  )
  if (production.homelessPopulation > 0) {
    const penalty = Math.ceil(production.homelessPopulation / HOMELESS_PENALTY_GROUP_SIZE) * HOMELESS_STAT_PENALTY_PER_GROUP
    addLog(
      next,
      `${production.homelessPopulation} bezdomnych: +${production.homelessPopulation * HOMELESS_EXTRA_RESOURCE_PER_PERSON} zasobów kosztu utrzymania, −${penalty} p.p. Człowieczeństwa i poparcia każdej frakcji.`,
    )
  }

  if (next.hiddenSaboteurs > 0) {
    const hasAgora = countBuildings(next, 'humanRightsAgora') > 0
    const [chance, afterChance] = roll(next.randomSeed)
    next.randomSeed = afterChance
    if (hasAgora && chance < 0.4) {
      next.hiddenSaboteurs -= 1
      next.humanity = clampPercent(next.humanity + 3)
      addLog(next, 'Sabotażysta porzucił atak dzięki integracji w Agorze.')
    } else if (!hasAgora && chance < 0.3) {
      const [attackType, afterType] = roll(next.randomSeed)
      next.randomSeed = afterType
      if (attackType < 0.5) {
        next.resources -= 25
        addLog(next, 'Sabotażysta uszkodził zapasy. Utracono 25 zasobów.')
      } else if (infectRandomBuilding(next)) {
        addLog(next, 'Sabotażysta zainfekował budynek AI.')
      } else {
        next.resources -= 25
        addLog(next, 'Sabotażysta uderzył w zapasy. Utracono 25 zasobów.')
      }
      next.hiddenSaboteurs -= 1
    }
  }

  const [attackRoll, afterAttackRoll] = roll(next.randomSeed)
  next.randomSeed = afterAttackRoll
  if (attackRoll < next.aiSignal / 100) {
    if (infectRandomBuilding(next)) addLog(next, 'Dzika AI zainfekowała jeden z budynków AI.')
    else addLog(next, 'Dzika AI próbowała zaatakować, ale nie znalazła celu bez ochrony.')
  }

  const checked = checkGameEnd(next)
  if (checked.status) return checked

  if (next.day >= FINAL_DAY) return checkGameEnd(next)
  next.day += 1
  addDayEvents(next)
  return checkGameEnd(next)
}
