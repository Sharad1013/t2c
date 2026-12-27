import { RESALE_TAG_FILTERS } from '../../utils/constants'

export default function ResaleTagFilterPills({ value, onChange }) {
  return (
    <div className="inline-flex items-center rounded-xl border border-white/10 bg-slate-950/60 p-1">
      {RESALE_TAG_FILTERS.map((opt) => {
        const active = value === opt.id
        const activeStyle =
          opt.id === 'sale'
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
            : opt.id === 'rent'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
              : 'bg-white/15 text-white border border-white/15 shadow-sm'

        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
              active
                ? activeStyle
                : 'border border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
