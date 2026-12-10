import { useState } from 'react'
import { Building2, CircleHelp, Eraser, Factory, HeartHandshake, House, Landmark, Leaf, LockKeyhole, Shield, Sparkles, Sprout, Trash2, Zap } from 'lucide-react'
import { BUILDINGS } from '../constants/gameData'
import { isAdjacent } from '../engine/gameEngine'
import type { BuildingId, GameState } from '../types/game'

const iconByBuilding: Record<BuildingId, typeof Building2> = {
  townHall: Landmark,
  residentialHouse: House,
  urbanFarm: Sprout,
  humanRightsAgora: HeartHandshake,
  automatedGreenhouse: Factory,
  computeCore: Zap,
  ethicsCouncil: Shield,
  offlineZone: LockKeyhole,
}

const toneByBuilding: Record<BuildingId, string> = {
  townHall: 'text-amber-200 bg-amber-400/10 border-amber-300/25',
  residentialHouse: 'text-amber-100 bg-amber-400/[0.08] border-amber-200/20',
  urbanFarm: 'text-emerald-300 bg-emerald-400/10 border-emerald-300/20',
  humanRightsAgora: 'text-emerald-200 bg-emerald-400/10 border-emerald-300/20',
  automatedGreenhouse: 'text-cyan-300 bg-cyan-400/10 border-cyan-300/20',
  computeCore: 'text-cyan-200 bg-cyan-400/10 border-cyan-300/20',
  ethicsCouncil: 'text-violet-300 bg-violet-400/10 border-violet-300/20',
  offlineZone: 'text-sky-300 bg-sky-400/10 border-sky-300/20',
}

interface CityGridProps {
  state: GameState
  selectedIndex: number | null
  selectedBuilding: Exclude<BuildingId, 'townHall'> | null
  onSelectCell: (index: number) => void
  onClean: (index: number) => void
  onDemolish: (index: number) => void
  disabled: boolean
}

