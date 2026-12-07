import React, { useId, useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight, Copy, Download, GraduationCap, HeartHandshake, Lightbulb, RotateCcw, Sparkles, UserRound, UsersRound } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { contactPlatforms, departments, demoUser, emptyProfile, grades, normalizeDepartment, phdDepartments } from './data'
import { customNameField, customSlots, defaultWeights, factors, getDirectionalSkills, isWeeklyHour, normalizeWeights, rankMatches, skills } from './utils/matchingAlgorithm'

const range = [1, 2, 3, 4, 5]
const pct = value => Math.round(value) + '%'
const colors = ['#5544d5', '#24a99a', '#e6a53f']
const skillGroups = [[ 'teach', BookOpen ], ['learn', Lightbulb]]
const factorLabel = factor => factor === 'grade' ? 'gradeAndHours' : factor
const skillLabel = (t, row) => row.name || t(row.skill)
const contactFields = ['contact_platform', 'contact_info']

function Slider({ label, accessibleLabel = label, value, onChange, min = 1, max = 5, display = value }) {
  return <label className="slider">
    <span>{label}<output>{display}</output></span>
    <input type="range" aria-label={accessibleLabel} min={min} max={max} value={value} onChange={event => onChange(Number(event.target.value))}
      style={{ '--filled': (value - min) / (max - min) * 100 + '%' }}/>
  </label>
}

function DepartmentOptions({ t, options = departments }) {
  return options.map(department => <option key={department} value={department}>{t(department)}</option>)
}

export function Profile({ t, user, busy, onSave }) {
  const [form, setForm] = useState(() => {
    const fields = Object.fromEntries(Object.keys(emptyProfile).map(key => [key, user?.[key] ?? emptyProfile[key]]))
    for (const key of ['weekly_teach_hours', 'weekly_learn_hours']) {
      if (!isWeeklyHour(fields[key])) fields[key] = emptyProfile[key]
    }
    fields.grade = grades.includes(fields.grade) ? fields.grade : emptyProfile.grade
    const options = fields.grade === 'phd' ? phdDepartments : departments
    const department = normalizeDepartment(fields.department)
    fields.department = options.includes(department) ? department : options[0]
    fields.contact_platform = contactPlatforms.includes(fields.contact_platform) ? fields.contact_platform : ''
    return fields
  })
  const set = (key, value) => setForm(previous => ({ ...previous, [key]: value }))
  const setGrade = grade => setForm(previous => ({
    ...previous,
    grade,
    department: grade === 'phd' && !phdDepartments.includes(previous.department) ? phdDepartments[0] : previous.department,
  }))
  return <form onSubmit={event => {
    event.preventDefault()
    if (!form.nickname.trim()) {
      event.currentTarget.elements.nickname.focus()
      return
    }
    const profile = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))
    const hasContact = profile.contact_platform && profile.contact_info
    onSave({ ...profile, contact_platform: hasContact ? profile.contact_platform : null, contact_info: hasContact ? profile.contact_info : null })
  }}>
    <section className="panel identity">
      <div className="section-head"><div className="section-title"><span className="icon-box"><GraduationCap size={21}/></span><div><h2>{t('basics')}</h2><p>{t('basicsLead')}</p></div></div>
      <button className="button secondary" type="button" onClick={() => setForm({ ...demoUser })}><Sparkles size={16}/>{t('fill')}</button></div>
      <div className="field-grid">
        <label>{t('nickname')}<input name="nickname" required pattern=".*\S.*" maxLength={36} placeholder={t('nicknamePrompt')} value={form.nickname} onChange={e => set('nickname', e.target.value)}/></label>
        <label>{t('origin')}<select value={form.origin} onChange={e => set('origin', e.target.value)}>{['domestic','international'].map(origin => <option key={origin} value={origin}>{t(origin)}</option>)}</select></label>
        <label>{t('grade')}<select name="grade" required value={form.grade} onChange={e => setGrade(e.target.value)}><option value="" disabled>{t('chooseGrade')}</option>{grades.map(grade => <option key={grade} value={grade}>{t(grade)}</option>)}</select></label>
        <label>{t('department')}<select name="department" value={form.department} onChange={e => set('department', e.target.value)}><DepartmentOptions t={t} options={form.grade === 'phd' ? phdDepartments : departments}/></select></label>
        <label className="full">{t('bio')}<textarea rows={2} maxLength={500} placeholder={t('bioPrompt')} value={form.bio} onChange={e => set('bio', e.target.value)}/></label>
      </div>
      <div className="two-col weekly-fields">
        <Slider label={t('weeklyTeach')} max={10} value={form.weekly_teach_hours}
          display={form.weekly_teach_hours + t('hoursUnit')} onChange={value => set('weekly_teach_hours', value)}/>
        <Slider label={t('weeklyLearn')} max={10} value={form.weekly_learn_hours}
          display={form.weekly_learn_hours + t('hoursUnit')} onChange={value => set('weekly_learn_hours', value)}/>
      </div>
    </section>
    <div className="two-col skill-grid">
      {skillGroups.map(([kind, Icon]) => <section className={'panel skill-panel ' + kind} key={kind}>
        <div className="section-title"><span className="icon-box"><Icon size={20}/></span><div><h2>{t(kind)}</h2><p>{t(kind + 'Scale')}</p></div></div>
        {skills.map(skill => {
          const field = kind + '_' + skill
          const slot = customSlots.indexOf(skill)
          if (slot === -1) return <Slider key={field} label={t(skill)} value={form[field]} onChange={value => set(field, value)}/>
          const nameField = customNameField(kind, slot)
          const label = t('customSkill' + (slot + 1))
          return <div className="custom-skill" key={field}>
            <label>{label}<input name={nameField} type="text" value={form[nameField]} maxLength={60} placeholder={t('customSkillPrompt')} onChange={e => set(nameField, e.target.value)}/></label>
            <Slider label={t('skillRating')} accessibleLabel={label + ' · ' + t('skillRating')} value={form[field]} onChange={value => set(field, value)}/>
          </div>
        })}
      </section>)}
    </div>
    <section className="panel contact-form">
      <div className="section-title"><span className="icon-box"><UserRound size={20}/></span><div><h2>{t('contact')}</h2><p>{t('contactDisclosure')}</p></div></div>
      <div className="field-grid contact-fields">
        <label>{t('contactPlatform')}<select name="contact_platform" value={form.contact_platform} onChange={e => set('contact_platform', e.target.value)}>
          <option value="">{t('noContactPlatform')}</option>
          {contactPlatforms.map(platform => <option key={platform} value={platform}>{t(platform)}</option>)}
        </select></label>
        <label>{t('contactHandle')}<input name="contact_info" type="text" value={form.contact_info} onChange={e => set('contact_info', e.target.value)} placeholder={t('contactPrompt')} maxLength={160} autoComplete="off" disabled={!form.contact_platform}/></label>
      </div>
    </section>
    <div className="form-actions"><button className="button primary" disabled={busy}>{t('submit')}<ArrowRight size={17}/></button></div>
  </form>
}

