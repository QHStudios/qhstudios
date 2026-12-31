import type { CreateRoomResponse, QuizErrorCode } from '#shared/quiz'

/**
 * Small browser-side helpers for the quiz pages. Nothing here is reactive;
 * the live connection is `useQuizSocket`.
 */

/** The port `npm run dev:worker` listens on. */
const DEV_WORKER_PORT = 8787

/**
 * Where the quiz API lives. In production the Worker shares an origin with the
 * page. Under `nuxt dev` there is no Worker on :3000, so the page talks to
 * `wrangler dev` on its own port, on whatever hostname the page was opened
 * with (so a phone on the same network reaches the same machine).
 *
 * A forwarded port (a VS Code dev tunnel, a Codespace) has no port in its
 * address: the port is part of the hostname, as in
 * `abc123-3000.euw.devtunnels.ms`. The Worker's port is then forwarded under
 * the same name with its own number, so that is where the page looks.
 */
export function quizApiOrigin(): string {
  if (!import.meta.dev) return location.origin

  const forwarded = location.port ? null : location.hostname.match(/^([^.]+)-\d+(\..+)$/)
  if (forwarded) return `${location.protocol}//${forwarded[1]}-${DEV_WORKER_PORT}${forwarded[2]}`

  return `${location.protocol}//${location.hostname}:${DEV_WORKER_PORT}`
}

export async function createQuizRoom(): Promise<CreateRoomResponse> {
  const response = await fetch(`${quizApiOrigin()}/api/quiz/rooms`, { method: 'POST' })
  if (!response.ok) throw new Error(`Could not create a room (${response.status})`)
  return await response.json()
}

/** What to tell a person for each reason the server can give. In Danish, like
    everything else the quiz says. */
export const quizErrorText: Record<QuizErrorCode, string> = {
  bad_request: 'Noget gik galt. Prøv igen.',
  room_not_found: 'Der er ikke noget rum med den kode. Tjek skærmen.',
  room_full: 'Rummet er fyldt.',
  room_closed: 'Værten har lukket rummet.',
  name_taken: 'Der er allerede en, der hedder det.',
  invalid_name: 'Skriv et navn først.',
  forbidden: 'Denne skærm er ikke vært for det rum.',
  kicked: 'Værten har fjernet dig fra rummet.',
  replaced: 'Rummet blev åbnet i en anden fane på denne enhed.',
}

/**
 * A random secret for this browser. Not `crypto.randomUUID()`: that only
 * exists on secure origins, and a phone testing against a dev machine over
 * plain http on the local network is not one.
 */
export function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/* localStorage throws outright in some privacy modes, so every access is
   guarded. Losing it only costs the "pick up where you left off" on reload. */

export function readStored<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function writeStored(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Nothing to do.
  }
}

export function clearStored(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Nothing to do.
  }
}

/** Points as they are shown: 12450 becomes "12.450". */
export function quizPoints(points: number): string {
  return points.toLocaleString('da-DK')
}

/** How long an answer took, as it is shown: 3240 ms becomes "3,2 s". */
export function quizSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1).replace('.', ',')} s`
}

/** Sips as they are written: "1 tår", "3 tåre". */
export function quizSips(sips: number): string {
  return sips === 1 ? '1 tår' : `${sips} tåre`
}

/** A list of names as it is said: "Ane", "Ane og Bo", "Ane, Bo og Cia". */
export function quizNames(names: string[]): string {
  if (names.length < 2) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} og ${names.at(-1)}`
}

/** The letter of a choice: 0 is "A". */
export function quizLetter(index: number): string {
  return String.fromCharCode(65 + index)
}

/** How a clip is being played, as it is announced. */
export function quizTwist(twist: 'none' | 'reverse' | 'slow' | 'fast'): string {
  return { none: '', reverse: 'Baglæns', slow: 'Slowmotion', fast: 'Speedet op' }[twist]
}

/** How a song did on the chart in a month: "3 uger som nr. 1", or its best place. */
export function quizHitFact(fact: { ones: number; best: number }): string {
  if (fact.ones > 0) return `${fact.ones} ${fact.ones === 1 ? 'uge' : 'uger'} som nr. 1`
  return `Højest nr. ${fact.best}`
}

/**
 * How long each contestant has the screen in the intro's roll call, in
 * seconds: one bar at 120 beats to the minute. Keep it to whole beats (half
 * seconds), so the doors still shut on a beat.
 */
export const QUIZ_INTRO_CARD_SECONDS = 2

/** The stretch of the intro's soundtrack that was written for the roll call, in seconds. */
const INTRO_ROLL_FROM = 8
const INTRO_ROLL_TO = 16

/** How long the roll call is for a room of `contestants`, in seconds. */
export function quizIntroRoll(contestants: number): number {
  return Math.max(contestants, 0) * QUIZ_INTRO_CARD_SECONDS
}

/**
 * The intro's soundtrack has four bars for the roll call (seconds 8 to 16),
 * and the roll call is as long as the room is big. These are the stretches of
 * the soundtrack to play one after the other so that the music is as long as
 * the scene (`QuizIntro`): a small room leaves the end of those four bars
 * out, a big one goes round them again. They are the same two-bar groove
 * twice, so going round is not heard. A stretch with no `to` plays to the end.
 */
export function quizIntroParts(contestants: number): { from: number; to?: number }[] {
  const bars = INTRO_ROLL_TO - INTRO_ROLL_FROM
  let left = quizIntroRoll(contestants)
  const parts: { from: number; to?: number }[] = [{ from: 0, to: INTRO_ROLL_FROM + Math.min(left, bars) }]
  for (left -= bars; left > 0; left -= bars) {
    parts.push({ from: INTRO_ROLL_FROM, to: INTRO_ROLL_FROM + Math.min(left, bars) })
  }
  // Straight on where nothing is left out: no cut to make.
  const last = parts[parts.length - 1]!
  if (last.to === INTRO_ROLL_TO) delete last.to
  else parts.push({ from: INTRO_ROLL_TO })
  return parts
}
