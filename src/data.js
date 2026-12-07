import { customNameField, customSlots, skills } from './utils/matchingAlgorithm.js'

export { grades } from './utils/matchingAlgorithm.js'

export const departmentLabels = {
  'School of Intelligent Manufacturing Ecosystem': '智造生态学院',
  'School of Robotics': '智能机器人学院',
  'School of Mathematics and Physics': '数学物理学院',
  'School of CHIPS': '芯片学院',
  'School of AI and Advanced Computing': '人工智能与先进技术学院',
  'School of Finance and Industry': '产金融合学院',
  'School of Science': '生命与自然科学学院',
  'Design School': '设计学院',
  'International Business School Suzhou - IBSS': '西浦国际商学院',
  'Entrepreneurship and Enterprise Hub': '创业与企业港',
  'Academy of Future Education': '未来教育学院',
  'School of Humanities and Social Sciences': '人文社科学院',
  'Academy of Film and Creative Technology': '影视与创意科技学院',
}

export const departments = Object.keys(departmentLabels)
export const phdDepartments = [
  'School of Science',
  'Academy of Future Education',
  'School of Humanities and Social Sciences',
  'Design School',
  'School of AI and Advanced Computing',
  'School of Mathematics and Physics',
  'School of Finance and Industry',
  'Entrepreneurship and Enterprise Hub',
  'International Business School Suzhou - IBSS',
]
export const contactPlatforms = ['wechat', 'qq', 'email', 'instagram', 'whatsapp', 'other']

const legacyDepartments = new Map([
  ['Education', 'Academy of Future Education'],
  ['Computer Science', 'School of AI and Advanced Computing'],
  ['IBSS', 'International Business School Suzhou - IBSS'],
  ['Architecture & Design', 'Design School'],
  ...Object.entries(departmentLabels).map(([name, label]) => [label, name]),
])

export const normalizeDepartment = value => legacyDepartments.get(value) ?? value

const directions = ['teach', 'learn']
export const emptyProfile = {
  nickname: '', origin: 'domestic', department: departments[0], grade: '', bio: '',
  contact_platform: '', contact_info: '',
  weekly_teach_hours: 3, weekly_learn_hours: 3,
  ...Object.fromEntries(directions.flatMap(type => skills.map(skill => [`${type}_${skill}`, 3]))),
  ...Object.fromEntries(directions.flatMap(type => customSlots.map((_, index) => [customNameField(type, index), '']))),
}

function profile(nickname, origin, department, grade, teach, learn, customTeach, customLearn, contact, bio, [weekly_teach_hours, weekly_learn_hours]) {
  return {
    nickname, origin, department, grade, bio, weekly_teach_hours, weekly_learn_hours,
    contact_platform: contact[0], contact_info: contact[1],
    ...Object.fromEntries(skills.flatMap((skill, i) => [[`teach_${skill}`, teach[i]], [`learn_${skill}`, learn[i]]])),
    ...Object.fromEntries(customSlots.flatMap((_, i) => [[customNameField('teach', i), customTeach[i]], [customNameField('learn', i), customLearn[i]]])),
  }
}

