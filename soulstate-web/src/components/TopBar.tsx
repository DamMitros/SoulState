import { Activity, BookOpen, Cpu, Eye, Heart, Leaf, RotateCcw, ShieldAlert, Users, Zap } from 'lucide-react'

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

function CompactStat({ label, value, change, icon: Icon, tone }: {
  label: string
  value: string
  change?: number
  icon: typeof Heart
  tone: string
}) {
  return (
    <div className="top-stat" title={`${label}: ${value}${change === undefined ? '' : ` · prognoza ${deltaText(change)} w następnej turze`}`}>
      <Icon size={13} className={`shrink-0 ${tone}`} />
      <span className="top-stat-label">{label}</span>
      <strong className="top-stat-value">{value}</strong>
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
    <header className="top-bar glass-panel z-30 flex h-[52px] shrink-0 items-center gap-2 border-x-0 border-t-0 px-2 sm:gap-3 sm:px-3">
      <div className="flex shrink-0 items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
          <ShieldAlert size={17} />
        </span>
        <div className="leading-tight">
          <h1 className="text-[12px] font-bold tracking-tight text-slate-100 sm:text-sm">SoulState</h1>
          <p className="text-[8px] text-slate-500 sm:text-[9px]">OSTATNI BASTION</p>
        </div>
        <span className="top-day ml-1 whitespace-nowrap rounded-md border border-slate-700/70 bg-slate-950/60 px-2 py-1 text-[10px] font-semibold text-slate-300">
          {day}<span className="text-slate-600"> / 30</span>
        </span>
      </div>

      <div className="top-stats flex min-w-0 flex-1 items-center justify-center gap-1 sm:gap-1.5">
        <CompactStat label="ZAS" value={`${Math.floor(resources)}`} change={balance} icon={Zap} tone={balance >= 0 ? 'text-amber-300' : 'text-rose-300'} />
        <CompactStat label="MIESZ" value={`${population}/${populationCapacity}`} icon={Users} tone={homelessPopulation > 0 ? 'text-amber-300' : 'text-slate-300'} />
        <CompactStat label="CZŁ" value={`${humanity}%`} change={humanityChange} icon={Heart} tone="text-emerald-300" />
        <CompactStat label="NAT" value={`${naturalists}%`} change={naturalistsChange} icon={Leaf} tone="text-emerald-300" />
        <CompactStat label="INN" value={`${innovators}%`} change={innovatorsChange} icon={Cpu} tone="text-cyan-300" />
        <CompactStat label="AI" value={`${aiSignal}%`} change={aiSignalChange} icon={Activity} tone="text-rose-300" />
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button className="top-action" title="Zasady Gry" aria-label="Zasady Gry" onClick={() => onInfo('rules')}><BookOpen size={14} /><span>Zasady</span></button>
        <button className="top-action" title="Transparentność AI" aria-label="Transparentność AI" onClick={() => onInfo('transparency')}><Eye size={14} /><span>AI</span></button>
        <button className="top-action top-action-new" title="Nowa Gra" aria-label="Nowa Gra" onClick={onNewGame}><RotateCcw size={14} /><span>Nowa</span></button>
      </div>
    </header>
  )
}
