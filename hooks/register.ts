import type { Register } from 'claude-code'

// The "h:" prefix: case-insensitive, leading whitespace ignored.
const PREFIX = /^\s*h:\s*/i
const MODEL = 'haiku'

export const register: Register = on => {
  // Set by prompt.submit, consumed by the next main-loop turn.start.
  let pending = false
  // Main-loop turns that run on Haiku.
  const haikuTurns = new Set<string>()

  on('prompt.submit', ($, e, next) => {
    if (e.command || e.isMeta || !PREFIX.test(e.text)) return next(e)
    const text = e.text.replace(PREFIX, '')
    if (text.length === 0) return next(e)
    pending = true
    // The system prompt still names the session model; tell the model which one runs this turn.
    const note =
      `This turn runs on ${MODEL} through the haiku-prefix mod (the user sent the message with the "h:" prefix, which the mod removed). ` +
      'The model name in the system prompt does not apply to this turn; if asked, say you are Haiku.'
    return next({ ...e, text, context: [...(e.context ?? []), note] })
  }).catch(($, e, next) => {
    // If the hook fails, the message goes to the session model unchanged.
    pending = false
    return next(e)
  })

  on('turn.start', ($, e, next) => {
    if (pending && e.agentId === undefined && e.text !== '') {
      pending = false
      haikuTurns.add(e.turnId)
      $.ui.status(`⚡ ${MODEL}`)
    }
    return next(e)
  })

  // Only the flagged turn's main-loop requests go to Haiku; subagents keep their own models.
  on('turn.step', async function* ($, e, next) {
    if (e.agentId === undefined && haikuTurns.has(e.turnId)) {
      return yield* next({ ...e, model: MODEL })
    }
    return yield* next(e)
  })

  on('turn.complete', ($, e, next) => {
    if (haikuTurns.delete(e.turnId)) $.ui.status(undefined)
    return next(e)
  })
}
