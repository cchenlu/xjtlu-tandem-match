import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { demoProfiles, localDemoProfiles } from './data'

const tables = { profiles: 'tandem_profiles', feedback: 'tandem_ab_feedback' }
const key = name => 'tandemmatch.' + name

export function readLocal(name, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key(name))) ?? fallback
  } catch {
    return fallback
  }
}

export function writeLocal(name, value) {
  try {
    localStorage.setItem(key(name), JSON.stringify(value))
  } catch {
    // State remains usable in browsers that block storage.
  }
}

async function readRows(table) {
  const rows = []
  const batchSize = 500
  for (let start = 0; ; start += batchSize) {
    const { data, error } = await supabase.from(table).select('*')
      .order('created_at').order('id').range(start, start + batchSize - 1)
    if (error) throw error
    rows.push(...data)
    if (data.length < batchSize) return rows
  }
}

function loadLocalProfiles() {
  const profiles = new Map(localDemoProfiles().map(profile => [profile.id, profile]))
  for (const row of readLocal('profiles', [])) {
    const demo = profiles.get(row.id)
    if (!demo || row.nickname !== demo.nickname) {
      profiles.set(row.id, row)
      continue
    }

    // Fill fields missing from previously saved copies of the built-in profiles.
    profiles.set(row.id, {
      ...demo,
      ...(row.grade ? row : { created_at: row.created_at }),
      weekly_teach_hours: row.weekly_teach_hours ?? demo.weekly_teach_hours,
      weekly_learn_hours: row.weekly_learn_hours ?? demo.weekly_learn_hours,
    })
  }
  return [...profiles.values()]
}

export function createLocalId() {
  if (crypto.randomUUID) return crypto.randomUUID()

  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}

export function useTandemData(activeTab) {
  const [local, setLocal] = useState(() => ({
    profiles: loadLocalProfiles(), feedback: readLocal('feedback', []),
  }))
  const [live, setLive] = useState({ profiles: [], feedback: [] })
  const [mode, setMode] = useState(supabase ? 'loading' : 'local')
  const [localMessage, setLocalMessage] = useState('localDetail')

  useEffect(() => {
    if (!supabase || mode === 'local') return
    let cancelled = false
    Promise.all([readRows(tables.profiles), readRows(tables.feedback)])
      .then(([profiles, feedback]) => {
        if (cancelled) return
        setLive({ profiles, feedback })
        setMode('live')
      })
      .catch(() => { if (!cancelled) setMode('local') })
    return () => { cancelled = true }
  }, [activeTab, mode])

  function addLocal(type, entries) {
    setLocal(previous => {
      const next = [...previous[type], ...entries]
      writeLocal(type, next)
      return { ...previous, [type]: next }
    })
  }

  function handleWriteFailure(type, error) {
    const columnMissing = error?.code === 'PGRST204' || error?.code === '42703'
    const scheduleRequired = error?.code === '23502' && error.message?.includes('schedule_pref')
    if (type === 'profiles' && (columnMissing || scheduleRequired)) {
      setLocalMessage('schemaDetail')
    }
    setMode('local')
  }

  async function add(type, entry) {
    if (mode === 'live') {
      try {
        const { data, error } = await supabase.from(tables[type]).insert(entry).select().single()
        if (error) throw error
        setLive(previous => ({ ...previous, [type]: [...previous[type], data] }))
        return data
      } catch (error) {
        handleWriteFailure(type, error)
      }
    }
    const row = { ...entry, id: createLocalId(), created_at: new Date().toISOString() }
    addLocal(type, [row])
    return row
  }

  async function updateBuddy(userId, fields) {
    if (mode === 'live' && !local.profiles.some(profile => profile.id === userId)) {
      try {
        const { data, error } = await supabase.from(tables.profiles).update(fields)
          .eq('id', userId).select('id').single()
        if (error) throw error
        setLive(previous => ({
          ...previous,
          profiles: previous.profiles.map(profile => profile.id === data.id ? { ...profile, ...fields } : profile),
        }))
        return 'live'
      } catch {
        return 'buddyLocalOnly'
      }
    }

    setLocal(previous => {
      const profiles = previous.profiles.map(profile => profile.id === userId ? { ...profile, ...fields } : profile)
      writeLocal('profiles', profiles)
      return { ...previous, profiles }
    })
    return 'local'
  }

  async function seed() {
    if (mode === 'live') {
      try {
        const { count, error: countError } = await supabase.from(tables.profiles).select('id', { count: 'exact', head: true })
        if (countError) throw countError
        if (count >= 5) return 'enough'
        const { data, error } = await supabase.from(tables.profiles).insert(demoProfiles).select()
        if (error) throw error
        setLive(previous => ({ ...previous, profiles: [...previous.profiles, ...data] }))
        return 'seeded'
      } catch (error) {
        handleWriteFailure('profiles', error)
      }
    }
    return 'demoReady'
  }

  return { ...(mode === 'live' ? live : local), mode, localMessage, add, seed, updateBuddy }
}
