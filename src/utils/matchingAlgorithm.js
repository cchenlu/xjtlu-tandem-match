export const skills = ['english', 'mandarin', 'coding', 'research', 'design']
export const customSlots = ['research', 'design']
export const factors = ['lang', 'skill', 'culture', 'grade']
export const grades = ['year_1', 'year_2', 'year_3', 'year_4', 'masters', 'phd']
export const defaultWeights = [0.35, 0.35, 0.15, 0.15]

export function normalizeWeights(weights) {
  const sum = weights.reduce((total, weight) => total + weight, 0)
  return sum ? weights.map(weight => weight / sum) : defaultWeights
}

export function gradeAlignment(firstGrade, secondGrade) {
  const first = grades.indexOf(firstGrade)
  const second = grades.indexOf(secondGrade)
  if (first < 0 || second < 0) return 50
  const gap = Math.abs(first - second)
  return gap === 0 ? 100 : gap === 1 ? 75 : 50
}

export const isWeeklyHour = value => Number.isInteger(value) && value >= 1 && value <= 10

function directionalHours(teach, learn) {
  if (!isWeeklyHour(teach) || !isWeeklyHour(learn)) return 50
  return 100 * (9 - Math.abs(teach - learn)) / 9
}

export function weeklyHoursCompatibility(user, peer) {
  return (directionalHours(user.weekly_teach_hours, peer.weekly_learn_hours)
    + directionalHours(peer.weekly_teach_hours, user.weekly_learn_hours)) / 2
}

export function customNameField(type, index) {
  return `custom_${type}_${index + 1}_name`
}

function normalizeSkillName(name) {
  return name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()
}

function rating(profile, type, skill) {
  return Number(profile[`${type}_${skill}`]) || 0
}

export function getDirectionalSkills(teacher, learner) {
  const fixed = skills.slice(0, 3).map(skill => ({
    skill, name: '', strength: rating(teacher, 'teach', skill), need: rating(learner, 'learn', skill),
  }))
  const interests = new Map()
  customSlots.forEach((slot, index) => {
    const key = normalizeSkillName(learner[customNameField('learn', index)] ?? '')
    if (key) interests.set(key, Math.max(interests.get(key) ?? 0, rating(learner, 'learn', slot)))
  })
  const custom = customSlots.map((slot, index) => {
    const name = teacher[customNameField('teach', index)]?.trim() ?? ''
    return {
      skill: `customSkill${index + 1}`,
      name,
      strength: rating(teacher, 'teach', slot),
      need: interests.get(normalizeSkillName(name)) ?? 0,
    }
  })
  return [...fixed, ...custom]
}

export function directionalFit(need, strength) {
  return (need * strength / 25) * 100
}

export function rankMatches(user, profiles, weights = defaultWeights) {
  return profiles.filter(peer => peer.id !== user.id).map(peer => {
    const directions = [getDirectionalSkills(peer, user), getDirectionalSkills(user, peer)]
    const fits = directions.map(rows => rows.map(row => directionalFit(row.need, row.strength)))
    const mutual = skills.map((_, index) => (fits[0][index] + fits[1][index]) / 2)
    const gradeScore = gradeAlignment(user.grade, peer.grade)
    const hoursScore = weeklyHoursCompatibility(user, peer)
    const scores = [
      (mutual[0] + mutual[1]) / 2,
      (mutual[2] + mutual[3] + mutual[4]) / 3,
      user.origin === peer.origin ? 50 : 100,
      (gradeScore + hoursScore) / 2,
    ]
    const total = scores.reduce((sum, score, index) => sum + score * weights[index], 0)
    const highlights = fits.map((values, index) => directions[index][values.indexOf(Math.max(...values))])
    return { peer, scores, total, highlights, gradeScore, hoursScore }
  }).sort((a, b) => b.total - a.total || a.peer.nickname.localeCompare(b.peer.nickname))
}
