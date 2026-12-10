import { Cpu, HeartHandshake, ShieldAlert, Users, X } from 'lucide-react'
import { MORAL_CRISES } from '../constants/gameData'
import type { PendingEvent, RefugeeDecision } from '../types/game'

interface EventModalProps {
  event: PendingEvent
  hasAiBuilding: boolean
  onWaveDecision: (decision: RefugeeDecision) => void
  onCrisisDecision: (choiceIndex: 0 | 1) => void
}

export default function EventModal({ event, hasAiBuilding, onWaveDecision, onCrisisDecision }: EventModalProps) {
  const isWave = event.kind === 'wave'
  const crisis = !isWave ? MORAL_CRISES.find((item) => item.id === event.crisisId) : null
  if (!isWave && !crisis) return null

  return (
    <div className="modal-backdrop">
      <section role="dialog" aria-modal="true" aria-labelledby="event-title" className="glass-panel modal-card story-modal w-full max-w-xl overflow-hidden rounded-2xl border-slate-700/80">
        <div className={`h-1 w-full ${isWave ? 'bg-gradient-to-r from-emerald-500 via-emerald-300 to-cyan-400' : 'bg-gradient-to-r from-amber-400 via-rose-400 to-violet-400'}`} />
        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className={`grid size-11 place-items-center rounded-xl border ${isWave ? 'border-emerald-300/20 bg-emerald-400/10 text-emerald-300' : 'border-amber-300/20 bg-amber-400/10 text-amber-200'}`}>
                {isWave ? <Users size={20} /> : <HeartHandshake size={20} />}
              </span>
              <div>
                <p className="eyebrow">{isWave ? 'Zdarzenie przy bramie' : `Kryzys moralny · Dzień ${event.id.split('-')[1]}`}</p>
                <h2 id="event-title" className="story-modal-title mt-1 text-lg font-semibold text-slate-100">{isWave ? 'Fala ocaleńców' : crisis!.title}</h2>
              </div>
            </div>
            <span className="rounded-lg border border-rose-400/15 bg-rose-400/[0.06] px-2 py-1 text-[9px] uppercase tracking-wider text-rose-300"><ShieldAlert size={11} className="mr-1 inline" /> Wymagana decyzja</span>
          </div>

          {isWave ? (
            <>
              <div className="my-5 rounded-xl border border-slate-700/70 bg-slate-950/45 p-4">
                <p className="story-modal-copy text-sm leading-6 text-slate-300">Pod bramą czeka <strong className="text-emerald-200">{event.count} osób</strong>, które uciekły z Dzikiej Strefy. Wśród nich może ukrywać się sabotażysta.</p>
                <p className="mt-2 text-[11px] leading-5 text-slate-500">Twoja decyzja określi, czy miasto postawi na azyl, algorytmiczną selekcję czy izolację.</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <button className="choice-card border-emerald-400/20 hover:border-emerald-300/50 hover:bg-emerald-400/[0.06]" onClick={() => onWaveDecision('accept')}>
                  <HeartHandshake size={17} className="text-emerald-300" />
                  <strong>Przyjmij wszystkich</strong>
                  <span>+{event.count} osób · +6% człowieczeństwa · 35% ryzyka sabotażu</span>
                </button>
                <button className="choice-card border-cyan-400/20 hover:border-cyan-300/50 hover:bg-cyan-400/[0.06] disabled:cursor-not-allowed disabled:opacity-35" onClick={() => onWaveDecision('scan')} disabled={!hasAiBuilding}>
                  <Cpu size={17} className="text-cyan-300" />
                  <strong>Skan predykcyjny AI</strong>
                  <span>{hasAiBuilding ? `+${Math.ceil(event.count / 2)} osób · bez ryzyka · −8% człowieczeństwa` : 'Wymaga budynku AI'}</span>
                </button>
                <button className="choice-card border-rose-400/20 hover:border-rose-300/50 hover:bg-rose-400/[0.06]" onClick={() => onWaveDecision('close')}>
                  <X size={17} className="text-rose-300" />
                  <strong>Zamknij bramy</strong>
                  <span>Bez nowych mieszkańców · −12% człowieczeństwa</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="my-5 rounded-xl border border-slate-700/70 bg-slate-950/45 p-4">
                <p className="story-modal-copy text-sm leading-6 text-slate-300">{crisis!.story}</p>
                <p className="mt-3 inline-flex rounded-full border border-amber-300/15 bg-amber-300/[0.06] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-200">{crisis!.right}</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {crisis!.choices.map((choice, index) => (
                  <button key={choice.label} className="choice-card min-h-[130px] border-slate-700/80 hover:border-emerald-300/40 hover:bg-emerald-400/[0.04]" onClick={() => onCrisisDecision(index as 0 | 1)}>
                    <span className="flex w-full items-center justify-between gap-2">
                      <strong>{choice.label}</strong><span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] text-slate-400">Decyzja {index + 1}</span>
                    </span>
                    <span>{choice.description}</span>
                    <span className="mt-1 flex flex-wrap gap-x-2 text-[9px] font-semibold text-slate-400">
                      {Object.entries(choice.effects).map(([name, value]) => <span key={name}>{name === 'resources' ? 'Zas.' : name === 'humanity' ? 'Czł.' : name === 'naturalists' ? 'Nat.' : 'Inn.'} {value! > 0 ? '+' : ''}{value}</span>)}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