function WeeklyAvailability({ peer, t }) {
  const format = value => isWeeklyHour(value) ? value + t('hoursUnit') : t('hoursUnknown')
  return <span className="badge weekly-badge">
    {t('teachShort')} {format(peer.weekly_teach_hours)} · {t('learnShort')} {format(peer.weekly_learn_hours)}
  </span>
}

function Peer({ item, t, rank, active, select, badge, isBuddy }) {
  const { peer, total } = item
  const body = <>
    <div className="peer-top"><span className="avatar">{peer.nickname.slice(0, 2).toUpperCase()}</span><div className="peer-name"><strong>{peer.nickname}</strong><small>{t(normalizeDepartment(peer.department))} <span className="origin-badge">{t(peer.origin)}</span></small></div><span className="score">{pct(total)}</span>{select && <ChevronRight size={15}/>}</div>
    <div className="peer-foot">{select ? <>{t('theyTeach')} {skillLabel(t, item.highlights[0])} <span>↔</span> {t('youTeach')} {skillLabel(t, item.highlights[1])}</> : <><span>#{rank}</span>{badge && <span className="badge">{badge}</span>}</>}</div>
    {select && <div className="peer-badges">
      <WeeklyAvailability peer={peer} t={t}/>
      {isBuddy && <span className="badge buddy-badge">{t('selectedBuddy')}</span>}
    </div>}
  </>
  return select
    ? <button className="peer" aria-pressed={active} onClick={select}>{body}</button>
    : <div className="peer">{body}</div>
}

function RadarPanel({ t, title, teacher, learner }) {
  const data = getDirectionalSkills(teacher, learner).map(row => ({ ...row, axis: skillLabel(t, row) }))
  return <div className="radar">
    <h3>{t(title)}</h3>
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart data={data} outerRadius="54%">
        <PolarGrid stroke="#dce0f1"/><PolarAngleAxis dataKey="axis" tick={{ fontSize: 10, fill: '#444e69' }} tickFormatter={label => label.length > 22 ? label.slice(0, 21) + '…' : label}/>
        <PolarRadiusAxis domain={[0,5]} tickCount={6} tick={{ fontSize: 9 }} axisLine={false}/>
        <Radar name={t('strength')} dataKey="strength" stroke={colors[0]} fill={colors[0]} fillOpacity={0.24}/>
        <Radar name={t('need')} dataKey="need" stroke={colors[1]} fill={colors[1]} fillOpacity={0.15}/>
        <Tooltip/><Legend wrapperStyle={{ fontSize: 11 }}/>
      </RadarChart>
    </ResponsiveContainer>
  </div>
}

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value)
      return true
    } catch {
      // Use the selection-based copy command in browsers that restrict clipboard writes.
    }
  }
  const previousFocus = document.activeElement
  const field = document.createElement('textarea')
  field.value = value
  field.readOnly = true
  field.className = 'clipboard-buffer'
  document.body.appendChild(field)
  try {
    field.select()
    field.setSelectionRange(0, value.length)
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    field.remove()
    previousFocus?.focus()
  }
}

