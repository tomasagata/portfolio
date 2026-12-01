/** The Experience dialogs, addressed by URL hash: /experience#years and so on. */
export const panels = ['years', 'current', 'credentials', 'stack'] as const
export type Panel = (typeof panels)[number]

export const isPanel = (value: string): value is Panel => (panels as readonly string[]).includes(value)
