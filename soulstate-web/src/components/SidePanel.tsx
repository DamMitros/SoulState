import { ArrowRight, PanelRightClose, PanelRightOpen, ScrollText } from 'lucide-react'
import CityInspector from './CityInspector'
import type { GameState } from '../types/game'

interface SidePanelProps {
  state: GameState
  selectedIndex: number | null
  isOpen: boolean
  hasUnreadLog: boolean
  disabled: boolean
  balance: number
  onToggle: () => void
  onNextDay: () => void
  onClean: (index: number) => void
  onDemolish: (index: number) => void
}

const logTone = (entry: string) => {
  if (/poraż|upad|zainfek|utracono|zamknięto|zamkn/i.test(entry)) return 'text-rose-300/80'
  if (/zwycięstwo|przyjęto|oczyszczono|wzniesiono|sabotażysta porzucił/i.test(entry)) return 'text-emerald-200/80'
  if (/kryzys|fala|atak|bilans|bezdomn/i.test(entry)) return 'text-amber-100/70'
  return 'text-slate-400'
}

export default function SidePanel({
  state,
  selectedIndex,
  isOpen,
  hasUnreadLog,
  disabled,
  balance,
  onToggle,
  onNextDay,
  onClean,
  onDemolish,
}: SidePanelProps) {
  if (!isOpen) {
    return (
      <div className="side-panel-closed shrink-0">
        <button
          type="button"
          className="side-toggle side-toggle-closed"
          aria-label="Pokaż panel [L]"
          title="Pokaż panel [L]"
          onClick={onToggle}
        >
          {hasUnreadLog && <span className="notification-pulse" />}
          <PanelRightOpen size={16} />
          <kbd>L</kbd>
        </button>
      </div>
    )
  }

  return (
    <aside className="side-panel glass-panel flex h-full w-80 shrink-0 flex-col overflow-hidden border-y-0 border-r-0">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-800/70 px-3 py-2">
        <div>
          <p className="eyebrow">Centrum dowodzenia</p>
          <h2 className="mt-0.5 text-xs font-semibold text-slate-200">Panel miasta</h2>
        </div>
        <button type="button" className="side-toggle" aria-label="Ukryj panel [L]" title="Ukryj panel [L]" onClick={onToggle}>
          <PanelRightClose size={15} /><kbd>L</kbd>
        </button>
      </div>

      <div className="shrink-0 p-2.5">
        <CityInspector state={state} selectedIndex={selectedIndex} disabled={disabled} onClean={onClean} onDemolish={onDemolish} />
      </div>

      <section className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between border-y border-slate-800/60 px-3 py-2">
          <h3 className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-200"><ScrollText size={13} className="text-emerald-300" /> Log Zdarzeń Miasta</h3>
          <span className="text-[9px] text-slate-600">{state.logs.length} wpisów</span>
        </div>
        <div className="event-log min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
          {state.logs.map((entry, index) => (
            <div key={`${entry}-${index}`} className="flex gap-2 rounded-lg border border-slate-800/50 bg-slate-950/25 p-2">
              <span className={`mt-1 size-1.5 shrink-0 rounded-full ${index === 0 ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,.55)]' : 'bg-slate-700'}`} />
              <p className={`text-[9px] leading-[1.5] ${logTone(entry)}`}>{entry}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="shrink-0 border-t border-slate-800/70 p-3">
        <button type="button" onClick={onNextDay} disabled={disabled} className="next-day-button w-full">
          <span><span className="block text-xs font-bold tracking-[0.12em]">NASTĘPNY DZIEŃ</span><span className="mt-0.5 block text-[9px] font-medium text-emerald-950/65">Bilans: {balance >= 0 ? '+' : ''}{balance} zasobów</span></span>
          <ArrowRight size={17} />
        </button>
      </div>
    </aside>
  )
}
