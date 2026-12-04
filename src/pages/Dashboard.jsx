import { useEffect, useState } from 'react'
import { Briefcase, CalendarClock, CheckCircle2, ListTodo, MapPin, Route, FileText, Wallet, Building2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { todayStr } from '../lib/dates'

const today = todayStr
const count = async (table, build = (q) => q) => {
  const { count, error } = await build(supabase.from(table).select('id', { count: 'exact', head: true }).is('deleted_at', null))
  if (error) throw error
  return count ?? 0
}
// Sum per currency. AED and INR are never added together.
const sumBy = (rows, type) => rows.filter((r) => r.type === type).reduce((a, r) => ({ ...a, [r.currency]: (a[r.currency] || 0) + Number(r.amount) }), {})
const money = (o) => Object.keys(o).length ? Object.entries(o).map(([c, v]) => `${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${c}`).join(' · ') : '—'

export default function Dashboard() {
  const { user } = useAuth()
  const [s, setS] = useState(null)
  const [err, setErr] = useState(null)

  const [warn, setWarn] = useState(null)

  useEffect(() => {
    let live = true
    const open = ['interested', 'saved', 'applied', 'hr_contacted', 'interview_scheduled', 'on_hold', 'no_response']
    const wrap = (p) => Promise.race([Promise.resolve(p), new Promise((_, rej) => setTimeout(() => rej(new Error('No answer from the database after 12 seconds')), 12000))])
    Promise.allSettled([
      count('job_applications'),
      count('job_applications', (q) => q.in('status', open)),
      count('job_applications', (q) => q.eq('status', 'selected')),
      count('interviews', (q) => q.eq('attendance_status', 'scheduled').gte('interview_date', today())),
      count('interviews', (q) => q.eq('attendance_status', 'attended')),
      count('tasks', (q) => q.eq('due_date', today()).in('status', ['pending', 'in_progress'])),
      count('tasks', (q) => q.eq('status', 'completed')),
      count('companies'),
      count('saved_locations'),
      count('journeys'),
      count('documents'),
      supabase.from('transactions').select('type,amount,currency').is('deleted_at', null).in('type', ['income', 'expense'])
    ].map(wrap)).then((res) => {
      if (!live) return
      const n = (i) => (res[i].status === 'fulfilled' ? res[i].value : 0)
      const failed = res.find((r) => r.status === 'rejected')
      const txr = res[11].status === 'fulfilled' && !res[11].value.error ? res[11].value.data : []
      setWarn(failed ? (failed.reason?.message || failed.reason?.details || JSON.stringify(failed.reason)) : null)
      setS({ apps: n(0), pending: n(1), selected: n(2), up: n(3), att: n(4), tToday: n(5), tDone: n(6), companies: n(7), places: n(8), journeys: n(9), docs: n(10), income: sumBy(txr, 'income'), expense: sumBy(txr, 'expense') })
    })
    return () => { live = false }
  }, [])

  if (err) return <p className="text-sm text-red-400">Could not load your dashboard: {err}. Check that the database migration has been run.</p>
  if (!s) return <p className="text-muted">Loading your overview…</p>

  const groups = [
    { title: 'Career', items: [
      ['Job applications', s.apps, Briefcase], ['Pending', s.pending, Briefcase], ['Selected', s.selected, CheckCircle2],
      ['Upcoming interviews', s.up, CalendarClock], ['Interviews attended', s.att, CheckCircle2], ['Companies', s.companies, Building2]] },
    { title: 'Today', items: [['Tasks due today', s.tToday, ListTodo], ['Tasks completed', s.tDone, CheckCircle2]] },
    { title: 'Places and records', items: [['Saved locations', s.places, MapPin], ['Recorded journeys', s.journeys, Route], ['Documents stored', s.docs, FileText]] },
    { title: 'Money (recorded transactions)', wide: true, items: [['Total income', money(s.income), Wallet], ['Total expenses', money(s.expense), Wallet]] }
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Your journey</h1>
        <p className="text-sm text-muted">{user.email}</p>
      </div>
      {warn && <p className="card border-red-400/50 p-3 text-sm text-red-400">Some numbers could not be loaded: {warn}. Numbers shown as 0 may be wrong until this is fixed.</p>}
      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="mb-3 text-sm font-semibold text-muted">{g.title}</h2>
          <div className={`grid gap-3 ${g.wide ? 'sm:grid-cols-2' : 'grid-cols-2 lg:grid-cols-3'}`}>
            {g.items.map(([label, value, Icon]) => (
              <div key={label} className="card p-4">
                <Icon className="mb-3 h-4 w-4 text-sand" />
                <div className={`font-semibold ${g.wide ? 'text-lg' : 'text-2xl'}`}>{value}</div>
                <div className="text-sm text-muted">{label}</div>
              </div>
            ))}
          </div>
        </section>
      ))}
      <p className="text-xs text-muted">Every number comes from your own records. Zero means nothing has been added yet.</p>
    </div>
  )
}
