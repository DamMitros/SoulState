import { RotateCcw, ShieldAlert } from 'lucide-react'

interface ConfirmModalProps {
  onCancel: () => void
  onConfirm: () => void
}

export default function ConfirmModal({ onCancel, onConfirm }: ConfirmModalProps) {
  return (
    <div
      className="modal-backdrop modal-backdrop-top"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-game-title"
        aria-describedby="new-game-description"
        className="glass-panel modal-card w-full max-w-md overflow-hidden rounded-2xl border-slate-700/80"
      >
        <div className="h-1 bg-gradient-to-r from-amber-400 via-rose-400 to-rose-500" />
        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-amber-300/20 bg-amber-400/10 text-amber-200">
              <ShieldAlert size={19} />
            </span>
            <div>
              <p className="eyebrow">Potwierdzenie decyzji</p>
              <h2 id="new-game-title" className="mt-1 text-lg font-semibold text-slate-100">Rozpocząć nową grę?</h2>
            </div>
          </div>
          <p id="new-game-description" className="mt-4 rounded-xl border border-slate-700/70 bg-slate-950/45 p-3 text-xs leading-5 text-slate-400">
            Bieżąca kampania i jej zapis zostaną zastąpione nowym stanem początkowym.
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button className="subtle-button" onClick={onCancel}>Wróć do gry</button>
            <button
              className="subtle-button border-rose-400/25 bg-rose-400/10 text-rose-200 hover:bg-rose-400/15"
              onClick={onConfirm}
            >
              <RotateCcw size={14} /> Rozpocznij od nowa
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
