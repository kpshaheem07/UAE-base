import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { ymd, todayStr } from '../lib/dates'

const LABEL = { interview: 'Interview', task: 'Task', activity: 'Activity' }

export default function Calendar() {
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [sel, setSel] = useState(todayStr())
  const [items, setItems] = useState({})
  const [err, setErr] = useState(null)

  useEffect(() => {
    const from = ymd(month), to = ymd(new Date(month.getFullYear(), month.getMonth() + 1, 0))
    const q = (t, col, sel) => supabase.from(t).select(sel).is('deleted_at', null).gte(col, from).lte(col, to)
    Promise.all([
      q('interviews', 'interview_date', 'interview_date,start_time,position'),
      q('tasks', 'due_date', 'due_date,start_time,title,status'),
      q('activities', 'activity_date', 'activity_date,start_time,title,status')
    ]).then(([i, t, a]) => {
      const bad = i.error || t.error || a.error
      if (bad) return setErr(bad.message)
      const m = {}
      const put = (d, o) => { (m[d] ||= []).push(o) }
      i.data.forEach((r) => put(r.interview_date, { type: 'interview', text: r.position, time: r.start_time }))
      t.data.forEach((r) => put(r.due_date, { type: 'task', text: r.title, time: r.start_time, status: r.status }))
      a.data.forEach((r) => put(r.activity_date, { type: 'activity', text: r.title, time: r.start_time, status: r.status }))
      setErr(null); setItems(m)
    })
  }, [month])

  const lead = (month.getDay() + 6) % 7 // week starts Monday
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)]
  const dayStr = (n) => ymd(new Date(month.getFullYear(), month.getMonth(), n))
  const chosen = (items[sel] || []).slice().sort((a, b) => (a.time || '99').localeCompare(b.time || '99'))
  const shift = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1))

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{month.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</h1>
        <div className="flex gap-2">
          <button className="btn-ghost" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeft className="h-4 w-4" /></button>
          <button className="btn-ghost" aria-label="Next month" onClick={() => shift(1)}><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      {err && <p className="text-sm text-red-400">{err}</p>}
      <div className="card p-3">
        <div className="mb-2 grid grid-cols-7 text-center text-xs text-muted">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((n, i) => n === null ? <div key={i} /> : (
            <button key={i} onClick={() => setSel(dayStr(n))}
              className={`flex aspect-square flex-col items-center justify-center rounded-lg text-sm ${dayStr(n) === sel ? 'bg-sand text-ink' : dayStr(n) === todayStr() ? 'border border-sand' : 'hover:bg-line/40'}`}>
              {n}
              {items[dayStr(n)] && <span className={`mt-0.5 h-1.5 w-1.5 rounded-full ${dayStr(n) === sel ? 'bg-ink' : 'bg-sand'}`} />}
            </button>
          ))}
        </div>
      </div>
      <section>
        <h2 className="mb-3 text-sm font-semibold text-muted">{sel}</h2>
        {chosen.length === 0 && <div className="card p-6 text-center text-sm text-muted">Nothing planned for this day.</div>}
        <div className="space-y-2">
          {chosen.map((c, i) => (
            <div key={i} className="card flex items-center justify-between gap-3 p-3">
              <div className="min-w-0"><div className="truncate font-medium">{c.text}</div><div className="text-xs text-muted">{LABEL[c.type]}{c.time ? ` · ${c.time.slice(0, 5)}` : ''}{c.status ? ` · ${c.status.replace('_', ' ')}` : ''}</div></div>
            </div>
          ))}
        </div>
      </section>
      <p className="text-xs text-muted">Shows your interviews, tasks and activities. Add them from their own pages.</p>
    </div>
  )
}
