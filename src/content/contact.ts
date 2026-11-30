// Contact page copy. Text in [brackets] is a placeholder.

export const glance = [
  { k: 'Open to', v: '[Full-time · Contract]' },
  { k: 'Work setup', v: '[Remote · Hybrid]' },
  { k: 'Timezone', v: '[UTC−3]' },
  { k: 'Notice period', v: '[n weeks]' },
  { k: 'Work authorization', v: '[Status]' },
  { k: 'Response time', v: 'Within 1 business day' },
]

export const topics = [
  { id: 'role', label: 'Role opportunity' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'other', label: 'Something else' },
] as const

export type TopicId = (typeof topics)[number]['id']
