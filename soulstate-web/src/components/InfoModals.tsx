import { useEffect } from 'react'
import { BookOpen, Cpu, Heart, Leaf, ShieldCheck, X } from 'lucide-react'
import { BUILDABLE_BUILDINGS } from '../constants/gameData'

export type InfoModalType = 'rules' | 'transparency'

interface InfoModalsProps {
  type: InfoModalType | null
  onClose: () => void
}

export default function InfoModals({ type, onClose }: InfoModalsProps) {
  useEffect(() => {
    if (!type) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [type, onClose])

  if (!type) return null

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="info-title" className="glass-panel modal-card max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border-slate-700/80 p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl border border-emerald-300/15 bg-emerald-400/[0.07] text-emerald-300">{type === 'rules' ? <BookOpen size={19} /> : <Cpu size={19} />}</span>
            <div><p className="eyebrow">{type === 'rules' ? 'Instrukcja operacyjna' : 'Raport odpowiedzialności'}</p><h2 id="info-title" className="mt-1 text-lg font-semibold text-slate-100">{type === 'rules' ? 'Zasady Gry' : 'Transparentność AI'}</h2></div>
          </div>
          <button className="icon-button" aria-label="Zamknij" onClick={onClose}><X size={17} /></button>
        </div>

        {type === 'rules' ? (
          <div className="mt-5 space-y-4 text-[12px] leading-5 text-slate-400">
            <div className="rounded-xl border border-emerald-300/15 bg-emerald-400/[0.04] p-4">
              <h3 className="flex items-center gap-2 font-semibold text-emerald-200"><Heart size={14} /> Cel: przetrwać 30 dni</h3>
              <p className="mt-2">Jako Burmistrz ostatniego wolnego miasta utrzymaj co najmniej 1 mieszkańca, dodatnie zasoby i poparcie obu frakcji oraz minimum 50% Człowieczeństwa. Ratusz w centrum jest niezniszczalny i co turę zapewnia +5 zasobów oraz +1% Człowieczeństwa.</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-200">Budynki i ekonomia</h3>
              <p className="mt-1">Wybierz kartę budynku, a następnie puste pole na mapie. Każdy mieszkaniec zużywa 1 zasób dziennie. Zainfekowany budynek nie produkuje i dodatkowo kosztuje 5 zasobów na turę. Oczyszczenie kosztuje 15, a rozbiórka zwraca połowę faktycznie zapłaconego kosztu.</p>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {Object.values(BUILDABLE_BUILDINGS).map((building) => <li key={building.id} className="rounded-lg border border-slate-800 bg-slate-950/40 px-2.5 py-2"><strong className="text-slate-300">{building.name}</strong><span className="text-slate-500"> · koszt {building.cost} · {building.workers} prac.</span><span className="block text-[10px] text-slate-600">{building.description}</span></li>)}
              </ul>
            </div>
            <div className="rounded-xl border border-amber-300/15 bg-amber-400/[0.04] p-4">
              <h3 className="font-semibold text-amber-200">Mieszkania i bezdomność</h3>
              <p className="mt-1">Cztery domy początkowe wokół Ratusza mieszczą łącznie 20 osób. Każdy kolejny Dom Mieszkalny kosztuje 10 zasobów i zwiększa pojemność o 5 miejsc. Rozbiórka nie usuwa mieszkańców: osoby ponad pojemność stają się bezdomne. Każda zużywa dodatkowo 1 zasób na turę, a za każde rozpoczęte 5 osób bezdomnych Człowieczeństwo i poparcie każdej frakcji spadają o 1 p.p. na turę.</p>
            </div>
            <div className="rounded-xl border border-violet-300/15 bg-violet-400/[0.04] p-4">
              <h3 className="flex items-center gap-2 font-semibold text-violet-200"><ShieldCheck size={14} /> Rada Etyki i Nadzoru</h3>
              <p className="mt-1">Każdy budynek AI w jednym z 8 sąsiednich pól nie nakłada kar na Człowieczeństwo ani Naturalistów, a jego wkład do Sygnału AI jest o połowę mniejszy. Strefa Offline chroni sąsiednie pola przed infekcją.</p>
            </div>
            <div>
              <h3 className="flex items-center gap-2 font-semibold text-slate-200"><Leaf size={14} /> Fale i kryzysy</h3>
              <p className="mt-1">Co kilka dni przy bramach pojawią się ocaleni. Przyjęcie wszystkich podnosi morale, lecz niesie 35% ryzyka sabotażysty. Skan AI wymaga budynku AI. Kryzysy moralne pojawiają się w dniach 4, 8, 12, 16, 20, 24 i 28.</p>
            </div>
            <p className="rounded-lg border border-rose-400/10 bg-rose-400/[0.03] p-3 text-rose-200/80">Porażka następuje przy utracie zasobów, mieszkańców, poparcia frakcji lub Człowieczeństwa; także gdy ponad połowa budynków zostanie zainfekowana. Przetrwanie z Człowieczeństwem poniżej 50% oznacza porażkę.</p>
          </div>
        ) : (
          <div className="mt-5 space-y-4 text-[12px] leading-5 text-slate-400">
            <p className="rounded-xl border border-slate-700/70 bg-slate-950/45 p-4">Poniżej znajduje się dokładny podział prac przy tworzeniu SoulState między mną a narzędziami AI.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-300/15 bg-emerald-400/[0.04] p-4">
                <h3 className="font-semibold text-emerald-200">Autor projektu</h3>
                <p className="mt-2">Idea i założenia gry, projekt reguł i mechanik, konstrukcja wyborów moralnych, dobór stosu technologicznego oraz ostateczne decyzje projektowe i weryfikacja działania systemu.</p>
              </div>
              <div className="rounded-xl border border-cyan-300/15 bg-cyan-400/[0.04] p-4">
                <h3 className="font-semibold text-cyan-200">Wsparcie AI</h3>
                <p className="mt-2">Generowanie kodu źródłowego aplikacji na podstawie moich wytycznych, redakcja opisów kryzysów moralnych oraz konsultacje balansu liczbowego.</p>
              </div>
            </div>
            <p className="text-[10px] text-slate-600">Moduł informacyjny opisuje deklarowany podział pracy; nie oznacza autonomicznego podejmowania decyzji przez system w grze.</p>
          </div>
        )}
        <div className="mt-6 flex justify-end"><button className="subtle-button" onClick={onClose}>Rozumiem</button></div>
      </section>
    </div>
  )
}
