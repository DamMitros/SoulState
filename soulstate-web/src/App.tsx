import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ArrowDown } from 'lucide-react'
import BuildDock from './components/BuildDock'
import CityGrid from './components/CityGrid'
import ConfirmModal from './components/ConfirmModal'
import EndScreen from './components/EndScreen'
import EventModal from './components/EventModal'
import InfoModals, { type InfoModalType } from './components/InfoModals'
import SidePanel from './components/SidePanel'
import TopBar from './components/TopBar'
import WaveBanner from './components/WaveBanner'
import { BUILDABLE_BUILDINGS, BUILDINGS, GRID_SIZE, MORAL_CRISES, SAVE_KEY } from './constants/gameData'
import {
  advanceDay,
  buildAt,
  chooseMoralCrisis,
  chooseRefugeeDecision,
  clearInfection,
  createInitialGameState,
  demolishAt,
  getNextTurnResourceBalance,
  getHomelessPopulation,
  getPopulationCapacity,
  getTurnProduction,
  hasAiBuilding,
  migrateHousing,
} from './engine/gameEngine'
import type { GameState, PendingEvent, RefugeeDecision } from './types/game'

const isGameState = (value: unknown): value is GameState => {
  if (!value || typeof value !== 'object') return false
  const state = value as Partial<GameState>
  return (
    Number.isInteger(state.day) &&
    state.day! >= 1 &&
    state.day! <= 30 &&
    typeof state.population === 'number' &&
    typeof state.resources === 'number' &&
    typeof state.humanity === 'number' &&
    typeof state.naturalists === 'number' &&
    typeof state.innovators === 'number' &&
    typeof state.aiSignal === 'number' &&
    typeof state.hiddenSaboteurs === 'number' &&
    (state.housingInitialized === undefined || typeof state.housingInitialized === 'boolean') &&
    Number.isInteger(state.randomSeed) &&
    Array.isArray(state.grid) &&
    state.grid.length === GRID_SIZE * GRID_SIZE &&
    state.grid.every((cell) =>
      cell &&
      Number.isInteger(cell.x) &&
      cell.x >= 0 &&
      cell.x < GRID_SIZE &&
      Number.isInteger(cell.y) &&
      cell.y >= 0 &&
      cell.y < GRID_SIZE &&
      (cell.buildingId === null ||
        (typeof cell.buildingId === 'string' && Object.hasOwn(BUILDINGS, cell.buildingId))) &&
      typeof cell.infected === 'boolean' &&
      (cell.purchaseCost === undefined || (typeof cell.purchaseCost === 'number' && cell.purchaseCost >= 0)),
    ) &&
    Array.isArray(state.pendingEvents) &&
    state.pendingEvents.every((event) =>
      event &&
      typeof event.id === 'string' &&
      ((event.kind === 'wave' && Number.isInteger(event.count) && event.count >= 4 && event.count <= 6) ||
        (event.kind === 'crisis' && MORAL_CRISES.some((crisis) => crisis.id === event.crisisId))),
    ) &&
    Array.isArray(state.logs) &&
    state.logs.every((entry) => typeof entry === 'string') &&
    (state.status === null || state.status === 'won' || state.status === 'lost') &&
    (state.endReason === null || typeof state.endReason === 'string')
  )
}

const loadGameState = (): GameState => {
  try {
    const saved = window.localStorage.getItem(SAVE_KEY)
    if (!saved) return createInitialGameState()
    const parsed: unknown = JSON.parse(saved)
    if (isGameState(parsed)) return migrateHousing(parsed)
    console.error('Zapis SoulState jest nieprawidłowy. Rozpoczynam nową grę.')
  } catch (error) {
    console.error('Nie udało się odczytać zapisu SoulState. Rozpoczynam nową grę.', error)
  }
  return createInitialGameState()
}

