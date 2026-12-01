// Chat drawer copy. Text in [brackets] is a placeholder.

export const chatPrompts = ['How does he fit this role?', 'Biggest project?', 'Show me a related app']

/** The sample exchange shown when the drawer opens. */
export const sampleExchange = {
  question: '[Recruiter question, e.g. Has he run Kafka in production?]',
  answer:
    '[Short answer drawn from the career record, two or three sentences, naming the role and what was built.]',
  app: { name: '[App name]', url: '#' },
  source: 'source: [Role] at [Company], [years]',
}

/** Shown for anything typed until the chat is connected to the career record. */
export const stubAnswer = '[Answer drawn from the career record]'
