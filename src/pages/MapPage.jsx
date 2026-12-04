import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Search, LocateFixed, Layers, Save, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN
const STYLES = { Map: 'mapbox://styles/mapbox/streets-v12', Satellite: 'mapbox://styles/mapbox/satellite-streets-v12' }
const CATS = ['home', 'accommodation', 'interview', 'company', 'hospital', 'restaurant', 'supermarket', 'government_office', 'friends', 'other']
const pretty = (v) => v.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())

export default function MapPage() {
  const box = useRef(null), map = useRef(null), pin = useRef(null), me = useRef(null), marks = useRef([])
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  const [picked, setPicked] = useState(null)
  const [cat, setCat] = useState('other')
  const [notes, setNotes] = useState('')
  const [style, setStyle] = useState('Map')
  const [saved, setSaved] = useState([])
  const [msg, setMsg] = useState(null)

  const loadSaved = async () => {
    const { data, error } = await supabase.from('saved_locations').select('*').is('deleted_at', null).order('created_at', { ascending: false })
    if (error) setMsg({ bad: true, t: error.message }); else setSaved(data)
  }

  useEffect(() => {
    if (!TOKEN) return
    mapboxgl.accessToken = TOKEN
    map.current = new mapboxgl.Map({ container: box.current, style: STYLES.Map, center: [54.37, 24.45], zoom: 7 })
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right')
    map.current.addControl(new mapboxgl.FullscreenControl(), 'top-right')
    loadSaved()
    return () => map.current?.remove()
  }, [])

  useEffect(() => { // saved-location layer
    if (!map.current) return
    marks.current.forEach((m) => m.remove())
    marks.current = saved.map((s) => {
      const el = document.createElement('div'); el.textContent = s.name
      const pop = new mapboxgl.Popup({ offset: 24 }).setDOMContent(Object.assign(el, { style: 'color:#111;font:600 13px sans-serif' }))
      return new mapboxgl.Marker({ color: '#2F7D6B' }).setLngLat([s.lng, s.lat]).setPopup(pop).addTo(map.current)
    })
  }, [saved])

  useEffect(() => { // autocomplete (UAE only)
    if (!TOKEN || q.trim().length < 3) return setResults([])
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`https://api.mapbox.com/search/geocode/v6/forward?q=${encodeURIComponent(q)}&country=ae&autocomplete=true&limit=6&access_token=${TOKEN}`)
        const j = await r.json()
        setResults((j.features || []).map((f) => ({ name: f.properties.name, address: f.properties.full_address || f.properties.place_formatted || '', lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] })))
      } catch { setMsg({ bad: true, t: 'Search failed. Check your internet connection.' }) }
    }, 300)
    return () => clearTimeout(t)
  }, [q])

  const fly = (lng, lat, z = 15) => map.current.flyTo({ center: [lng, lat], zoom: z })

  function pick(r) {
    setPicked(r); setResults([]); setQ(r.name); setMsg(null)
    pin.current?.remove()
    pin.current = new mapboxgl.Marker({ color: '#C9972B' }).setLngLat([r.lng, r.lat]).addTo(map.current)
    fly(r.lng, r.lat)
  }

  async function save() {
    const { error } = await supabase.from('saved_locations').insert({ name: picked.name, address: picked.address, lat: picked.lat, lng: picked.lng, category: cat, notes: notes || null })
    if (error) return setMsg({ bad: true, t: error.message })
    setMsg({ t: 'Location saved.' }); setPicked(null); setNotes(''); pin.current?.remove(); loadSaved()
  }

  async function remove(s) {
    if (!window.confirm(`Delete “${s.name}”?`)) return
    const { error } = await supabase.from('saved_locations').update({ deleted_at: new Date().toISOString() }).eq('id', s.id)
    if (error) setMsg({ bad: true, t: error.message }); else loadSaved()
  }

  function locate() {
    if (!navigator.geolocation) return setMsg({ bad: true, t: 'This browser does not support location.' })
    navigator.geolocation.getCurrentPosition(
      (p) => {
        me.current?.remove()
        me.current = new mapboxgl.Marker({ color: '#2563EB' }).setLngLat([p.coords.longitude, p.coords.latitude]).addTo(map.current)
        fly(p.coords.longitude, p.coords.latitude); setMsg(null)
      },
      () => setMsg({ bad: true, t: 'Location was blocked. Allow location for this site in your browser settings.' }),
      { enableHighAccuracy: true, timeout: 15000 })
  }

  function switchStyle() {
    const next = style === 'Map' ? 'Satellite' : 'Map'
    setStyle(next); map.current.setStyle(STYLES[next])
  }

  if (!TOKEN) return (
    <div className="card mx-auto max-w-lg p-6">
      <h1 className="text-lg font-semibold">Map key needed</h1>
      <p className="mt-2 text-sm text-muted">Add <code>VITE_MAPBOX_TOKEN</code> in Vercel → Settings → Environment Variables, then redeploy.</p>
    </div>
  )

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <h1 className="text-2xl font-semibold">UAE Map</h1>
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
        <input className="input pl-9" placeholder="Search a place, street, mall, company in the UAE" value={q} onChange={(e) => setQ(e.target.value)} />
        {results.length > 0 && (
          <ul className="card absolute z-10 mt-1 w-full overflow-hidden shadow-lg">
            {results.map((r, i) => (
              <li key={i}><button className="block w-full px-3 py-2.5 text-left text-sm hover:bg-line/40" onClick={() => pick(r)}>
                <div className="font-medium">{r.name}</div><div className="truncate text-xs text-muted">{r.address}</div></button></li>
            ))}
          </ul>
        )}
      </div>

      <div className="relative overflow-hidden rounded-xl border border-line">
        <div ref={box} className="h-[60vh] min-h-[360px] w-full" />
        <div className="absolute left-3 top-3 flex gap-2">
          <button className="btn" onClick={locate}><LocateFixed className="h-4 w-4" />My location</button>
          <button className="btn" onClick={switchStyle}><Layers className="h-4 w-4" />{style === 'Map' ? 'Satellite' : 'Map'}</button>
        </div>
      </div>

      {msg && <p className={`text-sm ${msg.bad ? 'text-red-400' : 'text-emerald-400'}`}>{msg.t}</p>}

      {picked && (
        <div className="card space-y-3 p-4">
          <div><div className="font-semibold">{picked.name}</div><div className="text-sm text-muted">{picked.address}</div>
            <div className="text-xs text-muted">{picked.lat.toFixed(5)}, {picked.lng.toFixed(5)}</div></div>
          <select className="input" value={cat} onChange={(e) => setCat(e.target.value)}>{CATS.map((c) => <option key={c} value={c}>{pretty(c)}</option>)}</select>
          <input className="input" placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <button className="btn" onClick={save}><Save className="h-4 w-4" />Save location</button>
        </div>
      )}

      <section>
        <h2 className="mb-3 text-sm font-semibold text-muted">Saved locations ({saved.length})</h2>
        {saved.length === 0 && <div className="card p-6 text-center text-sm text-muted">Search for a place above and save it.</div>}
        <div className="space-y-2">
          {saved.map((s) => (
            <div key={s.id} className="card flex items-center justify-between gap-3 p-3">
              <button className="min-w-0 text-left" onClick={() => fly(s.lng, s.lat)}>
                <div className="truncate font-medium">{s.name}</div>
                <div className="truncate text-xs text-muted">{pretty(s.category || 'other')} · {s.address}</div>
              </button>
              <button className="btn-ghost" aria-label="Delete" onClick={() => remove(s)}><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
