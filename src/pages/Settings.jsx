import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const Field = ({ label, children }) => (
  <label className="block space-y-1.5"><span className="text-sm text-muted">{label}</span>{children}</label>
)

export default function Settings() {
  const { settings, updateSettings, user } = useAuth()
  const [msg, setMsg] = useState(null)
  if (!settings) return <p className="text-muted">Loading settings…</p>

  async function save(patch) {
    const { error } = await updateSettings(patch)
    setMsg(error ? { t: 'text-red-400', m: error.message } : { t: 'text-emerald-400', m: 'Saved' })
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <div className="card space-y-4 p-5">
        <Field label="Account"><input className="input" value={user.email} disabled /></Field>
        <Field label="Theme">
          <select className="input" value={settings.theme} onChange={(e) => save({ theme: e.target.value })}>
            <option value="dark">Dark</option><option value="light">Light</option>
          </select>
        </Field>
        <Field label="Primary currency">
          <select className="input" value={settings.primary_currency} onChange={(e) => save({ primary_currency: e.target.value })}>
            <option>AED</option><option>INR</option><option>USD</option>
          </select>
        </Field>
        <Field label="Secondary currency">
          <select className="input" value={settings.secondary_currency} onChange={(e) => save({ secondary_currency: e.target.value })}>
            <option>INR</option><option>AED</option><option>USD</option>
          </select>
        </Field>
        {msg && <p className={`text-sm ${msg.t}`}>{msg.m}</p>}
      </div>
    </div>
  )
}