export const demoUser = profile(
  'Jade Compass', 'domestic', 'Academy of Future Education', 'masters',
  [2, 5, 4, 4, 2], [5, 1, 2, 4, 5], ['Python', 'Learning Design'], ['SPSS', 'IELTS Speaking'],
  ['wechat', 'tandem_demo_jade'], 'Interested in inclusive classroom design.', [3, 4],
)
export const demoProfiles = [
  profile('Atlas Notes', 'international', 'Academy of Future Education', 'masters',
    [5, 2, 2, 5, 4], [1, 5, 4, 2, 3], ['IELTS Speaking', 'SPSS'], ['Learning Design', 'Python'],
    ['email', 'atlas.notes@example.invalid'], 'Interested in bilingual learning journals.', [4, 3]),
  profile('Pixel Fern', 'international', 'Design School', 'year_3',
    [4, 1, 3, 2, 5], [2, 5, 4, 3, 1], ['SketchUp', 'Figma'], ['Python', 'Presentation Design'],
    ['instagram', '@tandem_demo_pixel'], 'Makes diagrams and prototypes for studio projects.', [2, 4]),
  profile('Cobalt Byte', 'international', 'School of AI and Advanced Computing', 'year_4',
    [5, 2, 5, 3, 2], [1, 5, 1, 4, 4], ['Python', 'Git'], ['Presentation Design', 'Figma'],
    ['whatsapp', '+1 202-555-0101'], 'Enjoys explaining Python and data wrangling.', [5, 2]),
  profile('Paper Lantern', 'domestic', 'Academy of Future Education', 'phd',
    [3, 5, 2, 5, 3], [5, 1, 4, 2, 4], ['SPSS', 'Academic Presentations'], ['Python', 'IELTS Speaking'],
    ['qq', '001049752'], 'Exploring peer feedback in postgraduate education.', [3, 3]),
  profile('Market Maple', 'international', 'International Business School Suzhou - IBSS', 'year_2',
    [5, 2, 3, 4, 3], [1, 5, 3, 3, 4], ['Excel', 'Case Interviews'], ['SPSS', 'Data Visualisation'],
    ['email', 'market.maple@example.invalid'], 'Enjoys interpreting business case studies.', [2, 2]),
  profile('Lotus Logic', 'domestic', 'School of Robotics', 'year_4',
    [3, 5, 5, 3, 2], [5, 1, 1, 4, 5], ['Robotics', 'Git'], ['IELTS Speaking', 'Figma'],
    ['wechat', 'tandem_demo_lotus'], 'Practising how to present technical findings.', [4, 5]),
  profile('Cedar Sketch', 'international', 'Design School', 'masters',
    [4, 2, 2, 3, 5], [2, 5, 5, 4, 1], ['Figma', 'Presentation Design'], ['Learning Design', 'Python'],
    ['whatsapp', '+1 202-555-0102'], 'Works on visual storytelling for climate projects.', [5, 3]),
  profile('Silk Circuit', 'domestic', 'School of CHIPS', 'year_2',
    [4, 5, 5, 3, 3], [4, 1, 1, 5, 4], ['Python', 'Data Visualisation'], ['Arduino', 'Excel'],
    ['qq', '001127384'], 'Building a campus data visualization.', [3, 1]),
  profile('Bamboo Grid', 'domestic', 'School of Intelligent Manufacturing Ecosystem', 'year_1',
    [3, 5, 3, 3, 5], [5, 1, 4, 5, 1], ['Arduino', 'SketchUp'], ['Robotics', 'Academic Presentations'],
    ['wechat', 'tandem_demo_bamboo'], 'Interested in accessible campus design.', [1, 3]),
  profile('North Quill', 'international', 'School of Humanities and Social Sciences', 'phd',
    [5, 3, 2, 5, 3], [1, 5, 5, 2, 4], ['Qualitative Interviews', 'IELTS Speaking'], ['Learning Design', 'SPSS'],
    ['instagram', '@tandem_demo_quill'], 'Practises qualitative research methods.', [6, 4]),
  profile('River Ledger', 'domestic', 'School of Finance and Industry', 'year_1',
    [3, 5, 4, 4, 2], [5, 1, 3, 3, 5], ['Excel', 'Case Interviews'], ['Data Visualisation', 'IELTS Speaking'],
    ['qq', '001263895'], 'Likes working with spreadsheet models.', [2, 5]),
  profile('Orchid Studio', 'domestic', 'Academy of Film and Creative Technology', 'year_3',
    [4, 5, 2, 3, 5], [4, 1, 5, 5, 2], ['Presentation Design', 'Video Editing'], ['Figma', 'Creative Writing'],
    ['wechat', 'tandem_demo_orchid'], 'Exploring graphics for bilingual presentations.', [3, 6]),
]
export const localDemoProfiles = () => demoProfiles.map((entry, index) => ({ ...entry, id: 'demo-' + index, created_at: new Date().toISOString() }))
