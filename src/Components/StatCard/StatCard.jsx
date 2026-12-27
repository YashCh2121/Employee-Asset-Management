import React from 'react'

const tones = {
  indigo: 'bg-indigo-50 text-brand',
  emerald: 'bg-emerald-50 text-accent-dark',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
  slate: 'bg-slate-100 text-slate-700',
}

function StatCard({ title, value, description, icon, tone = 'indigo' }) {
  return (
    <div className='flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm'>
      <div className='min-w-0'>
        <p className='text-sm font-medium text-slate-500'>{title}</p>
        <h2 className='mt-2 text-3xl font-bold text-ink'>{value}</h2>
        {description && <p className='mt-1 text-xs text-slate-500'>{description}</p>}
      </div>
      {icon && (
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl ${tones[tone]}`}>
          {icon}
        </div>
      )}
    </div>
  )
}

export default StatCard