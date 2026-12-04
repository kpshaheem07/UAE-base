import { useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'

const pretty = (v) => String(v).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())

// One reusable create / view / edit / delete / search screen, driven by a field list.
export default function Crud({ table, title, noun, fields, columns, orderBy = 'created_at' }) {
  const [rows, setRows] = useState(null)
  const [refs, setRefs] = useState({})
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)

  async function load() {
    const { data, error } = await supabase.from(table).select('*').is('deleted_at', null).order(orderBy, { ascending: false })
    if (error) return setErr(error.message)
    setErr(null); setRows(data)
  }
  useEffect(() => {
    load()
    fields.filter((f) => f.type === 'ref').forEach(async (f) => {
      const { data } = await supabase.from(f.table).select(`id,${f.refLabel}`).is('deleted_at', null).order(f.refLabel)
      setRefs((r) => ({ ...r, [f.key]: data || [] }))
    })
  }, [])

  const show = (f, v) => {
    if (v === null || v === undefined || v === '') return '—'
    if (f.type === 'ref') return refs[f.key]?.find((o) => o.id === v)?.[f.refLabel] ?? '—'
    if (f.type === 'select') return pretty(v)
    return v
  }
  const fieldOf = (k) => fields.find((f) => f.key === k)

  const list = useMemo(() => {
    if (!rows) return null
    const s = q.trim().toLowerCase()
    if (!s) return rows
    return rows.filter((r) => columns.some((k) => String(show(fieldOf(k), r[k])).toLowerCase().includes(s)))
  }, [rows, q, refs])

  async function save(e) {
    e.preventDefault()
    if (busy) return
    setBusy(true); setErr(null)
    const payload = {}
    fields.forEach((f) => {
      const v = form[f.key]
      payload[f.key] = v === '' || v === undefined ? null : f.type === 'number' ? Number(v) : v
    })
    const { error } = form.id
      ? await supabase.from(table).update(payload).eq('id', form.id)
      : await supabase.from(table).insert(payload)
    setBusy(false)
    if (error) return setErr(error.message)
    setForm(null); load()
  }

  async function remove(r) {
    if (!window.confirm(`Delete this ${noun}? You can't undo this from the app.`)) return
    const { error } = await supabase.from(table).update({ deleted_at: new Date().toISOString() }).eq('id', r.id)
    if (error) setErr(error.message); else load()
  }

  const input = (f) => {
    const v = form[f.key] ?? ''
    const on = (e) => setForm({ ...form, [f.key]: e.target.value })
    if (f.type === 'textarea') return <textarea className="input" rows={3} value={v} onChange={on} />
    if (f.type === 'select' || f.type === 'ref')
      return (
        <select className="input" required={f.required} value={v} onChange={on}>
          <option value="">{f.required ? 'Choose…' : 'None'}</option>
          {f.type === 'select'
            ? f.options.map((o) => <option key={o} value={o}>{pretty(o)}</option>)
            : (refs[f.key] || []).map((o) => <option key={o.id} value={o.id}>{o[f.refLabel]}</option>)}
        </select>
      )
    return <input className="input" type={f.type || 'text'} step={f.type === 'number' ? '0.01' : undefined} required={f.required} value={v} onChange={on} />
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <button className="btn" onClick={() => { setErr(null); setForm(Object.fromEntries(fields.map((f) => [f.key, f.default ?? '']))) }}>
          <Plus className="h-4 w-4" />Add {noun}
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
        <input className="input pl-9" placeholder={`Search ${title.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {err && !form && <p className="text-sm text-red-400">{err}</p>}
      {!list && !err && <p className="text-muted">Loading…</p>}
      {list && list.length === 0 && (
        <div className="card p-8 text-center text-sm text-muted">
          {rows.length ? 'Nothing matches your search.' : `No ${title.toLowerCase()} yet. Click “Add ${noun}” to create the first one.`}
        </div>
      )}

      <div className="space-y-3">
        {list?.map((r) => (
          <div key={r.id} className="card flex items-start justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="truncate font-semibold">{show(fieldOf(columns[0]), r[columns[0]])}</div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                {columns.slice(1).map((k) => <span key={k}>{fieldOf(k).label}: {show(fieldOf(k), r[k])}</span>)}
              </div>
            </div>
            <div className="flex shrink-0 gap-1">
              <button className="btn-ghost" aria-label="Edit" onClick={() => { setErr(null); setForm(r) }}><Pencil className="h-4 w-4" /></button>
              <button className="btn-ghost" aria-label="Delete" onClick={() => remove(r)}><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {form && (
        <div className="fixed inset-0 z-30 grid place-items-end bg-black/60 sm:place-items-center" onClick={() => setForm(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="card max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-b-none p-5 sm:rounded-b-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{form.id ? 'Edit' : 'Add'} {noun}</h2>
              <button type="button" onClick={() => setForm(null)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            {fields.map((f) => (
              <label key={f.key} className="block space-y-1.5">
                <span className="text-sm text-muted">{f.label}{f.required && ' *'}</span>
                {input(f)}
              </label>
            ))}
            {err && <p className="text-sm text-red-400">{err}</p>}
            <div className="flex gap-2">
              <button className="btn flex-1" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
              <button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
