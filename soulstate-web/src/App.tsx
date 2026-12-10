import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, AlertTriangle, CheckCircle2, Clock3, House, ScrollText } from 'lucide-react'
import BuildPanel from './components/BuildPanel'
import CityGrid from './components/CityGrid'
import ConfirmModal from './components/ConfirmModal'
import EndScreen from './components/EndScreen'
import EventModal from './components/EventModal'
import InfoModals, { type InfoModalType } from './components/InfoModals'
import TopBar from './components/TopBar'
import WaveBanner from './components/WaveBanner'
import { BUILDINGS, GRID_SIZE, MORAL_CRISES, SAVE_KEY } from './constants/gameData'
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
  const populationCapacity = getPopulationCapacity(game)
  const homelessPopulation = getHomelessPopulation(game)
  const logTone = (entry: string) => {
    if (/poraż|upad|zainfek|utracono|zamknięto|zamkn/i.test(entry)) return 'text-rose-300/80'
    if (/zwycięstwo|przyjęto|oczyszczono|wzniesiono|sabotażysta porzucił/i.test(entry)) return 'text-emerald-200/80'
    if (/kryzys|fala|atak|bilans/i.test(entry)) return 'text-amber-100/70'
    return 'text-slate-400'
  }

  const handleCellSelect = (index: number) => {
    const cell = game.grid[index]
    if (!cell) return
    setSelectedIndex(index)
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

  const liveGame = game.status === null

  return (
    <main className="min-h-screen px-3 pb-8 pt-3 sm:px-5 sm:pt-4 lg:px-7">
      <TopBar
        day={game.day}
        resources={game.resources}
        balance={balance}
        population={game.population}
        populationCapacity={populationCapacity}
        homelessPopulation={homelessPopulation}
        humanity={game.humanity}
        naturalists={game.naturalists}
        innovators={game.innovators}
        aiSignal={game.aiSignal}
        onInfo={setInfoModal}
        onNewGame={handleNewGame}
      />

      <div className="mx-auto mt-5 grid w-full max-w-[1500px] grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="status-tile"><span className="status-icon text-emerald-300"><CheckCircle2 size={16} /></span><span><strong>Ratusz aktywny</strong><small>5 zas. · +1% człowieczeństwa / turę</small></span></div>
            <div className="status-tile"><span className="status-icon text-cyan-300"><House size={16} /></span><span><strong>Miejsca mieszkalne: {populationCapacity}</strong><small>{homelessPopulation} bezdomnych mieszkańców</small></span></div>
            <div className="status-tile"><span className="status-icon text-amber-300"><Clock3 size={16} /></span><span><strong>Bilans {balance >= 0 ? '+' : ''}{balance} zasobów</strong><small>Po produkcji i utrzymaniu mieszkańców</small></span></div>
          </div>

          {currentEvent?.kind === 'wave' && <WaveBanner count={currentEvent.count} />}

          <CityGrid
            state={game}
            selectedIndex={selectedIndex}
            selectedBuilding={selectedBuilding}
            onSelectCell={handleCellSelect}
            onClean={handleClean}
            onDemolish={(index) => setGame((state) => demolishAt(state, index))}
            disabled={!liveGame || game.pendingEvents.length > 0}
          />

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div className="flex items-start gap-2 rounded-xl border border-slate-800/70 bg-slate-900/45 px-3 py-3 text-[10px] leading-4 text-slate-500">
              <ShieldAlertIcon />
              <span><strong className="text-slate-300">Sygnał AI: {game.aiSignal}%.</strong> Im wyższy poziom, tym większe ryzyko ataku. Rady Etyki i Firewalle ograniczają zagrożenie.</span>
            </div>
            <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-800/70 bg-slate-900/45 px-4 py-3 text-[10px] text-slate-500">
              <Activity size={13} className="text-emerald-300" /> Pola <span className="font-semibold text-slate-300">{game.grid.filter((cell) => cell.buildingId).length}</span> / 49
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-[184px]">
          <BuildPanel
            state={game}
            selectedBuilding={selectedBuilding}
            onSelect={setSelectedBuilding}
            onNextDay={handleAdvanceDay}
            disabled={!liveGame || game.pendingEvents.length > 0}
          />
          <section className="glass-panel flex min-h-[300px] flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
              <div><p className="eyebrow">Wiadomości miejskie</p><h2 className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-100"><ScrollText size={14} className="text-emerald-300" /> Log Zdarzeń Miasta</h2></div>
              <span className="rounded-full border border-slate-700/70 bg-slate-950/50 px-2 py-1 text-[9px] text-slate-500">{game.logs.length} wpisów</span>
            </div>
            <div className="event-log flex-1 space-y-2 overflow-y-auto p-3">
              {game.logs.map((entry, index) => (
                <div key={`${entry}-${index}`} className="flex gap-2.5 rounded-lg border border-slate-800/55 bg-slate-950/25 p-2.5">
                  <span className={`mt-0.5 size-1.5 shrink-0 rounded-full ${index === 0 ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,.55)]' : 'bg-slate-700'}`} />
                  <p className={`text-[10px] leading-[1.55] ${logTone(entry)}`}>{entry}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 border-t border-slate-800/70 px-4 py-2 text-[9px] text-slate-600"><Activity size={11} /> Zapis automatyczny · stan synchronizowany lokalnie</div>
          </section>
        </div>
      </div>

      <footer className="mx-auto mt-6 flex w-full max-w-[1500px] flex-wrap items-center justify-between gap-2 border-t border-slate-800/60 px-1 pt-3 text-[9px] uppercase tracking-[0.14em] text-slate-700">
        <span>SOULSTATE · OSTATNI BASTION</span><span>Miasto wolnych ludzi · {game.day}/30</span>
      </footer>

      {notice && <div role="status" className="fixed bottom-5 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-amber-300/20 bg-slate-900 px-4 py-3 text-xs text-amber-100 shadow-xl"><AlertTriangle size={15} className="text-amber-300" />{notice}</div>}
      {currentEvent && liveGame && <EventModal event={currentEvent} hasAiBuilding={hasAiBuilding(game)} onWaveDecision={handleWaveDecision} onCrisisDecision={handleCrisisDecision} />}
      <InfoModals type={infoModal} onClose={() => setInfoModal(null)} />
      {game.status && <EndScreen state={game} onNewGame={handleNewGame} />}
      {confirmNewGame && <ConfirmModal onCancel={() => setConfirmNewGame(false)} onConfirm={handleConfirmNewGame} />}
    </main>
  )
}

function ShieldAlertIcon() {
  return <AlertTriangle size={14} className="mt-0.5 shrink-0 text-rose-300" />
}

export default App
