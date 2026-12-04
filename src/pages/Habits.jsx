import { useEffect, useState } from 'react'
import { Plus, Trash2, Check } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { ymd, todayStr } from '../lib/dates'

const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d) }

export default function Habits() {
  const [habits, setHabits] = useState(null)
  const [logs, setLogs] = useState({})
  const [name, setName] = useState('')
  const [err, setErr] = useState(null)

  async function load() {
    const [h, l] = await Promise.all([
      supabase.from('habits').select('id,name').is('deleted_at', null).order('created_at'),
      supabase.from('habit_logs').select('habit_id,log_date').gte('log_date', daysAgo(120))
    ])
    if (h.error || l.error) return setErr((h.error || l.error).message)
    const m = {}
    l.data.forEach((r) => { (m[r.habit_id] ||= new Set()).add(r.log_date) })
    setErr(null); setHabits(h.data); setLogs(m)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    if (!name.trim()) return
    const { error } = await supabase.from('habits').insert({ name: name.trim() })
    if (error) return setErr(error.message)
    setName(''); load()
  }
  async function toggle(h) {
    const done = logs[h.id]?.has(todayStr())
    const { error } = done
      ? await supabase.from('habit_logs').delete().eq('habit_id', h.id).eq('log_date', todayStr())
      : await supabase.from('habit_logs').insert({ habit_id: h.id, log_date: todayStr() })
    if (error) setErr(error.message); else load()
  }
  async function remove(h) {
    if (!window.confirm(`Delete the habit “${h.name}”?`)) return
    const { error } = await supabase.from('habits').update({ deleted_at: new Date().toISOString() }).eq('id', h.id)
    if (error) setErr(error.message); else load()
  }
  const streak = (id) => {
    const s = logs[id] || new Set()
    let n = 0, i = s.has(daysAgo(0)) ? 0 : 1
    while (s.has(daysAgo(i))) { n++; i++ }
    return n
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-2xl font-semibold">Habits</h1>
      <form onSubmit={add} className="flex gap-2">
        <input className="input" placeholder="New habit, e.g. Study Python" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn shrink-0"><Plus className="h-4 w-4" />Add</button>
      </form>
      {err && <p className="text-sm text-red-400">{err}</p>}
      {!habits && !err && <p className="text-muted">Loading…</p>}
      {habits?.length === 0 && <div className="card p-8 text-center text-sm text-muted">No habits yet. Add your first one above.</div>}
      {habits?.map((h) => {
        const done = logs[h.id]?.has(todayStr())
        return (
          <div key={h.id} className="card flex items-center gap-3 p-4">
            <button onClick={() => toggle(h)} aria-label="Mark today" className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border ${done ? 'border-sand bg-sand text-ink' : 'border-line text-muted'}`}><Check className="h-4 w-4" /></button>
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{h.name}</div>
              <div className="mt-1 flex items-center gap-1">
                {[6, 5, 4, 3, 2, 1, 0].map((n) => <span key={n} className={`h-2 w-2 rounded-full ${logs[h.id]?.has(daysAgo(n)) ? 'bg-sand' : 'bg-line'}`} />)}
                <span className="ml-2 text-xs text-muted">{streak(h.id)} day streak</span>
              </div>
            </div>
            <button className="btn-ghost" aria-label="Delete" onClick={() => remove(h)}><Trash2 className="h-4 w-4" /></button>
          </div>
        )
      })}
    </div>
  )
}