export default function CityGrid({
  state,
  selectedIndex,
  selectedBuilding,
  onSelectCell,
  onClean,
  onDemolish,
  disabled,
}: CityGridProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const hoveredCell = hoveredIndex === null ? null : state.grid[hoveredIndex]
  const selectedCell = selectedIndex === null ? null : state.grid[selectedIndex]
  const center = hoveredCell && (
    hoveredCell.buildingId === 'ethicsCouncil' || selectedBuilding === 'ethicsCouncil'
  ) ? hoveredCell : null
  const selectedBuildingInfo = selectedCell?.buildingId ? BUILDINGS[selectedCell.buildingId] : null

  return (
    <section className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Mapa operacyjna · sektor centralny</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-100">Miasto <span className="text-slate-500">/ siatka 7×7</span></h2>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-500">
          <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-emerald-400" /> Ludzkie</span>
          <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-amber-300" /> Mieszkalne</span>
          <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-cyan-400" /> AI</span>
          <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-violet-400" /> Regulacyjne</span>
          <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-rose-500" /> Infekcja</span>
        </div>
      </div>

      <div className="city-grid mx-auto grid aspect-square w-full max-w-[560px] grid-cols-7 gap-1.5 rounded-2xl border border-slate-800/80 bg-slate-950/50 p-2 sm:gap-2 sm:p-3">
        {state.grid.map((cell, index) => {
          const buildingId = cell.buildingId
          const Icon = buildingId ? iconByBuilding[buildingId] : null
          const isHall = buildingId === 'townHall'
          const highlighted = center && isAdjacent(cell, center)
          const regulated = buildingId && BUILDINGS[buildingId].category === 'ai' &&
            state.grid.some((other) => other.buildingId === 'ethicsCouncil' && isAdjacent(cell, other))
          return (
            <button
              key={`${cell.x}-${cell.y}`}
              type="button"
              aria-label={buildingId ? `${BUILDINGS[buildingId].name}, pole ${cell.x + 1}-${cell.y + 1}${cell.infected ? ', zainfekowany' : ''}` : `Puste pole ${cell.x + 1}-${cell.y + 1}`}
              title={buildingId ? `${BUILDINGS[buildingId].name}${cell.infected ? ' · INFEKCJA' : ''}` : `Puste pole · ${cell.x + 1}, ${cell.y + 1}`}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onFocus={() => setHoveredIndex(index)}
              onBlur={() => setHoveredIndex(null)}
              onClick={() => onSelectCell(index)}
              disabled={disabled}
              className={[
                'relative grid min-h-0 aspect-square place-items-center overflow-hidden rounded-lg border transition-all duration-150',
                buildingId ? toneByBuilding[buildingId] : 'border-slate-800/70 bg-slate-900/60 text-slate-700 hover:border-emerald-400/45 hover:bg-emerald-400/[0.06] hover:text-emerald-300',
                selectedIndex === index ? 'z-10 ring-2 ring-emerald-300/80 ring-offset-2 ring-offset-slate-950' : '',
                highlighted ? 'border-violet-300/70 bg-violet-400/10 shadow-[0_0_20px_rgba(167,139,250,0.12)]' : '',
                regulated && !highlighted ? 'ring-1 ring-violet-400/35' : '',
                cell.infected ? 'border-rose-400/80 bg-rose-500/15 text-rose-300' : '',
                isHall ? 'shadow-[0_0_22px_rgba(251,191,36,0.1)]' : '',
                disabled ? 'cursor-default' : 'cursor-pointer',
              ].join(' ')}
            >
              {Icon ? <Icon className="size-[45%] min-h-4 min-w-4" strokeWidth={1.7} /> : <span className="text-lg text-slate-700/70">·</span>}
              <span className="absolute bottom-1 left-1 text-[7px] font-medium text-slate-500/70 sm:bottom-1.5 sm:left-1.5">{cell.x + 1}.{cell.y + 1}</span>
              {cell.infected && <span className="absolute right-1 top-1 flex size-3 items-center justify-center rounded-full bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,.7)]"><Sparkles size={8} /></span>}
              {regulated && <span className="absolute left-1 top-1 size-1.5 rounded-full bg-violet-300 shadow-[0_0_7px_rgba(196,181,253,.8)]" />}
              {isHall && <span className="absolute -bottom-0.5 right-0.5"><Landmark size={9} /></span>}
            </button>
          )
        })}
      </div>

      <div className="mx-auto mt-3 flex max-w-[560px] items-center justify-between gap-2 rounded-lg border border-slate-800/60 bg-slate-950/35 px-3 py-2 text-[10px] text-slate-500">
        <span className="flex items-center gap-1.5"><CircleHelp size={12} /> Rada Etyki reguluje 8 sąsiednich pól.</span>
        <span className="flex items-center gap-1.5"><Leaf size={12} className="text-violet-300" /> AI pod nadzorem</span>
      </div>

      <div className="mx-auto mt-3 max-w-[560px]">
        {selectedCell && selectedBuildingInfo ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className={`grid size-9 shrink-0 place-items-center rounded-lg border ${toneByBuilding[selectedCell.buildingId!]}`}>
                {(() => {
                  const SelectedIcon = iconByBuilding[selectedCell.buildingId!]
                  return <SelectedIcon size={17} />
                })()}
              </span>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-200">
                  {selectedBuildingInfo.name}
                  {selectedCell.infected && <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-rose-300">Zainfekowany</span>}
                  {selectedCell.buildingId === 'townHall' && <span className="text-[9px] uppercase tracking-wider text-amber-300">Niezniszczalny</span>}
                </p>
                <p className="mt-0.5 max-w-[340px] truncate text-[10px] text-slate-500">{selectedBuildingInfo.description}</p>
                {selectedBuildingInfo.populationCapacity > 0 && <p className="mt-1 text-[9px] font-medium text-amber-200/80">Pojemność: +{selectedBuildingInfo.populationCapacity} mieszkańców</p>}
              </div>
            </div>
            {selectedCell.buildingId !== 'townHall' && (
              <div className="flex gap-2">
                {selectedCell.infected && <button className="action-button border-emerald-400/20 text-emerald-300 hover:bg-emerald-400/10" onClick={() => onClean(selectedIndex!)}><Eraser size={13} /> Oczyść · 15</button>}
                <button className="action-button border-rose-400/20 text-rose-300 hover:bg-rose-400/10" onClick={() => onDemolish(selectedIndex!)}><Trash2 size={13} /> Rozbierz · +{Math.floor(selectedBuildingInfo.cost * 0.5)}</button>
              </div>
            )}
          </div>
        ) : selectedCell && selectedBuilding ? (
          <p className="rounded-xl border border-dashed border-emerald-400/25 bg-emerald-400/[0.04] px-3 py-2.5 text-center text-[11px] text-emerald-200/80">
            Wybrano <strong>{BUILDINGS[selectedBuilding].name}</strong> — kliknij puste pole, aby zbudować.
          </p>
        ) : (
          <p className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-800 bg-slate-950/30 px-3 py-2.5 text-[11px] text-slate-500">
            <Building2 size={13} /> Wybierz budynek, a potem puste pole. Kliknij obiekt, aby zobaczyć szczegóły.
          </p>
        )}
      </div>
    </section>
  )
}
