/**
 * The quiz protocol: everything the browser and the Worker have to agree on.
 *
 * Imported by both sides (`#shared/quiz` in the app, a relative path in
 * `worker/`), so it must stay plain TypeScript: no Vue, no Nuxt, no Workers
 * runtime types.
 */

export const MAX_PLAYERS = 10
export const NAME_MAX_LENGTH = 16

/**
 * Room codes are consonants only. Four random letters from the full alphabet
 * spell a word often enough to be awkward on a TV; without vowels they cannot.
 * 20^4 is 160,000 codes, plenty for rooms that live a few hours.
 */
export const CODE_ALPHABET = 'BCDFGHJKLMNPQRSTVWXZ'
export const CODE_LENGTH = 4

/**
 * Where a room is in its life.
 *
 * - `lobby`: people are joining.
 * - `intro`: the show opens and the host is presented. The TV plays it and
 *   moves the room on when it is over.
 * - `select`: the game selector, where every game starts and ends.
 * - `game`: a game is being played. Which one, and how far along it is, is
 *   in `RoomState.game`.
 */
export type RoomPhase = 'lobby' | 'intro' | 'select' | 'game'

// ---------------------------------------------------------------------------
// The year game: a clip plays, everyone guesses the year the song came out.
// ---------------------------------------------------------------------------

/** How many songs a game is, unless the host types another number. */
export const YEAR_ROUNDS_DEFAULT = 20
/** How long the TV waits for answers before it shows the right one. */
export const YEAR_SECONDS = 45
/** The earliest year anyone may guess. */
export const YEAR_MIN = 1900

/**
 * Points are for being right and for being quick.
 *
 * Being right: the exact year is worth `YEAR_POINTS`, and a tenth of that is
 * lost for each year off, so ten years out is worth nothing. A right "before
 * or after" is worth `COMPARE_POINTS`: less, because a coin gets it half the
 * time.
 *
 * Being quick: that figure is then scaled by how fast the answer came. An
 * answer in the first `SPEED_GRACE_MS` keeps all of it (the record scratch
 * that cuts the song in takes about half of that, and nobody can type a
 * year faster than the rest anyway). From
 * there it shrinks evenly, down to `SPEED_FLOOR` of it for an answer as the
 * clock runs out. A wrong answer is worth nothing however fast it was.
 */
export const YEAR_POINTS = 1000
export const YEAR_SPAN = 10
export const COMPARE_POINTS = 500
export const SPEED_FLOOR = 0.5
export const SPEED_GRACE_MS = 6000

/**
 * Drinks.
 *
 * To hand out: a player who hits the year exactly hands out `SIPS_EXACT`
 * sips, and one who takes the lead from someone else (or is the first to
 * have it) hands out `SIPS_LEAD`.
 *
 * To drink yourself:
 * - `SIPS_FAR` for a guess `YEAR_SPAN` years or more from the year.
 * - `SIPS_WRONG_SIDE` for the wrong side of a "before or after".
 * - `SIPS_SLOWEST` for the slowest answer of the round, when at least two
 *   answered.
 * - `SIPS_LAST` for being last on the board after every `LAST_EVERY`th
 *   song.
 * Not answering costs nothing: no points, and no sips either.
 *
 * And now and then, between two songs, everyone drinks together: a toast
 * comes after every `TOAST_EVERY[0]` to `TOAST_EVERY[1]` songs, and nobody
 * knows which.
 */
export const SIPS_EXACT = 3
export const SIPS_LEAD = 2
export const SIPS_FAR = 2
export const SIPS_WRONG_SIDE = 1
export const SIPS_SLOWEST = 1
export const SIPS_LAST = 3
export const LAST_EVERY = 5
export const TOAST_EVERY = [3, 6] as const

/** What share of the points an answer keeps, given how long it took. */
export function speedFactor(elapsedMs: number, seconds = YEAR_SECONDS): number {
  const window = seconds * 1000 - SPEED_GRACE_MS
  const late = Math.min(Math.max((elapsedMs - SPEED_GRACE_MS) / window, 0), 1)
  return 1 - (1 - SPEED_FLOOR) * late
}

/** What a guess at the year is worth. */
export function yearPoints(guess: number, year: number, elapsedMs: number): number {
  const accuracy = Math.max(0, 1 - Math.abs(guess - year) / YEAR_SPAN)
  return Math.round(YEAR_POINTS * accuracy * speedFactor(elapsedMs))
}

/** What a right "before or after" is worth. */
export function comparePoints(elapsedMs: number): number {
  return Math.round(COMPARE_POINTS * speedFactor(elapsedMs))
}

