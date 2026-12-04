import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme !== 'light')
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    applyTheme(localStorage.getItem('theme') || 'dark')
    if (!supabase) return setLoading(false)
    supabase.auth.getSession().then(({ data }) => setSession(data.session)).catch(() => {}).finally(() => setLoading(false))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return setSettings(null)
    ;(async () => {
      const id = session.user.id
      let { data } = await supabase.from('user_settings').select('*').eq('user_id', id).maybeSingle()
      if (!data) { // account created before the database was ready: create its rows now
        await supabase.from('profiles').upsert({ id })
        data = (await supabase.from('user_settings').upsert({ user_id: id }).select().single()).data
      }
      setSettings(data)
      if (data?.theme) { applyTheme(data.theme); localStorage.setItem('theme', data.theme) }
    })()
  }, [session])

  const updateSettings = useCallback(async (patch) => {
    const { error } = await supabase.from('user_settings').update(patch).eq('user_id', session.user.id)
    if (error) return { error }
    setSettings((s) => ({ ...s, ...patch }))
    if (patch.theme) { applyTheme(patch.theme); localStorage.setItem('theme', patch.theme) }
    return {}
  }, [session])

  return (
    <Ctx.Provider value={{ session, user: session?.user, settings, updateSettings, loading, signOut: () => supabase.auth.signOut() }}>
      {children}
    </Ctx.Provider>
  )
}
