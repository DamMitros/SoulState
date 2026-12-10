import { useState } from 'react'
import { Factory, HeartHandshake, House, Landmark, LockKeyhole, Shield, Sparkles, Sprout, Zap } from 'lucide-react'
import { BUILDINGS } from '../constants/gameData'
import { isAdjacent } from '../engine/gameEngine'
import type { BuildingId, GameState } from '../types/game'

const iconByBuilding: Record<BuildingId, typeof Landmark> = {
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
  selectedBuilding: Exclude<BuildingId, 'townHall'> | null
  dockOpen: boolean
  disabled: boolean
  onSelectCell: (index: number) => void
}

export default function CityGrid({ state, selectedBuilding, dockOpen, disabled, onSelectCell }: CityGridProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const hoveredCell = hoveredIndex === null ? null : state.grid[hoveredIndex]
  const councilCenter = hoveredCell?.buildingId === 'ethicsCouncil' ? hoveredCell : null
  const placementCenter = hoveredCell && selectedBuilding === 'ethicsCouncil' && !hoveredCell.buildingId ? hoveredCell : null
  const center = councilCenter ?? placementCenter

  return (
    <div
      className="city-grid-frame grid aspect-square shrink-0 grid-cols-7 gap-1.5 rounded-2xl border border-slate-800/80 bg-slate-950/60 p-2 transition-all duration-200 sm:gap-2 sm:p-3"
      data-dock-open={dockOpen}
    >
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
              'relative grid min-h-0 min-w-0 place-items-center overflow-hidden rounded-lg border transition-all duration-150',
              buildingId ? toneByBuilding[buildingId] : 'border-slate-800/70 bg-slate-900/60 text-slate-700 hover:border-emerald-400/45 hover:bg-emerald-400/[0.06] hover:text-emerald-300',
              highlighted ? 'border-violet-300/70 bg-violet-400/10 shadow-[0_0_20px_rgba(167,139,250,0.12)]' : '',
              regulated && !highlighted ? 'ring-1 ring-violet-400/35' : '',
              cell.infected ? 'border-rose-400/80 bg-rose-500/15 text-rose-300' : '',
              isHall ? 'shadow-[0_0_22px_rgba(251,191,36,0.1)]' : '',
              disabled ? 'cursor-default' : 'cursor-pointer',
            ].join(' ')}
          >
            {Icon ? <Icon className="size-[45%] min-h-3 min-w-3 sm:min-h-4 sm:min-w-4" strokeWidth={1.7} /> : <span className="text-lg text-slate-700/70">·</span>}
            <span className="absolute bottom-0.5 left-0.5 text-[6px] font-medium text-slate-500/70 sm:bottom-1 sm:left-1 sm:text-[7px]">{cell.x + 1}.{cell.y + 1}</span>
            {cell.infected && <span className="absolute right-0.5 top-0.5 flex size-2.5 items-center justify-center rounded-full bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,.7)] sm:right-1 sm:top-1 sm:size-3"><Sparkles size={8} /></span>}
            {regulated && <span className="absolute left-0.5 top-0.5 size-1.5 rounded-full bg-violet-300 shadow-[0_0_7px_rgba(196,181,253,.8)]" />}
            {isHall && <span className="absolute -bottom-0.5 right-0.5"><Landmark size={9} /></span>}
          </button>
        )
      })}
    </div>
  )
}