/** A song, named. Only ever sent once its round is over. */
export interface SongCard {
  title: string
  artist: string
  year: number
}

/** What every game's result for a player has. */
export interface ResultBase {
  playerId: string
  /** How long the answer took, in milliseconds. Null: no answer. */
  ms: number | null
  points: number
  /** This round put the player in the lead. */
  tookLead: boolean
  /** How many sips the player may hand out for the round. */
  sips: number
  /** The slowest answer of the round. */
  slowest: boolean
  /** Last on the board, on a round where that costs. */
  last: boolean
  /** How many sips the player has to drink for the round. */
  drink: number
}

export interface YearResult extends ResultBase {
  /** The year guessed, or -1 / 1 for before / after. Null: no answer. */
  guess: number | null
  /** The year, exactly. */
  exact: boolean
  /** Ten years or more off. */
  far: boolean
  /** The wrong side of a "before or after". */
  wrongSide: boolean
}

/** What every game tells the room about itself. */
export interface GameBase {
  /** Which song this is, counting from 1, and how many there are. */
  round: number
  rounds: number
  /**
   * - `listen`: the clip is playing and the phones are answering.
   * - `reveal`: the answer, and what everyone guessed.
   * - `toast`: everyone drinks together, between two songs.
   * - `final`: the last song is over; the standings.
   */
  step: 'listen' | 'reveal' | 'toast' | 'final'
  /** How long the TV waits for answers before it shows the right one. */
  seconds: number
  /**
   * What the TV plays. It says nothing about which song it is. Null when
   * the round has no clip of its own: the hits game until the answer (it
   * plays its four choices instead), and the year in review always.
   */
  clip: { id: string; url: string } | null
  /** Who has answered so far. Not what they answered. */
  answered: string[]
  /** The song, from `reveal` on. Always null in the year in review. */
  answer: SongCard | null
}

export interface YearGame extends GameBase {
  kind: 'year'
  /**
   * - `year`: guess the year.
   * - `compare`: is this song from before or after the previous one
   *   (`against`)? The answer is -1 for before and 1 for after.
   */
  mode: 'year' | 'compare'
  against: SongCard | null
  /** What everyone guessed and scored, best first, from `reveal` on. */
  results: YearResult[]
}

// ---------------------------------------------------------------------------
// The song game: a clip plays, everyone names the artist and the song. Some
// clips are played backwards, some too slow and some too fast.
// ---------------------------------------------------------------------------

/**
 * Typing two things on a phone takes longer than typing a year; picking one
 * of four takes less.
 */
export const SONG_SECONDS = 60
export const SONG_CHOICE_SECONDS = 30

/**
 * How the players answer. `text`: they type the artist and the title, and
 * the room decides whether what they typed is close enough (`shared/match.ts`).
 * `choice`: they pick one of four songs.
 */
export type SongInput = 'text' | 'choice'
export const SONG_CHOICES = 4

/** How a round's clip is played. */
export type Twist = 'none' | 'reverse' | 'slow' | 'fast'

/** The speed of each twist. Speed and pitch go together, like a record. */
export const TWIST_RATE: Record<Twist, number> = { none: 1, reverse: 1, slow: 0.72, fast: 1.42 }

/**
 * Points: `SONG_POINTS` for the artist and the same for the title (typed),
 * or both at once for picking the right song of four. A song played
 * backwards is worth `REVERSE_BONUS` times as much. Speed counts as in the
 * year game.
 */
export const SONG_POINTS = 500
export const REVERSE_BONUS = 2

/**
 * Drinks in the song game: both the artist and the title right (or the right
 * pick) hands out `SIPS_FULL`; an answer with nothing right in it costs
 * `SIPS_NONE` (no answer costs nothing). The lead, the slowest answer, last place and the toasts are
 * as in the year game.
 */
export const SIPS_FULL = 2
export const SIPS_NONE = 1

/** What an answer in the song game is worth. */
export function songPoints(
  parts: number,
  twist: Twist,
  elapsedMs: number,
  seconds = SONG_SECONDS,
): number {
  const bonus = twist === 'reverse' ? REVERSE_BONUS : 1
  return Math.round(SONG_POINTS * parts * bonus * speedFactor(elapsedMs, seconds))
}

export interface SongResult extends ResultBase {
  /** What was typed, when the answers are typed. */
  artist: string
  title: string
  /** Which of the choices was picked, when they are picked. Null: none. */
  pick: number | null
  artistOk: boolean
  titleOk: boolean
  /** Both right. */
  full: boolean
  /** An answer with nothing right in it. */
  none: boolean
}

