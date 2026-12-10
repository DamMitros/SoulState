import { ArrowDown, Users } from 'lucide-react'

export default function WaveBanner({ count }: { count: number }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300/15 bg-emerald-400/[0.05] px-3 py-2.5">
      <span className="flex items-center gap-2 text-[11px] text-emerald-100/90"><Users size={14} className="text-emerald-300" /> <strong>Fala ocaleńców</strong><span className="text-emerald-100/55">· {count} osób u bram</span></span>
      <ArrowDown size={14} className="text-emerald-300/70" />
    </div>
  )
}
