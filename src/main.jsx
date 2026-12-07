import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, ArrowRight, BarChart3, BookOpen, Database, FlaskConical, Globe2, Network, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react'
import { translate } from './i18n'
import { createLocalId, readLocal, useTandemData, writeLocal } from './useTandemData'
import { Profile, Matches, Studio, Insights } from './modules'
import './style.css'

const navigation = [[ 'profile', UserRound ], [ 'matches', Network ], [ 'studio', SlidersHorizontal ], [ 'insights', BarChart3 ]]

function App() {
  const [lang, setLang] = useState(() => readLocal('language', 'en'))
  const [tab, setTab] = useState('profile')
  const [user, setUser] = useState(() => readLocal('user', null))
  const [buddy, setBuddy] = useState(() => readLocal('buddy', null))
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [session] = useState(() => readLocal('session', null) ?? createLocalId())
  const t = translate(lang)
  const data = useTandemData(tab)

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    writeLocal('language', lang)
    writeLocal('session', session)
  }, [lang, session])

  function navigate(next) {
    setNotice('')
    setTab(next)
    window.scrollTo({ top: 0 })
  }

  async function perform(action) {
    setPending(true)
    try { await action() } finally { setPending(false) }
  }

  async function save(profile) {
    await perform(async () => {
      const selection = user?.selected_buddy_id ? {
        selected_buddy_id: user.selected_buddy_id,
        selected_buddy_nickname: user.selected_buddy_nickname,
      } : {}
      const row = await data.add('profiles', { ...profile, ...selection })
      if (buddy?.ownerId === user?.id) {
        const snapshot = { ...buddy, ownerId: row.id, syncFailed: false }
        setBuddy(snapshot)
        writeLocal('buddy', snapshot)
      }
      setUser(row)
      writeLocal('user', row)
      navigate('matches')
      setNotice('saved')
    })
  }

  async function pickBuddy(peer) {
    await perform(async () => {
      const fields = { selected_buddy_id: String(peer.id), selected_buddy_nickname: peer.nickname }
      const synced = await data.updateBuddy(user.id, fields)
      const snapshot = {
        ownerId: user.id, syncFailed: synced === 'buddyLocalOnly',
        peer: {
          id: peer.id, nickname: peer.nickname,
          weekly_teach_hours: peer.weekly_teach_hours, weekly_learn_hours: peer.weekly_learn_hours,
          contact_platform: peer.contact_platform, contact_info: peer.contact_info,
        },
      }
      const row = { ...user, ...fields }
      setBuddy(snapshot)
      setUser(row)
      writeLocal('buddy', snapshot)
      writeLocal('user', row)
    })
  }

  const liveUser = data.profiles.find(profile => profile.id === user?.id)
  const buddyId = user?.selected_buddy_id ?? liveUser?.selected_buddy_id
  const selectedBuddy = buddyId == null ? null : (
    data.profiles.find(profile => String(profile.id) === String(buddyId))
    ?? (buddy?.ownerId === user?.id && String(buddy?.peer.id) === String(buddyId) ? buddy.peer : null)
    ?? { id: buddyId, nickname: user.selected_buddy_nickname ?? liveUser?.selected_buddy_nickname }
  )

  const Icon = navigation.find(([key]) => key === tab)[1]
  const unavailable = pending || data.mode === 'loading'

  return <>
    <header className="header"><div className="wrap header-inner">
      <div className="brand"><span className="brand-icon"><Network size={23}/></span><div><strong>XJTLU TandemMatch</strong><small>{lang === 'en' ? 'STEAM peer learning' : 'STEAM 同伴学习'}</small></div></div>
      <div className="header-actions">
        <span className="privacy"><ShieldCheck size={15}/>{t('privacy')}</span>
        <div className="language" aria-label={lang === 'en' ? 'Language' : '语言'}><Globe2 size={16}/>{[['en','English'],['zh','中文']].map(([code,label]) => <button key={code} aria-pressed={lang === code} onClick={() => setLang(code)}>{label}</button>)}</div>
      </div>
    </div></header>
    <main className="wrap">
      <div className="status-bar">
        <div className="status-copy" role="status"><Activity size={17}/><div><strong>{t(data.mode)}</strong>{data.mode === 'local' && <span>{t(data.localMessage)}</span>}</div></div>
        {data.mode !== 'local' && <button className="button secondary seed" disabled={unavailable} onClick={() => perform(async () => setNotice(await data.seed()))}><Database size={16}/>{t('seed')}</button>}
      </div>
      <nav className="navigation" aria-label={lang === 'en' ? 'Learning modules' : '学习模块'}>{navigation.map(([key, NavIcon]) => <button key={key} aria-current={tab === key ? 'page' : undefined} onClick={() => navigate(key)}><NavIcon size={17}/>{t(key)}</button>)}</nav>
      <section className="hero">
        <div className="hero-content">
          <div className="course"><BookOpen size={15}/> EDS457 <span> / </span> {lang === 'en' ? 'STEAM Education' : 'STEAM 教育'}</div>
          <h1>{t(tab)}</h1><p>{t(tab + 'Lead')}</p>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/><Icon size={60} strokeWidth={1.35}/><i/><b/><em/></div>
      </section>
      {notice && <p className="notice" role="status">{t(notice)}</p>}
      {tab === 'profile' && <Profile key={user?.id || 'new'} t={t} user={user} busy={unavailable} onSave={save}/>}
      {(tab === 'matches' || tab === 'studio') && !user && <section className="panel empty"><FlaskConical size={28}/><p>{t('needProfile')}</p><button className="button primary" onClick={() => navigate('profile')}>{t('start')}<ArrowRight size={16}/></button></section>}
      {tab === 'matches' && user && <Matches t={t} user={user} profiles={data.profiles} buddy={selectedBuddy} busy={unavailable} syncFailed={buddy?.ownerId === user.id && buddy.syncFailed} canRetrySync={data.mode === 'live'} onPickBuddy={pickBuddy}/>}
      {tab === 'studio' && user && <Studio t={t} user={user} profiles={data.profiles} session={session} busy={unavailable} submit={entry => perform(async () => { await data.add('feedback', entry); setNotice('submitted') })}/>}
      {tab === 'insights' && <Insights t={t} data={data}/>}
      <footer><span>XJTLU TandemMatch</span><span>EDS457 · {lang === 'en' ? 'Peer learning and digital making' : '同伴学习与数字创作'}</span></footer>
    </main>
  </>
}

createRoot(document.getElementById('root')).render(<App/>)