export interface SongGame extends GameBase {
  kind: 'song'
  input: SongInput
  twist: Twist
  /** The songs to pick from, when the answers are picked. */
  choices: { title: string; artist: string }[]
  /** Which of them is right, from `reveal` on. */
  right: number | null
  results: SongResult[]
}

// ---------------------------------------------------------------------------
// The hits game: a month of the year that is ending, and four songs. Which
// of them was number one for the most weeks that month?
// ---------------------------------------------------------------------------

/**
 * The TV plays a bit of each of the four songs in turn, `HITS_CLIP_SECONDS`
 * each, and the clock leaves a little time after the last of them.
 */
export const HITS_CLIP_SECONDS = 7
export const HITS_SECONDS = 40
/** What the right pick is worth at once. */
export const HITS_POINTS = 1000

/** What a right pick in the hits game is worth. */
export function hitsPoints(elapsedMs: number): number {
  return Math.round(HITS_POINTS * speedFactor(elapsedMs, HITS_SECONDS))
}

/** How a song did on the chart in the month asked about. */
export interface HitFact {
  /** Weeks at number one, and its highest place, in that month. */
  ones: number
  best: number
}

/** One of the four songs of a month: what it is, its cover and its clip. */
export interface HitChoice {
  title: string
  artist: string
  art: string | null
  clip: { id: string; url: string } | null
}

/**
 * One month a round, January to December. The songs and the facts are from
 * Hitlisten's Track Top-40 (`worker/hits/hits.json`). It is answered and
 * marked like the song game with choices, and drinks are the same: the
 * right pick hands out `SIPS_FULL`, a wrong one costs `SIPS_NONE`.
 * While people pick, the TV plays the four songs one after the other and
 * lights up the one that is playing; the winner's clip plays under the answer.
 */
export interface HitsGame extends GameBase {
  kind: 'hits'
  /** The month asked about, in Danish, and its year. */
  month: string
  year: number
  choices: HitChoice[]
  /** Which of them is right, and how each one did, from `reveal` on. */
  right: number | null
  facts: HitFact[]
  results: SongResult[]
}

// ---------------------------------------------------------------------------
// The year in review ("Året der gik"): no music. A question about something
// that happened in the year that is ending, and four answers to pick from.
// ---------------------------------------------------------------------------

/** How long there is to read and pick, and what the right pick is worth. */
export const RECAP_SECONDS = 30
export const RECAP_POINTS = 1000
/** How many questions a game is, unless the host types another number. */
export const RECAP_ROUNDS_DEFAULT = 15

/** What a right pick in the year in review is worth. */
export function recapPoints(elapsedMs: number): number {
  return Math.round(RECAP_POINTS * speedFactor(elapsedMs, RECAP_SECONDS))
}

/**
 * The questions are in `worker/recap/recap.json`. It is answered, marked and
 * drunk to like the hits game: the right pick hands out `SIPS_FULL`, a wrong
 * one costs `SIPS_NONE`. Nothing plays but the lobby's music.
 */
export interface RecapGame extends GameBase {
  kind: 'recap'
  /** The year the questions are about. */
  year: number
  /** What the question is about ("Sport", "Danmark"), and the question. */
  topic: string
  question: string
  choices: string[]
  /** Which of them is right, and a line more about it, from `reveal` on. */
  right: number | null
  note: string | null
  results: SongResult[]
}

export type QuizGame = YearGame | SongGame | HitsGame | RecapGame
export type GameKind = QuizGame['kind']

/**
 * The party animals. Everyone in the room gets one when they join, and can
 * swap it for any that is free; no two people ever choose the same one. The
 * drawings live in `app/components/quiz/QuizMascot.vue`; this list is what
 * the room deals from.
 */
export const MASCOTS = [
  'racer',
  'rider',
  'pilot',
  'astronaut',
  'diver',
  'skier',
  'linebacker',
  'goalie',
  'fencer',
  'luchador',
  'viking',
  'knight',
] as const

/**
 * Whoever runs the night from their phone is not one of the contestants and
 * does not look like one: every host is a Greek god, thunderbolt and all. It
 * is nobody's to pick, and a host who goes back to playing gets a
 * contestant's face again.
 */
export const HOST_MASCOT = 'god'

export type MascotId = (typeof MASCOTS)[number] | typeof HOST_MASCOT

export interface QuizPlayer {
  /** Public id. Safe to show to everyone in the room. */
  id: string
  name: string
  mascot: MascotId
  /** Whether this player has a live socket right now. */
  connected: boolean
}

