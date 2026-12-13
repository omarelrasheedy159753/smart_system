import React from 'react'

// "Showing 1–8 of 20 bookings" + Previous / numbered pages / Next
export default function Pager({ page, label }) {
  const { pages, current, from, to, total, onChange } = page
  const numbers = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - current) <= 1)
  return (
    <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
      <div>
        Showing <span className="font-semibold text-slate-800">{from}–{to}</span> of <span className="font-semibold text-slate-800">{total}</span> {label}
      </div>
      <div className="flex items-center gap-1">
        <button disabled={current <= 1} onClick={() => onChange(current - 1)} className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium disabled:opacity-40">Previous</button>
        {numbers.map((n, i) => (
          <React.Fragment key={n}>
            {i > 0 && n - numbers[i - 1] > 1 && <span className="px-1 text-slate-400">...</span>}
            <button onClick={() => onChange(n)} className={`w-8 h-8 rounded-lg font-semibold flex items-center justify-center ${n === current ? 'bg-blue-600 text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{n}</button>
          </React.Fragment>
        ))}
        <button disabled={current >= pages} onClick={() => onChange(current + 1)} className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium disabled:opacity-40">Next</button>
      </div>
    </div>
  )
}