function ContactValue({ peer, t }) {
  const [copyStatus, setCopyStatus] = useState('')
  const contact = peer.contact_info?.trim()
  if (!contact) return <p className="muted contact-empty">{t('noContact')}</p>
  return <>
    <div className="contact-value">
      {peer.contact_platform && <span className="badge">{t(peer.contact_platform)}</span>}
      <strong>{contact}</strong>
      <button className="button secondary copy-contact" type="button" onClick={async () => { setCopyStatus(await copyText(contact) ? 'copied' : 'copyFailed') }}>
        {copyStatus === 'copied' ? <Check size={15}/> : <Copy size={15}/>}
        {t('copyContact')}
      </button>
    </div>
    <div role="status" className={'copy-status ' + (copyStatus === 'copied' ? 'copy-success' : '')}>{copyStatus && t(copyStatus)}</div>
  </>
}

function PeerContact({ match, t }) {
  const [expanded, setExpanded] = useState(false)
  const formulaId = useId()
  const { peer } = match
  const customSkills = skillGroups.map(([kind]) => ({
    kind,
    names: [...new Set(customSlots.map((_, i) => peer[customNameField(kind, i)]?.trim()).filter(Boolean))],
  }))
  const grade = grades.includes(peer.grade) ? t(peer.grade) : t('gradeUnknown')
  return <section className="panel peer-contact">
    <div className="section-head contact-heading">
      <div className="section-title"><span className="icon-box"><UserRound size={20}/></span><h2>{t('peerContact')}</h2></div>
      <button className="button secondary formula-toggle" type="button" aria-expanded={expanded} aria-controls={formulaId} onClick={() => setExpanded(open => !open)}>
        {t(expanded ? 'hideFormula' : 'viewFormula')}<ChevronDown size={15}/>
      </button>
    </div>
    <ContactValue peer={peer} t={t}/>
    <dl className="contact-details">
      <div><dt>{t('grade')}</dt><dd>{grade}</dd></div>
      {customSkills.filter(({ names }) => names.length).map(({ kind, names }) => <div key={kind}>
        <dt>{t(kind)}</dt><dd className="peer-skills">{names.map(name => <span key={name}>{name}</span>)}</dd>
      </div>)}
    </dl>
    <div className="math contact-math" id={formulaId} hidden={!expanded}>
      <h3>{t('math')}</h3>
      <div className="formula">{factors.map((factor, i) => defaultWeights[i].toFixed(2) + ' × ' + (factor === 'grade' ? '((S_grade + S_hours) ÷ 2)' : 'S_' + factor)).join(' + ')} = {match.total.toFixed(2)}%</div>
      <div className="subscores">{factors.map((factor, i) => <div key={factor}><small>{t(factorLabel(factor))}</small><strong>{match.scores[i].toFixed(1)}</strong><code>{factor === 'grade' ? '(S_grade + S_hours) ÷ 2' : 'S_' + factor}</code></div>)}</div>
      <div className="subscores components">
        <div><small>{t('gradeAlignment')}</small><strong>{match.gradeScore.toFixed(1)}</strong><code>S_grade</code></div>
        <div><small>{t('hoursCompatibility')}</small><strong>{match.hoursScore.toFixed(1)}</strong><code>S_hours</code></div>
      </div>
      <p>{t('hoursFormula')}</p><p>{t('formula')}</p><p>{t('academicFit')}</p><p>{t('cultureGrade')}</p>
    </div>
  </section>
}

