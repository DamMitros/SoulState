import { useMemo } from 'react'
import { Activity, Cpu, Factory, HeartHandshake, House, Leaf, LockKeyhole, Shield, Sprout, Users, Zap } from 'lucide-react'
import { BUILDABLE_BUILDINGS } from '../constants/gameData'
import { getNextTurnResourceBalance } from '../engine/gameEngine'
import type { BuildingId, GameState } from '../types/game'

const iconById = {
  residentialHouse: House,
  urbanFarm: Sprout,
  humanRightsAgora: HeartHandshake,
  automatedGreenhouse: Factory,
  computeCore: Cpu,
  ethicsCouncil: Shield,
  offlineZone: LockKeyhole,
} satisfies Record<Exclude<BuildingId, 'townHall'>, typeof Sprout>

interface BuildPanelProps {
  state: GameState
  selectedBuilding: Exclude<BuildingId, 'townHall'> | null
  onSelect: (id: Exclude<BuildingId, 'townHall'>) => void
  onNextDay: () => void
  disabled: boolean
}

export default function BuildPanel({ state, selectedBuilding, onSelect, onNextDay, disabled }: BuildPanelProps) {
  const balance = useMemo(() => getNextTurnResourceBalance(state), [state])
  const buildings = Object.values(BUILDABLE_BUILDINGS)

  return (
    <aside className="flex flex-col gap-4">
      <section className="glass-panel rounded-2xl p-4">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="eyebrow">Rozbudowa bastionu</p>
            <h2 className="mt-1 text-base font-semibold text-slate-100">Infrastruktura</h2>
          </div>
          <span className="text-[10px] text-slate-500">{buildings.length} projektów</span>
        </div>
        <div className="grid gap-2">
          {buildings.map((building) => {
            const Icon = iconById[building.id as keyof typeof iconById]
            const active = selectedBuilding === building.id
            const affordable = state.resources >= building.cost
            const statLine = [
              building.resources !== 0 ? `${building.resources > 0 ? '+' : ''}${building.resources} zas.` : '',
              building.humanity ? `${building.humanity > 0 ? '+' : ''}${building.humanity}% czł.` : '',
              building.naturalists ? `${building.naturalists > 0 ? '+' : ''}${building.naturalists}% nat.` : '',
              building.innovators ? `${building.innovators > 0 ? '+' : ''}${building.innovators}% inn.` : '',
              building.aiSignal ? `${building.aiSignal > 0 ? '+' : ''}${building.aiSignal}% sygn.` : '',
              building.populationCapacity ? `+${building.populationCapacity} miejsc` : '',
            ].filter(Boolean)

            return (
              <button
                key={building.id}
                type="button"
                onClick={() => onSelect(building.id as Exclude<BuildingId, 'townHall'>)}
                disabled={disabled}
                className={`group rounded-xl border p-3 text-left transition-all ${
                  active
                    ? 'border-emerald-400/45 bg-emerald-400/[0.08] shadow-[0_0_20px_rgba(52,211,153,0.06)]'
                    : 'border-slate-800/80 bg-slate-950/30 hover:border-slate-700 hover:bg-slate-900/70'
                } ${disabled ? 'cursor-default opacity-60' : ''}`}
              >
                <span className="flex items-start gap-2.5">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${building.category === 'ai' ? 'bg-cyan-400/10 text-cyan-300' : building.category === 'regulatory' ? 'bg-violet-400/10 text-violet-300' : building.category === 'defense' ? 'bg-sky-400/10 text-sky-300' : building.category === 'residential' ? 'bg-amber-400/10 text-amber-200' : 'bg-emerald-400/10 text-emerald-300'}`}>
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold leading-4 text-slate-200">{building.name}</span>
                      <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${affordable ? 'bg-amber-400/10 text-amber-200' : 'bg-rose-400/10 text-rose-300'}`}>{building.cost} <Zap size={10} className="inline" /></span>
                    </span>
                    <span className="mt-1 block text-[9px] leading-4 text-slate-500">{building.description}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] font-medium">
                      <span className="flex items-center gap-1 text-slate-400"><Users size={10} /> {building.workers} os.</span>
                      {statLine.map((stat) => <span key={stat} className={stat.includes('sygn') ? 'text-rose-300/80' : stat.includes('inn') ? 'text-cyan-300/80' : 'text-emerald-300/80'}>{stat}</span>)}
                    </span>
                    {building.id === 'ethicsCouncil' && <span className="mt-1 block text-[9px] text-violet-300/80">Sąsiedztwo 8 pól · osłona etyczna AI</span>}
                    {building.id === 'offlineZone' && <span className="mt-1 block text-[9px] text-sky-300/80">Utrzymanie −3 zas./turę · ochrona sąsiadów</span>}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-3 flex items-start gap-2 rounded-lg border border-slate-800/70 bg-slate-950/40 p-2.5 text-[9px] leading-4 text-slate-500">
          <Leaf size={12} className="mt-0.5 shrink-0 text-emerald-400" />
          Wymagana populacja oznacza miejsca pracy. Jeśli zabraknie pracowników, produkcja budynków ludzkich i regulacyjnych spadnie o 50%.
        </p>
      </section>

      <button
        type="button"
        onClick={onNextDay}
        disabled={disabled}
        className="group relative flex min-h-14 items-center justify-between overflow-hidden rounded-xl border border-emerald-300/25 bg-emerald-500 px-4 py-3 text-left text-emerald-950 shadow-[0_8px_30px_rgba(16,185,129,0.12)] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition group-hover:opacity-100" />
        <span><span className="block text-sm font-bold">Następny Dzień</span><span className="mt-0.5 block text-[10px] font-medium text-emerald-950/65">Bilans prognozowany: {balance >= 0 ? '+' : ''}{balance} zasobów</span></span>
        <span className="grid size-8 place-items-center rounded-lg bg-emerald-950/10"><Activity size={17} /></span>
      </button>
    </aside>
  )
}
