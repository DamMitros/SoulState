import { Activity, BadgeCheck, Building2, Eraser, Shield, Trash2, Users, Zap } from 'lucide-react'
import { BUILDINGS } from '../constants/gameData'
import { isProtectedByFirewall, isRegulated } from '../engine/gameEngine'
import type { GameState } from '../types/game'

interface CityInspectorProps {
  state: GameState
  selectedIndex: number | null
  disabled: boolean
  onClean: (index: number) => void
  onDemolish: (index: number) => void
}

export default function CityInspector({
  state,
  selectedIndex,
  disabled,
  onClean,
  onDemolish,
}: CityInspectorProps) {
  const cell = selectedIndex === null ? null : state.grid[selectedIndex]
  const building = cell?.buildingId ? BUILDINGS[cell.buildingId] : null
  const regulated = cell?.buildingId ? isRegulated(state, cell) : false
  const firewallProtected = cell?.buildingId ? isProtectedByFirewall(state, cell) : false

  if (!cell || !building) {
    return (
      <section className="side-inspector glass-panel shrink-0 rounded-xl p-3">
        <p className="eyebrow">Inspekcja pola</p>
        <p className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
          <Building2 size={14} /> Wybierz pole na planszy, aby zobaczyć szczegóły.
        </p>
      </section>
    )
  }

  return (
    <section className="side-inspector glass-panel shrink-0 rounded-xl p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="eyebrow">Pole [{String.fromCharCode(65 + cell.x)}{cell.y + 1}]</p>
          <h2 className="mt-1 truncate text-sm font-semibold text-slate-100">{building.name}</h2>
        </div>
        <span className={`rounded border px-1.5 py-1 text-[8px] font-bold uppercase tracking-wider ${cell.infected ? 'border-rose-400/20 bg-rose-400/10 text-rose-300' : 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'}`}>
          {cell.infected ? 'Infekcja' : 'Aktywny'}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <div className="inspector-stat"><Zap size={11} className="text-amber-300" /><span>{cell.infected ? '−5' : `${building.resources > 0 ? '+' : ''}${building.resources}`} zas./turę</span></div>
        <div className="inspector-stat"><Users size={11} className="text-slate-400" /><span>{building.workers} pracowników</span></div>
        {building.populationCapacity > 0 && <div className="inspector-stat col-span-2"><Building2 size={11} className="text-amber-200" /><span>Pojemność: +{building.populationCapacity} mieszkańców</span></div>}
      </div>
      {building.category === 'ai' && (
        <div className={`mt-2 flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[9px] ${regulated ? 'border-violet-300/15 bg-violet-400/[0.05] text-violet-200' : 'border-slate-800 bg-slate-950/30 text-slate-500'}`}>
          {regulated ? <BadgeCheck size={12} /> : <Shield size={12} />}
          {regulated ? 'Pod nadzorem Rady Etyki · kary wyzerowane · sygnał −50%' : 'Poza zasięgiem Rady Etyki'}
        </div>
      )}
      {cell.infected && firewallProtected && <p className="mt-1 text-[9px] text-sky-300/80">Pole chronione przez sąsiedni Firewall.</p>}
      {cell.buildingId !== 'townHall' && (
        <div className="mt-2 flex gap-1.5">
          {cell.infected && (
            <button type="button" className="inspector-action text-emerald-200 hover:bg-emerald-400/10" onClick={() => onClean(selectedIndex!)} disabled={disabled || state.resources < 15}>
              <Eraser size={12} /> Oczyść · 15
            </button>
          )}
          <button type="button" className="inspector-action text-rose-200 hover:bg-rose-400/10" onClick={() => onDemolish(selectedIndex!)} disabled={disabled}>
            <Trash2 size={12} /> Rozbierz · +{Math.floor((cell.purchaseCost ?? building.cost) * 0.5)}
          </button>
        </div>
      )}
      {cell.buildingId === 'townHall' && <p className="mt-2 flex items-center gap-1 text-[9px] text-amber-200"><Activity size={10} /> Budynek niezniszczalny</p>}
    </section>
  )
}