export interface RoomState {
  code: string
  phase: RoomPhase
  /** The people playing. This is the list a game mode scores. */
  players: QuizPlayer[]
  /**
   * The people running the quiz from their phones. They are not playing: they
   * are never in `players`, never on a scoreboard, and do not take one of the
   * `maxPlayers` seats.
   *
   * The host screen is a PC plugged into the TV, across the room from whoever
   * is running the night. So that person joins on their phone like everyone
   * else and is then moved here from the screen. Nothing secret is ever shown
   * on the TV: the only way to become a controller is to be picked there.
   */
  controllers: QuizPlayer[]
  hostConnected: boolean
  /** How many can play. Controllers are on top of this. */
  maxPlayers: number
  /**
   * How loud the TV is, from 0 to 1. It lives in the room and not on the TV
   * so that the host can turn it down from the phone in their hand.
   */
  volume: number
  /** The game being played, while `phase` is `game`. */
  game: QuizGame | null
  /** Everyone's points for the night, by player id. */
  scores: Record<string, number>
  /** How many songs there are to play, which is the longest a game can be. */
  songs: number
  /** The same for the year in review: how many questions there are. */
  questions: number
}

/** How loud a new room starts out. */
export const DEFAULT_VOLUME = 0.7

export type QuizErrorCode =
  | 'bad_request'
  | 'room_not_found'
  | 'room_full'
  | 'room_closed'
  | 'name_taken'
  | 'invalid_name'
  | 'forbidden'
  | 'kicked'
  | 'replaced'

/** Server to browser. */
export type ServerMessage =
  | { type: 'welcome'; role: 'host' }
  | { type: 'welcome'; role: 'player'; playerId: string }
  | { type: 'state'; state: RoomState }
  /** Someone tapped their mascot. Not state: it happens and is gone. */
  | { type: 'confetti'; playerId: string }
  /** Always the last message on a socket: the server closes it straight after. */
  | { type: 'error'; code: QuizErrorCode }

/**
 * Browser to server.
 *
 * `start` (lobby to intro), `menu` (intro to the game selector: sent by the
 * TV when the intro has played, or by a controller to skip it), `lobby`,
 * `kick` and `volume` run the game: accepted from the host screen and from
 * any controller.
 * `play` (start a game from the selector), `next` (move the game on a step:
 * show the answer, the next song, the standings, back to the selector) and
 * `reset` (wipe the points) are accepted from the same two. `menu` also ends
 * a game early. So is `approve`: in the song game, with typed answers, the
 * host can overrule the room and accept an answer it turned down.
 * `controller` (make someone a controller, or put them back among the
 * players) and `close` belong to the room itself and are accepted from the
 * host screen only. `leave`, `confetti` and `mascot` (swap your character
 * for one nobody else has, before a game) are for anyone on a phone, and
 * `answer` for anyone who is playing.
 */
export type ClientMessage =
  | { type: 'start' }
  | { type: 'menu' }
  | { type: 'confetti' }
  | { type: 'mascot'; mascot: MascotId }
  | { type: 'lobby' }
  | { type: 'kick'; playerId: string }
  | { type: 'volume'; value: number }
  | { type: 'play'; game: GameKind; rounds: number; input?: SongInput }
  | { type: 'approve'; playerId: string; part: 'artist' | 'title' }
  | { type: 'next' }
  | { type: 'reset' }
  | { type: 'answer'; value: number | { artist: string; title: string } }
  | { type: 'controller'; playerId: string; on: boolean }
  | { type: 'close' }
  | { type: 'leave' }

/**
 * WebSocket close codes. Anything from 4000 up means "do not reconnect": the
 * server has said something final, and the reason is in the `error` message
 * that precedes the close.
 */
export const CLOSE_FATAL = 4000

/** Keepalive. Answered by the runtime without waking the room. */
export const PING = 'ping'
export const PONG = 'pong'

/** What the create endpoint returns. `hostKey` is the host's secret. */
export interface CreateRoomResponse {
  code: string
  hostKey: string
}

/** Uppercase, strip anything that is not a code letter, cap the length. */
export function normaliseCode(input: string): string {
  return [...input.toUpperCase()]
    .filter((char) => CODE_ALPHABET.includes(char))
    .join('')
    .slice(0, CODE_LENGTH)
}

export function isRoomCode(input: string): boolean {
  return input.length === CODE_LENGTH && normaliseCode(input) === input
}

/** Trim, collapse runs of whitespace, cap the length. Empty means invalid. */
export function normaliseName(input: string): string {
  return input
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, NAME_MAX_LENGTH)
    .trim()
}
