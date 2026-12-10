import { Activity, Heart, Cpu, Users, Leaf, ShieldAlert, BookOpen, Eye, RotateCcw, Zap } from 'lucide-react'

interface TopBarProps {
  day: number
  resources: number
  balance: number
  population: number
  populationCapacity: number
  homelessPopulation: number
  humanity: number
  naturalists: number
  innovators: number
  aiSignal: number
  onInfo: (type: 'rules' | 'transparency') => void
  onNewGame: () => void
}

const Metric = ({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  detail?: string
  icon: typeof Heart
  tone: string
}) => (
  <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-800/80 bg-slate-950/45 px-3 py-2.5">
    <span className={`grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.04] ${tone}`}>
      <Icon size={16} />
    </span>
    <span className="min-w-0">
      <span className="block truncate text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">{label}</span>
      <span className="block whitespace-nowrap text-sm font-semibold text-slate-100">{value}</span>
      {detail && <span className="block whitespace-nowrap text-[10px] text-slate-500">{detail}</span>}
    </span>
  </div>
)

const StatBar = ({ value, color }: { value: number; color: string }) => (
  <span className="mt-1 block h-1 w-full overflow-hidden rounded-full bg-slate-800">
    <span className={`block h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
  </span>
)

export default function TopBar(props: TopBarProps) {
  const { day, resources, balance, population, populationCapacity, homelessPopulation, humanity, naturalists, innovators, aiSignal, onInfo, onNewGame } = props
  const progressMetric = (label: string, value: number, Icon: typeof Heart, tone: string, color: string) => (
    <div className="min-w-[92px] rounded-xl border border-slate-800/80 bg-slate-950/45 px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
          <Icon size={13} className={tone} />{label}
        </span>
        <span className="text-xs font-semibold text-slate-100">{value}%</span>
      </div>
      <StatBar value={value} color={color} />
    </div>
  )

  return (
    <header className="glass-panel sticky top-3 z-30 mx-auto w-full max-w-[1500px] rounded-2xl px-3 py-3 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-[220px] items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
            <ShieldAlert size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-100">SoulState</h1>
              <span className="rounded-full border border-emerald-400/15 bg-emerald-400/5 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-emerald-300">Ostatni Bastion</span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">Raport sytuacyjny · Dzień <span className="font-semibold text-slate-300">{day}</span><span className="text-slate-600"> / 30</span></p>
          </div>
        </div>

        <div className="flex flex-1 flex-wrap justify-end gap-2">
          <Metric label="Zasoby" value={`${Math.floor(resources)}`} detail={`${balance >= 0 ? '+' : ''}${balance} / następny dzień`} icon={Zap} tone={balance >= 0 ? 'text-amber-300' : 'text-rose-400'} />
          <Metric label="Mieszkańcy" value={`${population}`} detail={`${populationCapacity} miejsc · ${homelessPopulation} bezdomnych`} icon={Users} tone="text-slate-300" />
          {progressMetric('Człowieczeństwo', humanity, Heart, 'text-emerald-300', 'bg-emerald-400')}
          {progressMetric('Naturaliści', naturalists, Leaf, 'text-emerald-300', 'bg-emerald-400')}
          {progressMetric('Innowacyjni', innovators, Cpu, 'text-cyan-300', 'bg-cyan-400')}
          {progressMetric('Sygnał AI', aiSignal, Activity, 'text-rose-300', 'bg-rose-400')}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-3">
        <p className="hidden items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-slate-600 sm:flex">
          <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" /> Ostatnie wolne miasto · Strefa 07
        </p>
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="subtle-button" onClick={() => onInfo('rules')}><BookOpen size={14} /> Zasady Gry</button>
          <button className="subtle-button" onClick={() => onInfo('transparency')}><Eye size={14} /> Transparentność AI</button>
          <button className="subtle-button text-rose-300 hover:border-rose-400/30 hover:bg-rose-400/5" onClick={onNewGame}><RotateCcw size={14} /> Nowa Gra</button>
        </div>
      </div>
    </header>
  )
}