function App() {
  const [game, setGame] = useState<GameState>(loadGameState)
  const [selectedBuilding, setSelectedBuilding] = useState<Exclude<keyof typeof BUILDINGS, 'townHall'> | null>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [infoModal, setInfoModal] = useState<InfoModalType | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [confirmNewGame, setConfirmNewGame] = useState(false)
  const [isBuildDockOpen, setIsBuildDockOpen] = useState(true)
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [lastReadLog, setLastReadLog] = useState(game.logs[0])
  const hasUnreadLog = !isSidePanelOpen && game.logs[0] !== lastReadLog
  const liveGame = game.status === null

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(game))
    } catch (error) {
      console.error('Nie udało się zapisać stanu SoulState w localStorage.', error)
    }
  }, [game])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(null), 3600)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const currentEvent: PendingEvent | undefined = game.pendingEvents[0]
  const balance = useMemo(() => getNextTurnResourceBalance(game), [game])
  const forecast = useMemo(() => getTurnProduction(game), [game])
  const populationCapacity = getPopulationCapacity(game)
  const homelessPopulation = getHomelessPopulation(game)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return
      if (infoModal || confirmNewGame || currentEvent || game.status) {
        if (event.key === 'Escape' && !currentEvent && !game.status) {
          setInfoModal(null)
          setConfirmNewGame(false)
        }
        return
      }

      const key = event.key.toLowerCase()
      if (key === 'b') setIsBuildDockOpen((open) => !open)
      else if (key === 'l') {
        setIsSidePanelOpen((open) => {
          setLastReadLog(game.logs[0])
          return !open
        })
      } else if (event.key === 'Escape') {
        setSelectedBuilding(null)
        setIsBuildDockOpen(false)
      } else if (/^[1-7]$/.test(event.key)) {
        const building = Object.values(BUILDABLE_BUILDINGS)[Number(event.key) - 1]
        if (building && liveGame) {
          setSelectedBuilding(building.id as Exclude<keyof typeof BUILDINGS, 'townHall'>)
          setIsBuildDockOpen(true)
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [confirmNewGame, currentEvent, game.logs, game.status, infoModal, liveGame])

  const handleCellSelect = (index: number) => {
    const cell = game.grid[index]
    if (!cell) return
    setSelectedIndex(index)
    if (!isBuildDockOpen) setIsBuildDockOpen(true)
    if (cell.buildingId || !selectedBuilding) return
    const definition = BUILDINGS[selectedBuilding]
    if (game.resources < definition.cost) {
      setNotice(`Za mało zasobów. ${definition.name} wymaga ${definition.cost}.`)
      return
    }
    setGame((state) => buildAt(state, index, selectedBuilding))
  }

  const handleNewGame = useCallback(() => setConfirmNewGame(true), [])

  const handleConfirmNewGame = () => {
    setGame(createInitialGameState())
    setSelectedBuilding(null)
    setSelectedIndex(null)
    setNotice(null)
    setConfirmNewGame(false)
  }

  const handleWaveDecision = (decision: RefugeeDecision) => {
    if (currentEvent?.kind !== 'wave') return
    setGame((state) => chooseRefugeeDecision(state, currentEvent, decision))
  }

  const handleCrisisDecision = (choiceIndex: 0 | 1) => {
    if (currentEvent?.kind !== 'crisis') return
    setGame((state) => chooseMoralCrisis(state, currentEvent, choiceIndex))
  }

  const handleClean = (index: number) => {
    if (game.resources < 15) {
      setNotice('Oczyszczenie wymaga 15 zasobów.')
      return
    }
    setGame((state) => clearInfection(state, index))
  }

  const handleAdvanceDay = () => {
    setSelectedBuilding(null)
    setSelectedIndex(null)
    setGame((state) => advanceDay(state))
  }

  return (
    <main className="app-shell flex h-dvh w-screen flex-col overflow-hidden">
      <TopBar
        day={game.day}
        resources={game.resources}
        balance={balance}
        population={game.population}
        populationCapacity={populationCapacity}
        homelessPopulation={homelessPopulation}
        humanity={game.humanity}
        humanityChange={forecast.humanity}
        naturalists={game.naturalists}
        naturalistsChange={forecast.naturalists}
        innovators={game.innovators}
        innovatorsChange={forecast.innovators}
        aiSignal={game.aiSignal}
        aiSignalChange={forecast.aiSignal}
        onInfo={setInfoModal}
        onNewGame={handleNewGame}
      />

      <div className="app-main flex min-h-0 flex-1 overflow-hidden">
        <section className="map-column relative flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="map-stage relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3">
            <div className="map-heading pointer-events-none absolute left-4 top-3 z-10 sm:left-5">
              <p className="eyebrow">Ostatnie wolne miasto · Strefa 07</p>
              <p className="mt-0.5 text-[10px] font-semibold text-slate-400">Siatka 7×7 <span className="font-normal text-slate-600">· {game.grid.filter((cell) => cell.buildingId).length}/49 pól</span></p>
            </div>
            {currentEvent?.kind === 'wave' && <div className="pointer-events-none absolute left-1/2 top-3 z-10 hidden -translate-x-1/2 lg:block"><WaveBanner count={currentEvent.count} /></div>}
            <CityGrid
              state={game}
              selectedBuilding={selectedBuilding}
              dockOpen={isBuildDockOpen}
              onSelectCell={handleCellSelect}
              disabled={!liveGame || game.pendingEvents.length > 0}
            />
            {!isSidePanelOpen && (
              <button
                type="button"
                className="floating-next-day"
                onClick={handleAdvanceDay}
                disabled={!liveGame || game.pendingEvents.length > 0}
              >
                <span>NASTĘPNY DZIEŃ</span>
                <span className="floating-balance">Bilans: {balance >= 0 ? '+' : ''}{balance}</span>
                <ArrowDown size={16} />
              </button>
            )}
          </div>
          <BuildDock
            state={game}
            selectedBuilding={selectedBuilding}
            isOpen={isBuildDockOpen}
            disabled={!liveGame || game.pendingEvents.length > 0}
            onSelect={setSelectedBuilding}
            onToggle={() => setIsBuildDockOpen((open) => !open)}
          />
        </section>

        <div className={`side-panel-wrap ${isSidePanelOpen ? 'side-panel-wrap-open' : 'side-panel-wrap-closed'}`}>
          <SidePanel
            state={game}
            selectedIndex={selectedIndex}
            isOpen={isSidePanelOpen}
            hasUnreadLog={hasUnreadLog}
            disabled={!liveGame || game.pendingEvents.length > 0}
            balance={balance}
            onToggle={() => setIsSidePanelOpen((open) => {
              setLastReadLog(game.logs[0])
              return !open
            })}
            onNextDay={handleAdvanceDay}
            onClean={handleClean}
            onDemolish={(index) => setGame((state) => demolishAt(state, index))}
          />
        </div>
      </div>

      {notice && <div role="status" className="fixed bottom-5 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-amber-300/20 bg-slate-900 px-4 py-3 text-xs text-amber-100 shadow-xl"><AlertTriangle size={15} className="text-amber-300" />{notice}</div>}
      {currentEvent && liveGame && <EventModal event={currentEvent} hasAiBuilding={hasAiBuilding(game)} onWaveDecision={handleWaveDecision} onCrisisDecision={handleCrisisDecision} />}
      <InfoModals type={infoModal} onClose={() => setInfoModal(null)} />
      {game.status && <EndScreen state={game} onNewGame={handleNewGame} />}
      {confirmNewGame && <ConfirmModal onCancel={() => setConfirmNewGame(false)} onConfirm={handleConfirmNewGame} />}
    </main>
  )
}

export default App