export function Matches({ t, user, profiles, buddy, busy, syncFailed, canRetrySync, onPickBuddy }) {
  const matchListId = useId()
  const isBuddy = peer => buddy != null && String(peer.id) === String(buddy.id)
  const [crossOnly, setCrossOnly] = useState(false)
  const [department, setDepartment] = useState('')
  const [selected, setSelected] = useState(null)
  const departmentOptions = [...new Set([...departments, ...profiles.map(peer => normalizeDepartment(peer.department)).filter(Boolean)])]
  const filtered = profiles.filter(peer => (!crossOnly || peer.origin !== user.origin) && (!department || normalizeDepartment(peer.department) === department))
  const results = rankMatches(user, filtered).slice(0, 5)
  const match = results.find(item => item.peer.id === selected)
    ?? results.find(item => isBuddy(item.peer)) ?? results[0]

  const retrySync = syncFailed && canRetrySync

  function changeSelection() {
    setCrossOnly(false)
    setDepartment('')
    setSelected(null)
    document.getElementById(matchListId)?.focus()
  }
  return <>
    {buddy && <section className="panel buddy-banner">
      <div className="section-head buddy-header">
        <div role="status"><span className="badge buddy-badge">{t('selectedBuddy')}</span><h2>{buddy.nickname}</h2>
          <WeeklyAvailability peer={buddy} t={t}/>
        </div>
        <button className="button secondary" type="button" onClick={changeSelection}>{t('changeBuddy')}</button>
      </div>
      <ContactValue key={buddy.id} peer={buddy} t={t}/>
      {syncFailed && <p className="muted" role="status">{t('buddyLocalOnly')}</p>}
    </section>}
    <div className="panel filter">
      <div className="segment">{[['all', false], ['cross', true]].map(([key, value]) => <button key={key} aria-pressed={crossOnly === value} onClick={() => setCrossOnly(value)}>{t(key)}</button>)}</div>
      <select aria-label={t('department')} value={department} onChange={e => setDepartment(e.target.value)}><option value="">{t('allDept')}</option><DepartmentOptions t={t} options={departmentOptions}/></select>
    </div>
    <div className="match-grid">
      <section className="panel"><h2 id={matchListId} tabIndex={-1}>{t('top')}</h2><div className="peer-list">{results.map(item => <Peer key={item.peer.id} item={item} t={t} active={item === match} isBuddy={isBuddy(item.peer)} select={() => setSelected(item.peer.id)}/>)}</div>{!match && <p className="muted">{t('empty')}</p>}</section>
      {match && <div className="stack">
        <section className="panel">
          <div className="section-head"><h2>{match.peer.nickname}</h2><span className="badge">{t(match.peer.origin)}</span></div>
          <div className="match-actions">
            <WeeklyAvailability peer={match.peer} t={t}/>
            <button className="button primary" type="button" disabled={busy || (isBuddy(match.peer) && !retrySync)}
              onClick={() => onPickBuddy(match.peer)}>
              <HeartHandshake size={17}/>{t(isBuddy(match.peer) ? retrySync ? 'retryBuddy' : 'selectedBuddy' : 'pickBuddy')}
            </button>
          </div>
          {match.peer.bio && <p className="muted">{match.peer.bio}</p>}
          <div className="two-col radar-grid"><RadarPanel t={t} title="theyHelp" teacher={match.peer} learner={user}/><RadarPanel t={t} title="youHelp" teacher={user} learner={match.peer}/></div>
        </section>
        <PeerContact key={match.peer.id} match={match} t={t}/>
      </div>}
    </div>
  </>
}

