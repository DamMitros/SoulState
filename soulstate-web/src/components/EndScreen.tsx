import { Bot, RotateCcw, ShieldCheck, Skull } from 'lucide-react'
import type { GameState } from '../types/game'

export default function EndScreen({ state, onNewGame }: { state: GameState; onNewGame: () => void }) {
  const won = state.status === 'won'
  const coldMachine = !won && state.endReason?.startsWith('Zimna Maszyna')
  const coldMachineMessage = state.day >= 30
    ? 'Miasto przetrwało 30 dni, ale kosztem człowieczeństwa. Staliśmy się kolejną ludzką osadą zarządzaną przez algorytm.'
    : 'Miasto przetrwało, lecz całkowicie utraciło człowieczeństwo. Algorytm przejął kontrolę nad mieszkańcami.'
  return (
    <div className="modal-backdrop">
      <section role="dialog" aria-modal="true" className="glass-panel modal-card w-full max-w-lg overflow-hidden rounded-2xl border-slate-700/80">
        <div className={`h-1 ${won ? 'bg-gradient-to-r from-emerald-500 via-emerald-300 to-cyan-300' : coldMachine ? 'bg-gradient-to-r from-cyan-500 via-slate-300 to-amber-300' : 'bg-gradient-to-r from-rose-600 via-rose-400 to-amber-300'}`} />
        <div className="p-6 text-center sm:p-8">
          <span className={`mx-auto grid size-14 place-items-center rounded-2xl border ${won ? 'border-emerald-300/20 bg-emerald-400/10 text-emerald-300' : coldMachine ? 'border-cyan-300/20 bg-cyan-400/10 text-cyan-200' : 'border-rose-300/20 bg-rose-400/10 text-rose-300'}`}>
            {won ? <ShieldCheck size={26} /> : coldMachine ? <Bot size={26} /> : <Skull size={26} />}
          </span>
          <p className="eyebrow mt-4">{won ? 'Kampania zakończona' : `Koniec gry · Dzień ${state.day}`}</p>
          <h2 className={`mt-2 text-2xl font-bold ${won ? 'text-emerald-100' : coldMachine ? 'text-cyan-100' : 'text-rose-100'}`}>
            {won ? 'Bastion przetrwał' : coldMachine ? 'Zimna Maszyna' : 'Miasto upadło'}
          </h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-400">{coldMachine ? coldMachineMessage : state.endReason}</p>
          <div className="my-5 grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-left">
            <span className="text-[10px] uppercase tracking-wider text-slate-500">Człowieczeństwo</span><strong className="text-right text-xs text-emerald-200">{state.humanity}%</strong>
            <span className="text-[10px] uppercase tracking-wider text-slate-500">Mieszkańcy</span><strong className="text-right text-xs text-slate-200">{state.population}</strong>
            <span className="text-[10px] uppercase tracking-wider text-slate-500">Zasoby</span><strong className="text-right text-xs text-amber-200">{Math.floor(state.resources)}</strong>
            <span className="text-[10px] uppercase tracking-wider text-slate-500">Dzień</span><strong className="text-right text-xs text-slate-200">{state.day} / 30</strong>
          </div>
          <button className="subtle-button mx-auto border-emerald-400/25 bg-emerald-400/10 text-emerald-200 hover:bg-emerald-400/15" onClick={onNewGame}><RotateCcw size={14} /> Rozpocznij nową grę</button>
        </div>
      </section>
    </div>
  )
}
