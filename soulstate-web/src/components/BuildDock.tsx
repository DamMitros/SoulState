import { Activity, Cpu, Factory, HeartHandshake, House, LockKeyhole, Shield, Sprout, Users, Zap } from 'lucide-react'
import { BUILDABLE_BUILDINGS } from '../constants/gameData'
import type { BuildingId, GameState } from '../types/game'

const buildings = Object.values(BUILDABLE_BUILDINGS)

const iconById = {
  residentialHouse: House,
  urbanFarm: Sprout,
  humanRightsAgora: HeartHandshake,
  automatedGreenhouse: Factory,
  computeCore: Cpu,
  ethicsCouncil: Shield,
  offlineZone: LockKeyhole,
} satisfies Record<Exclude<BuildingId, 'townHall'>, typeof House>

const effectById: Record<Exclude<BuildingId, 'townHall'>, string> = {
  residentialHouse: '+5 miejsc',
  urbanFarm: '+12 zas. · +1% nat.',
  humanRightsAgora: '+2 zas. · +2% czł.',
  automatedGreenhouse: '+28 zas. · +10% AI',
  computeCore: '+45 zas. · +20% AI',
  ethicsCouncil: 'Nadzór AI · 8 pól',
  offlineZone: '−3 zas. · firewall',
}

interface BuildDockProps {
  state: GameState
  selectedBuilding: Exclude<BuildingId, 'townHall'> | null
  isOpen: boolean
  disabled: boolean
  onSelect: (id: Exclude<BuildingId, 'townHall'>) => void
  onToggle: () => void
}

export default function BuildDock({
  state,
  selectedBuilding,
  isOpen,
  disabled,
  onSelect,
  onToggle,
}: BuildDockProps) {
  return (
    <section className="build-dock shrink-0 border-t border-slate-800/80 bg-slate-950/85 px-3 pb-2 pt-1.5 backdrop-blur-xl">
      <div className="mb-1.5 flex justify-center">
        <button
          type="button"
          className="dock-toggle"
          aria-expanded={isOpen}
          onClick={onToggle}
        >
          <span className={`dock-chevron ${isOpen ? '' : 'dock-chevron-closed'}`} />
          {isOpen ? 'Ukryj budynki' : 'Pokaż budynki'} <kbd>B</kbd>
        </button>
      </div>
      {isOpen && (
        <div className="grid grid-cols-7 gap-1.5 xl:gap-2.5">
          {buildings.map((building, index) => {
            const Icon = iconById[building.id as keyof typeof iconById]
            const active = selectedBuilding === building.id
            const affordable = state.resources >= building.cost
            return (
              <button
                key={building.id}
                type="button"
                aria-pressed={active}
                aria-label={`${index + 1}. ${building.name}, koszt ${building.cost}, ${building.workers} pracowników, ${effectById[building.id as keyof typeof effectById]}`}
                title={`${index + 1} · ${building.name}`}
                onClick={() => onSelect(building.id as Exclude<BuildingId, 'townHall'>)}
                disabled={disabled}
                className={`dock-card ${active ? 'dock-card-active' : ''} ${disabled ? 'cursor-default opacity-50' : ''}`}
              >
                <span className={`dock-icon ${building.category === 'ai' ? 'text-cyan-300' : building.category === 'residential' ? 'text-amber-200' : building.category === 'regulatory' ? 'text-violet-300' : building.category === 'defense' ? 'text-sky-300' : 'text-emerald-300'}`}>
                  <Icon size={16} />
                </span>
                <span className="dock-card-name">{building.name}</span>
                <span className="dock-card-cost">
                  <Zap size={10} /> <span className={affordable ? 'text-amber-200' : 'text-rose-300'}>{building.cost}</span>
                  <span className="dock-card-workers"><Users size={9} />{building.workers}</span>
                </span>
                <span className="dock-card-effect">{effectById[building.id as keyof typeof effectById]}</span>
                <kbd className="dock-shortcut">{index + 1}</kbd>
              </button>
            )
          })}
        </div>
      )}
      {!isOpen && (
        <p className="pb-0.5 text-center text-[9px] text-slate-600">
          <Activity size={10} className="mr-1 inline text-emerald-400" />
          {selectedBuilding ? `Wybrano: ${buildings.find((building) => building.id === selectedBuilding)?.name} · kliknij puste pole` : 'Plansza gotowa · naciśnij B, aby rozbudować miasto'}
        </p>
      )}
    </section>
  )
}