const initialWeights = defaultWeights.map(weight => weight * 100)
export function Studio({ t, user, profiles, session, busy, submit }) {
  const [raw, setRaw] = useState(initialWeights)
  const weights = normalizeWeights(raw)
  const defaultResults = rankMatches(user, profiles)
  const customResults = rankMatches(user, profiles, weights).slice(0, 3)
  // Round displayed percentages by distributing hundredths to the largest remainders.
  const exact = weights.map(weight => weight * 10000)
  const hundredths = exact.map(Math.floor)
  const byRemainder = exact.map((_, i) => i).sort((a,b) => (exact[b] - hundredths[b]) - (exact[a] - hundredths[a]))
  byRemainder.slice(0, 10000 - hundredths.reduce((a,b) => a + b, 0)).forEach(i => { hundredths[i]++ })
  function badgeFor(item, i) {
    const old = defaultResults.findIndex(result => result.peer.id === item.peer.id)
    if (old >= 3) return t('new') + ' · ↑ ' + (old - i)
    if (old === i) return t('same')
    return (old > i ? '↑ ' + t('up') : '↓ ' + t('down')) + ' ' + Math.abs(old - i)
  }
  return <div className="stack">
    <section className="panel">
      <div className="section-head"><div><h2>{t('weights')}</h2><p>{t('weightLead')}</p><p>{t('gradeHoursWeight')}</p></div><button className="button secondary" onClick={() => setRaw(initialWeights)}><RotateCcw size={15}/>{t('reset')}</button></div>
      <div className="two-col">{factors.map((factor, i) => <Slider key={factor} label={t(factorLabel(factor))} min={0} max={100} value={raw[i]} display={(hundredths[i] / 100).toFixed(2) + '%'} onChange={value => setRaw(current => current.map((weight, j) => i === j ? value : weight))}/>)}</div>
    </section>
    <div className="two-col">
      {[[ 'groupA', defaultResults.slice(0,3) ], ['groupB', customResults]].map(([key, results]) => <section className="panel" key={key}><h2>{t(key)}</h2><div className="peer-list">{results.map((item, i) => <Peer key={item.peer.id} item={item} t={t} rank={i + 1} badge={key === 'groupB' ? badgeFor(item, i) : ''}/>)}</div>{!results.length && <p className="muted">{t('empty')}</p>}</section>)}
    </div>
    <form className="panel" onSubmit={async event => {
      event.preventDefault()
      const form = event.currentTarget
      const values = new FormData(form)
      await submit({
        session_id: session, user_origin: user.origin,
        custom_weights: Object.fromEntries(factors.map((factor, i) => ['w_' + factor, weights[i]])),
        group_a_rating: Number(values.get('group_a_rating')), group_b_rating: Number(values.get('group_b_rating')),
        transparency_rating: Number(values.get('transparency_rating')), feedback_comment: values.get('feedback_comment').trim(),
      })
      form.reset()
    }}>
      <div className="section-title"><span className="icon-box"><HeartHandshake size={20}/></span><div><h2>{t('evaluation')}</h2><p>{t('rubric')}</p></div></div>
      <div className="field-grid ratings">
        {[['aRating','group_a_rating'],['bRating','group_b_rating'],['transparency','transparency_rating']].map(([label, name]) => <label key={name}>{t(label)}<select name={name} required defaultValue=""><option value="" disabled>{t('chooseRating')}</option>{range.map(n => <option key={n}>{n}</option>)}</select></label>)}
        <label className="full">{t('comment')}<textarea name="feedback_comment" rows={3} maxLength={1000} placeholder={t('commentPrompt')}/></label>
      </div>
      <div className="form-actions"><button className="button primary" disabled={busy || !customResults.length}>{t('send')}<ArrowRight size={16}/></button></div>
    </form>
  </div>
}

function download(filename, type, data) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function exportProfiles(profiles) {
  const columns = ['id', ...Object.keys(emptyProfile).filter(key => !contactFields.includes(key)), 'created_at']
  const escape = value => {
    const text = String(value ?? '')
    const safe = typeof value === 'string' && /^[\s\u0000-\u001f]*[=+@-]/u.test(text) ? "'" + text : text
    return '"' + safe.replaceAll('"', '""') + '"'
  }
  download('tandem-profiles.csv', 'text/csv;charset=utf-8', '\uFEFF' + [columns, ...profiles.map(row => columns.map(key => row[key]))].map(row => row.map(escape).join(',')).join('\r\n'))
}

