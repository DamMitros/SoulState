import { Activity, BookOpen, Cpu, Eye, Heart, Leaf, RotateCcw, Users, Zap } from 'lucide-react'

interface TopBarProps {
  day: number
  resources: number
  balance: number
  population: number
  populationCapacity: number
  homelessPopulation: number
  humanity: number
  humanityChange: number
  naturalists: number
  naturalistsChange: number
  innovators: number
  innovatorsChange: number
  aiSignal: number
  aiSignalChange: number
  onInfo: (type: 'rules' | 'transparency') => void
  onNewGame: () => void
}

const deltaText = (value: number) => value > 0 ? `+${value}` : `${value}`

function CompactStat({ shortLabel, longLabel, midLabel, value, change, icon: Icon, tone, valueTone }: {
  shortLabel: string
  longLabel: string
  midLabel?: string
  value: string
  change?: number
  icon: typeof Heart
  tone: string
  valueTone?: string
}) {
  const labelBreaksAtLarge = shortLabel === 'CZŁ'
  const labelBreaksAtLg = labelBreaksAtLarge || shortLabel === 'NAT' || shortLabel === 'INN'
  return (
    <div className="top-stat hud-glass" title={`${longLabel}: ${value}${change === undefined ? '' : ` · prognoza ${deltaText(change)} w następnej turze`}`}>
      <Icon size={13} className={`shrink-0 ${tone}`} />
      <span className={`top-stat-label ${labelBreaksAtLg ? 'inline lg:hidden' : 'inline xl:hidden'}`}>{shortLabel}</span>
      {labelBreaksAtLarge && midLabel && <span className="top-stat-label hidden lg:inline 2xl:hidden">{midLabel}</span>}
      <span className={`top-stat-label hidden ${labelBreaksAtLarge ? '2xl:inline' : labelBreaksAtLg ? 'lg:inline' : 'xl:inline'}`}>{longLabel}</span>
      <strong className={`top-stat-value ${valueTone ?? ''}`}>{value}</strong>
      {change !== undefined && <span className={`top-stat-change ${change > 0 ? 'text-emerald-300' : change < 0 ? 'text-rose-300' : 'text-slate-600'}`}>{deltaText(change)}</span>}
    </div>
  )
}

export default function TopBar({
  day,
  resources,
  balance,
  population,
  populationCapacity,
  homelessPopulation,
  humanity,
  humanityChange,
  naturalists,
  naturalistsChange,
  innovators,
  innovatorsChange,
  aiSignal,
  aiSignalChange,
  onInfo,
  onNewGame,
}: TopBarProps) {
  return (
    <header className="top-bar z-30 flex h-[52px] shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-5">
      <div className="flex shrink-0 items-center gap-2">
        <span className="core-emblem grid size-8 shrink-0 place-items-center">
          <svg width="25" height="25" viewBox="0 0 25 25" fill="none" aria-hidden="true">
            <path d="M12.5 1.8 22.7 7.7v9.6l-10.2 5.9L2.3 17.3V7.7L12.5 1.8Z" stroke="currentColor" strokeWidth="1.1" />
            <path d="m12.5 6.1 5.1 3v5.9l-5.1 3-5.1-3V9.1l5.1-3Z" stroke="currentColor" strokeWidth="1" />
            <circle cx="12.5" cy="12" r="1.5" fill="currentColor" />
          </svg>
        </span>
        <div className="leading-tight">
          <h1 className="font-cinzel text-[12px] font-bold uppercase tracking-[0.12em] text-[#f4f1ea] sm:text-sm">SoulState</h1>
          <p className="text-[8px] text-slate-500 sm:text-[9px]">OSTATNI BASTION</p>
        </div>
        <span className="top-day ml-1 whitespace-nowrap rounded-md border border-white/[0.09] bg-white/[0.035] px-2 py-1 text-[10px] font-semibold text-slate-300">
          Dzień {day}<span className="text-slate-600"> / 30</span>
        </span>
      </div>

      <div className="top-stats flex min-w-0 flex-1 items-center justify-center gap-1 sm:gap-1.5">
        <CompactStat shortLabel="ZAS" longLabel="Zasoby" value={`${Math.floor(resources)}`} change={balance} icon={Zap} tone="text-[#f5b841]" />
        <CompactStat shortLabel="MIESZ" longLabel="Mieszkańcy" value={`${population}/${populationCapacity}`} icon={Users} tone={homelessPopulation > 0 ? 'text-[#f5b841]' : 'text-slate-300'} />
        <CompactStat shortLabel="CZŁ" midLabel="Ludzkość" longLabel="Człowieczeństwo" value={`${humanity}%`} change={humanityChange} icon={Heart} tone="text-[#4ef2e8]" />
        <CompactStat shortLabel="NAT" longLabel="Natura" value={`${naturalists}%`} change={naturalistsChange} icon={Leaf} tone="text-[#4ade80]" />
        <CompactStat shortLabel="INN" longLabel="Innowacja" value={`${innovators}%`} change={innovatorsChange} icon={Cpu} tone="text-[#f5b841]" />
        <CompactStat shortLabel="AI" longLabel="Wpływ AI" value={`${aiSignal}%`} change={aiSignalChange} icon={Activity} tone="text-[#c084fc]" valueTone="text-[#c084fc]" />
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button className="top-action" title="Zasady Gry" aria-label="Zasady Gry" onClick={() => onInfo('rules')}><BookOpen size={14} /><span>Zasady Gry</span></button>
        <button className="top-action" title="Transparentność AI" aria-label="Transparentność AI" onClick={() => onInfo('transparency')}><Eye size={14} /><span>Transparentność AI</span></button>
        <button className="top-action top-action-new" title="Nowa Gra" aria-label="Nowa Gra" onClick={onNewGame}><RotateCcw size={14} /><span>Nowa Gra</span></button>
      </div>
    </header>
  )
}
