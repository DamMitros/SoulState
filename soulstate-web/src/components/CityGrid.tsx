import { useState } from 'react'
import { Factory, HeartHandshake, House, Landmark, LockKeyhole, Shield, Sparkles, Sprout, Zap } from 'lucide-react'
import { BUILDINGS, GRID_SIZE } from '../constants/gameData'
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

const conduitTone: Record<BuildingId, string> = {
  townHall: '#f5b841',
  residentialHouse: '#f5b841',
  urbanFarm: '#4ade80',
  humanRightsAgora: '#4ef2e8',
  automatedGreenhouse: '#4ef2e8',
  computeCore: '#c084fc',
  ethicsCouncil: '#c084fc',
  offlineZone: '#4ef2e8',
}

interface CityGridProps {
  state: GameState
  selectedBuilding: Exclude<BuildingId, 'townHall'> | null
  dockOpen: boolean
  isometric: boolean
  disabled: boolean
  onSelectCell: (index: number, point: { x: number; y: number }) => void
}

export default function CityGrid({ state, selectedBuilding, dockOpen, isometric, disabled, onSelectCell }: CityGridProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const hoveredCell = hoveredIndex === null ? null : state.grid[hoveredIndex]
  const councilCenter = hoveredCell?.buildingId === 'ethicsCouncil' ? hoveredCell : null
  const placementCenter = hoveredCell && selectedBuilding === 'ethicsCouncil' && !hoveredCell.buildingId ? hoveredCell : null
  const center = councilCenter ?? placementCenter

  return (
    <div className="city-grid-shell relative grid aspect-square shrink-0 place-items-center transition-all duration-200" data-dock-open={dockOpen}>
      <div className={`city-grid-frame ${isometric ? 'city-grid-frame-iso' : 'city-grid-frame-flat'}`}>
        <svg className="city-conduits" viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`} preserveAspectRatio="none" aria-hidden="true">
          {state.grid.map((cell) => {
            if (!cell.buildingId || cell.buildingId === 'townHall') return null
            return (
              <line
                key={`${cell.x}-${cell.y}`}
                className="conduit-line"
                x1={GRID_SIZE / 2}
                y1={GRID_SIZE / 2}
                x2={cell.x + 0.5}
                y2={cell.y + 0.5}
                stroke={cell.infected ? '#ff2e55' : conduitTone[cell.buildingId]}
              />
            )
          })}
        </svg>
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
              onClick={(event) => onSelectCell(index, { x: event.clientX, y: event.clientY })}
              disabled={disabled}
              className={[
                'city-tile relative grid min-h-0 min-w-0 place-items-center rounded-md border transition-all duration-200',
                buildingId ? toneByBuilding[buildingId] : 'border-white/[0.07] bg-[#0a0c10]/80 text-slate-700 hover:border-[#4ef2e8]/55 hover:bg-[#4ef2e8]/[0.08] hover:text-[#4ef2e8]',
                highlighted ? 'border-violet-300/70 bg-violet-400/10 shadow-[0_0_20px_rgba(192,132,252,0.2)]' : '',
                regulated && !highlighted ? 'ring-1 ring-violet-400/35' : '',
                cell.infected ? 'border-rose-400/80 bg-rose-500/15 text-rose-300' : '',
                isHall ? 'city-core-tile' : '',
                disabled ? 'cursor-default' : 'cursor-pointer',
              ].join(' ')}
            >
              {Icon ? <Icon className={`building-glyph size-[43%] min-h-3 min-w-3 sm:min-h-4 sm:min-w-4 ${isHall ? 'core-glyph' : ''}`} strokeWidth={1.7} /> : <span className="text-lg text-slate-700/70">·</span>}
              <span className="tile-coordinate absolute bottom-0.5 left-0.5 text-[6px] font-medium text-slate-500/80 sm:bottom-1 sm:left-1 sm:text-[7px]">{String.fromCharCode(65 + cell.x)}{cell.y + 1}</span>
              {cell.infected && <span className="absolute right-0.5 top-0.5 flex size-2.5 items-center justify-center rounded-full bg-rose-500 text-white shadow-[0_0_10px_rgba(255,46,85,.7)] sm:right-1 sm:top-1 sm:size-3"><Sparkles size={8} /></span>}
              {regulated && <span className="absolute left-0.5 top-0.5 size-1.5 rounded-full bg-violet-300 shadow-[0_0_7px_rgba(192,132,252,.8)]" />}
              {isHall && <span className="absolute -bottom-0.5 right-0.5 text-amber-200"><Landmark size={9} /></span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