const average = (rows, key) => rows.length ? rows.reduce((sum, row) => sum + Number(row[key] ?? 0), 0) / rows.length : 0

function Chart({ title, caption, data, series, domain, empty }) {
  return <section className="panel chart"><h2>{title}</h2>{caption && <p className="muted">{caption}</p>}{empty || <ResponsiveContainer width="100%" height={300}>
    <BarChart data={data} margin={{ top: 16, right: 8, left: -20, bottom: 8 }}>
      <CartesianGrid vertical={false} stroke="#e6e9f3"/>
      <XAxis dataKey="name" interval={0} tick={{ fontSize: 10 }} height={52} tickFormatter={name => name.length > 14 ? name.slice(0, 13) + '…' : name}/>
      <YAxis domain={domain} allowDecimals={Boolean(domain)} tick={{ fontSize: 11 }}/>
      <Tooltip formatter={(value, name) => [Number.isInteger(value) ? value : Number(value).toFixed(2), name]}/>
      {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }}/>}
      {series.map(([key, name], i) => <Bar key={key} dataKey={key} name={name} fill={colors[i]} radius={[5,5,0,0]} maxBarSize={44}/>)}
    </BarChart>
  </ResponsiveContainer>}</section>
}

export function Insights({ t, data: { profiles, feedback, mode } }) {
  const [community, setCommunity] = useState('origin')
  const origins = ['domestic', 'international']
  const counts = origins.map(origin => profiles.filter(row => row.origin === origin).length)
  const lift = average(feedback, 'group_b_rating') - average(feedback, 'group_a_rating')
  const supply = skills.map(skill => {
    const customIndex = customSlots.indexOf(skill)
    const customLabel = 'customSkill' + (customIndex + 1)
    return {
      name: t(customIndex === -1 ? skill : customLabel),
      teach: average(profiles, 'teach_' + skill),
      learn: average(profiles, 'learn_' + skill),
    }
  })
  const ratings = [['aRating','group_a_rating'],['bRating','group_b_rating'],['transparency','transparency_rating']]
    .map(([label, key]) => ({ name: t(label), value: average(feedback, key) }))
  const communityData = (community === 'origin' ? origins : [...new Set([...departments, ...profiles.map(row => normalizeDepartment(row.department)).filter(Boolean)])])
    .map(key => ({ name: t(key), value: profiles.filter(row => (community === 'origin' ? row.origin : normalizeDepartment(row.department)) === key).length }))
  return <div className="stack">
    <div className="export-actions">
      <button className="button secondary" disabled={mode === 'loading'} onClick={() => exportProfiles(profiles)}><Download size={15}/>{t('exportProfiles')}</button>
      <button className="button secondary" disabled={mode === 'loading'} onClick={() => download('tandem-ab-feedback.json', 'application/json', JSON.stringify(feedback, null, 2))}><Download size={15}/>{t('exportFeedback')}</button>
    </div>
    <div className="kpis">
      {[
        ['learners', profiles.length, UsersRound], ['ratio', profiles.length ? counts.map(count => pct(count / profiles.length * 100)).join(' / ') : '—', HeartHandshake],
        ['lift', feedback.length ? (lift > 0 ? '+' : '') + lift.toFixed(2) : '—', ArrowUpRight], ['samples', feedback.length, GraduationCap],
      ].map(([label, value, Icon]) => <section className="panel kpi" key={label}><span className="icon-box"><Icon size={19}/></span><h3>{t(label)}</h3><strong>{value}</strong></section>)}
    </div>
    <div className="two-col">
      <Chart title={t('supply')} caption={t('customSlotAverages')} data={supply} domain={[0,5]} series={[[ 'teach', t('teach') ], ['learn', t('learn')]]}/>
      <Chart title={t('ratingChart')} data={ratings} domain={[0,5]} series={[[ 'value', t('rating') ]]} empty={!feedback.length && <p className="chart-empty">{t('noFeedback')}</p>}/>
    </div>
    <div className="stack community">
      <div className="segment">{[['origin','byOrigin'],['department','byDept']].map(([key,label]) => <button key={key} aria-pressed={community === key} onClick={() => setCommunity(key)}>{t(label)}</button>)}</div>
      <Chart title={t('community')} data={communityData} series={[[ 'value', t('learners') ]]}/>
    </div>
  </div>
}
