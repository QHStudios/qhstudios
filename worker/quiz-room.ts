import { DurableObject } from 'cloudflare:workers'
import {
  CLOSE_FATAL,
  DEFAULT_VOLUME,
  LAST_EVERY,
  HOST_MASCOT,
  MASCOTS,
  SIPS_EXACT,
  SIPS_FAR,
  SIPS_LAST,
  SIPS_LEAD,
  SIPS_SLOWEST,
  SIPS_WRONG_SIDE,
  TOAST_EVERY,
  MAX_PLAYERS,
  PING,
  PONG,
  HITS_SECONDS,
  RECAP_ROUNDS_DEFAULT,
  RECAP_SECONDS,
  SIPS_FULL,
  SIPS_NONE,
  SONG_CHOICES,
  SONG_CHOICE_SECONDS,
  SONG_SECONDS,
  YEAR_MIN,
  YEAR_ROUNDS_DEFAULT,
  YEAR_SECONDS,
  YEAR_SPAN,
  comparePoints,
  hitsPoints,
  recapPoints,
  normaliseName,
  songPoints,
  yearPoints,
  type ClientMessage,
  type GameKind,
  type MascotId,
  type QuizErrorCode,
  type QuizGame,
  type ResultBase,
  type RoomPhase,
  type RoomState,
  type ServerMessage,
  type SongCard,
  type SongInput,
  type SongResult,
  type Twist,
  type YearGame,
  type YearResult,
} from '../shared/quiz'
import { matches } from '../shared/match'
import type { Env } from './index'
import SONGS from './songs/songs.json'
import HITS from './hits/hits.json'
import RECAP_FILE from './recap/recap.json'

/**
 * One quiz room. There is one instance of this class per room code, and
 * Cloudflare guarantees it runs single-threaded, so the room's state needs no
 * locking: every join, kick and (later) answer is handled one at a time.
 *
 * Sockets use the hibernation API. Between messages the object can be evicted
 * from memory while the connections stay open, so a lobby that sits idle for
 * ten minutes costs nothing. The price is that nothing may live only in
 * memory: the room and its players are written to storage on every change and
 * read back in the constructor, and what a socket is (host, or which player)
 * rides on the socket itself as an attachment and a tag.
 */

/** A room with nobody connected is deleted this long after it was last used. */
const ROOM_TTL_MS = 6 * 60 * 60 * 1000

interface RoomRecord {
  code: string
  hostKey: string
  phase: RoomPhase
  /** Missing on a room made before the TV had a volume. */
  volume?: number
}

interface PlayerRecord {
  id: string
  /** The player's secret, chosen by their browser. Never sent to anyone. */
  token: string
  name: string
  mascot: MascotId
  /** Running the quiz, not playing it. See `RoomState.controllers`. */
  controller: boolean
}

/** A song as `scripts/quiz-songs.mjs` writes it to `songs/songs.json`. */
interface Song extends SongCard {
  /** Apple's track id. */
  id: string
  /** Where the 30-second clip is. */
  url: string
}

/** An answer: a year, a side or a pick; or an artist and a title, typed. */
type Answer = number | { artist: string; title: string }

type GameResult = YearResult | SongResult

/**
 * A game in progress. This is the whole truth, answers included; what the
 * room is told (`QuizGame`) is cut from it and leaves out anything that would
 * give a song away before its round is over.
 */
interface GameRecord {
  kind: GameKind
  /** The song game: how it is answered, and how each round's clip is played. */
  input?: SongInput
  twists?: Twist[]
  /** The song game with choices: each round's songs to pick from, by id. */
  options?: string[][]
  /**
   * The hits game: for each round (a month of `HITS`), the order its four
   * songs are shown in. 0 is the right one.
   */
  order?: number[][]
  /**
   * The year in review: each round's question, as its place in `RECAP`.
   * `order` is how its four answers are shown, as in the hits game.
   */
  questions?: number[]
  /** The songs of this game, one a round, in order. None in the year in review. */
  songs: Song[]
  /** Which one is up, counting from 0. */
  round: number
  step: QuizGame['step']
  /** When this round's clip was sent out. */
  startedAt?: number
  /** This round's answers, by player id. */
  answers: Record<string, Answer>
  /** How long each of them took, in milliseconds. */
  times?: Record<string, number>
  /** The rounds (counted from 0) that are followed by a toast. */
  toasts?: number[]
  /** This round's results, once it has been revealed. */
  results: GameResult[]
}

type Attachment = { role: 'host' } | { role: 'player'; id: string }

/** The shortest gap between two bursts of confetti from one phone. */
const CONFETTI_EVERY_MS = 250

const HOST_TAG = 'host'
const playerTag = (id: string) => `p:${id}`

export class QuizRoom extends DurableObject<Env> {
  private room: RoomRecord | null = null
  private players: PlayerRecord[] = []
  private game: GameRecord | null = null
  private scores: Record<string, number> = {}
  /** Songs this room has already heard, so a second game brings new ones. */
  private played: string[] = []
  /** When each player last fired confetti. Lost on hibernation, which is fine. */
  private lastConfetti = new Map<string, number>()

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)

    // Pings are answered by the runtime itself, without waking the room.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG))

    // Runs on first use and again after every hibernation. Nothing else is
    // delivered to the object until it has finished.
    ctx.blockConcurrencyWhile(async () => {
      this.room = (await ctx.storage.get<RoomRecord>('room')) ?? null
      this.players = (await ctx.storage.get<PlayerRecord[]>('players')) ?? []
      this.game = (await ctx.storage.get<GameRecord>('game')) ?? null
      this.scores = (await ctx.storage.get<Record<string, number>>('scores')) ?? {}
      this.played = (await ctx.storage.get<string[]>('played')) ?? []
    })
  }

  /**
   * Claim this room code. Called by the Worker over RPC when a host asks for a
   * new room; returns false if the code is already in use so the Worker can
   * try another.
   */
  async create(code: string, hostKey: string): Promise<boolean> {
    if (this.room) return false

    this.room = { code, hostKey, phase: 'lobby' }
    this.players = []
    this.game = null
    this.scores = {}
    this.played = []
    await this.ctx.storage.put({ room: this.room, players: this.players })
    await this.touch()
    return true
  }

  /** Every request that reaches the room is a WebSocket upgrade. */
  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Expected a WebSocket upgrade', { status: 426 })
    }

    const params = new URL(request.url).searchParams
    const { 0: client, 1: server } = new WebSocketPair()

    const refusal = await this.admit(server, params)
    if (refusal) {
      // A browser cannot read the status of a failed upgrade, so a refusal is
      // an accepted socket that says why and then closes. This socket is not
      // handed to the hibernation API and never joins the room.
      server.accept()
      server.send(JSON.stringify({ type: 'error', code: refusal } satisfies ServerMessage))
      server.close(CLOSE_FATAL, refusal)
    }

    return new Response(null, { status: 101, webSocket: client })
  }

  /** Let a socket into the room, or return the reason it may not come in. */
  private async admit(
    server: WebSocket,
    params: URLSearchParams,
  ): Promise<QuizErrorCode | null> {
    if (!this.room) return 'room_not_found'

    const role = params.get('role')

    if (role === 'host') {
      if (params.get('key') !== this.room.hostKey) return 'forbidden'

      // One TV per room. A reload replaces the previous connection.
      this.evict(this.ctx.getWebSockets(HOST_TAG), 'replaced')

      this.ctx.acceptWebSocket(server, [HOST_TAG])
      server.serializeAttachment({ role: 'host' } satisfies Attachment)
      this.send(server, { type: 'welcome', role: 'host' })
      await this.touch()
      this.broadcastState()
      return null
    }

    if (role === 'player') {
      const token = params.get('token') ?? ''
      if (!/^[\w-]{16,64}$/.test(token)) return 'bad_request'

      const name = normaliseName(params.get('name') ?? '')
      let player = this.players.find((p) => p.token === token)

      if (!player) {
        if (!name) return 'invalid_name'
        if (this.playing().length >= MAX_PLAYERS) return 'room_full'
        if (this.nameTaken(name)) return 'name_taken'

        player = {
          id: crypto.randomUUID().slice(0, 8),
          token,
          name,
          mascot: this.dealMascot(),
          controller: false,
        }
        this.players.push(player)
        await this.savePlayers()
      } else if (name && name !== player.name && !this.nameTaken(name, player.id)) {
        // Someone coming back under a new name. If the new name is taken they
        // simply keep the old one.
        player.name = name
        await this.savePlayers()
      }

      // One phone per player. A reload, or the same phone in a second tab,
      // replaces the previous connection.
      this.evict(this.ctx.getWebSockets(playerTag(player.id)), 'replaced')

      this.ctx.acceptWebSocket(server, [playerTag(player.id)])
      server.serializeAttachment({ role: 'player', id: player.id } satisfies Attachment)
      this.send(server, { type: 'welcome', role: 'player', playerId: player.id })
      this.broadcastState()
      return null
    }

    return 'bad_request'
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    if (!this.room || typeof raw !== 'string' || raw.length > 2048) return

    let message: ClientMessage
    try {
      message = JSON.parse(raw)
    } catch {
      return
    }

    const who = ws.deserializeAttachment() as Attachment | null
    if (!who) return

    if (message.type === 'leave') {
      if (who.role === 'player') await this.removePlayer(who.id, null)
      return
    }

    if (message.type === 'confetti') {
      if (who.role === 'player') this.confetti(ws, who.id)
      return
    }

    if (message.type === 'mascot') {
      if (who.role === 'player') await this.pickMascot(who.id, message.mascot)
      return
    }

    if (message.type === 'answer') {
      if (who.role === 'player') await this.answer(who.id, message.value)
      return
    }

    // Everything else runs the game or the room. The screen may do all of it;
    // a controller may run the game; an ordinary player may do none of it.
    const isScreen = who.role === 'host'
    const isController =
      who.role === 'player' && this.players.some((p) => p.id === who.id && p.controller)
    if (!isScreen && !isController) return

    switch (message.type) {
      case 'start':
        if (this.room.phase === 'lobby' && this.playing().length > 0) await this.setPhase('intro')
        break

      case 'menu':
        if (this.room.phase === 'intro' || this.room.phase === 'game') await this.endGame()
        break

      case 'lobby':
        this.game = null
        await this.ctx.storage.delete('game')
        await this.setPhase('lobby')
        break

      case 'play':
        await this.startGame(message.game, message.rounds, message.input)
        break

      case 'approve':
        await this.approve(message.playerId, message.part)
        break

      case 'next':
        await this.nextStep()
        break

      case 'reset':
        this.scores = {}
        await this.ctx.storage.put('scores', this.scores)
        this.broadcastState()
        break

      case 'kick':
        await this.removePlayer(message.playerId, 'kicked')
        break

      case 'volume':
        await this.setVolume(message.value)
        break

      case 'controller':
        if (isScreen) await this.setController(message.playerId, message.on === true)
        break

      case 'close':
        if (isScreen) await this.destroy()
        break
    }
  }

  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    // Finish the closing handshake if the runtime has not already done so.
    try {
      ws.close(code === 1005 || code === 1006 ? 1000 : code)
    } catch {
      // Already closed.
    }

    // Someone's dot on the TV goes grey.
    if (this.room) this.broadcastState(ws)
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    if (this.room) this.broadcastState(ws)
  }

  /** Housekeeping: delete rooms nobody is in any more. */
  async alarm(): Promise<void> {
    if (this.ctx.getWebSockets().some(isOpen)) {
      await this.touch()
      return
    }
    await this.destroy()
  }

  // -------------------------------------------------------------------------

  private async setPhase(phase: RoomPhase): Promise<void> {
    if (!this.room || this.room.phase === phase) return
    this.room.phase = phase
    await this.ctx.storage.put('room', this.room)
    await this.touch()
    this.broadcastState()
  }

  // ---- the games ----------------------------------------------------------

  /** Deal the songs and play the first. Only from the game selector. */
  private async startGame(kind: unknown, wanted: unknown, input: unknown): Promise<void> {
    if (!this.room || this.room.phase !== 'select' || this.playing().length === 0) return
    if (kind !== 'year' && kind !== 'song' && kind !== 'hits' && kind !== 'recap') return
    if (kind === 'hits') {
      await this.startHits()
      return
    }
    if (kind === 'recap') {
      await this.startRecap(wanted)
      return
    }

    const all = playable()
    const asked =
      typeof wanted === 'number' && Number.isInteger(wanted) ? wanted : YEAR_ROUNDS_DEFAULT
    const rounds = Math.min(Math.max(asked, 1), all.length)
    if (rounds < 1) return

    // Songs this room has not heard tonight, as long as there are enough.
    let pool = all.filter((song) => !this.played.includes(song.id))
    if (pool.length < rounds) {
      this.played = this.played.filter((id) => id.startsWith(RECAP_PREFIX))
      pool = all
    }
    const songs = shuffle(pool).slice(0, rounds)
    this.played.push(...songs.map((song) => song.id))

    this.game = {
      kind,
      songs,
      round: 0,
      step: 'listen',
      startedAt: Date.now(),
      answers: {},
      times: {},
      toasts: toastRounds(songs.length),
      results: [],
    }
    if (kind === 'song') {
      this.game.input = input === 'choice' ? 'choice' : 'text'
      // The first song is played straight, so everyone gets the idea first.
      this.game.twists = songs.map((_, round) => (round === 0 ? 'none' : dealTwist()))
      if (this.game.input === 'choice') {
        this.game.options = songs.map((song) => optionsFor(song, all))
      }
    }
    await this.ctx.storage.put({ game: this.game, played: this.played })
    await this.setPhase('game')
  }

  /** The hits game: every month of the year, in order. */
  private async startHits(): Promise<void> {
    // The song of each round is the month's number one: that is what plays
    // under the answer.
    const songs = HITS.flatMap((month): Song[] => {
      const top = month.options[0]
      return top?.id && top.url
        ? [{ id: top.id, url: top.url, title: top.title, artist: top.artist, year: HITS_YEAR }]
        : []
    })
    if (songs.length !== HITS.length) return

    this.game = {
      kind: 'hits',
      songs,
      round: 0,
      step: 'listen',
      startedAt: Date.now(),
      answers: {},
      times: {},
      toasts: toastRounds(songs.length),
      order: HITS.map((month) => shuffle(month.options.map((_, i) => i))),
      results: [],
    }
    await this.ctx.storage.put('game', this.game)
    await this.setPhase('game')
  }

  /** The year in review: as many questions as the host asked for. */
  private async startRecap(wanted: unknown): Promise<void> {
    const asked =
      typeof wanted === 'number' && Number.isInteger(wanted) ? wanted : RECAP_ROUNDS_DEFAULT
    const rounds = Math.min(Math.max(asked, 1), RECAP.length)
    if (rounds < 1) return

    // Questions this room has not had tonight, as long as there are enough.
    const all = RECAP.map((_, i) => i)
    const fresh = (i: number) => !this.played.includes(recapId(i))
    let pool = all.filter(fresh)
    if (pool.length < rounds) {
      this.played = this.played.filter((id) => !id.startsWith(RECAP_PREFIX))
      pool = all
    }
    const questions = shuffle(pool).slice(0, rounds)
    this.played.push(...questions.map(recapId))

    this.game = {
      kind: 'recap',
      songs: [],
      questions,
      round: 0,
      step: 'listen',
      startedAt: Date.now(),
      answers: {},
      times: {},
      toasts: toastRounds(rounds),
      order: questions.map((i) => shuffle((RECAP[i]?.options ?? []).map((_, at) => at))),
      results: [],
    }
    await this.ctx.storage.put({ game: this.game, played: this.played })
    await this.setPhase('game')
  }

  /**
   * In the year game, every fourth song is a "before or after the last one".
   * Not when the two are from the same year, since then neither answer is
   * right.
   */
  private modeOf(game: GameRecord, round = game.round): YearGame['mode'] {
    const song = game.songs[round]
    const last = game.songs[round - 1]
    return last && song && (round + 1) % 4 === 0 && last.year !== song.year ? 'compare' : 'year'
  }

  /**
   * A player's answer. It can be changed until the round is revealed, but
   * the clock that counts is the one on the last change.
   */
  private async answer(playerId: string, value: unknown): Promise<void> {
    const game = this.game
    if (!this.room || this.room.phase !== 'game' || !game || game.step !== 'listen') return
    if (!this.playing().some((p) => p.id === playerId)) return

    let answer: Answer
    if (game.kind === 'song' && game.input !== 'choice') {
      // Typed: an artist and a title, either of which may be left empty.
      if (!value || typeof value !== 'object') return
      const { artist, title } = value as { artist?: unknown; title?: unknown }
      answer = { artist: typed(artist), title: typed(title) }
      if (!answer.artist && !answer.title) return
    } else {
      if (typeof value !== 'number' || !Number.isInteger(value)) return
      if (game.kind === 'hits' || game.kind === 'recap') {
        if (value < 0 || value >= (game.order?.[game.round]?.length ?? 0)) return
      } else if (game.kind === 'song') {
        if (value < 0 || value >= SONG_CHOICES) return
      } else if (this.modeOf(game) === 'compare') {
        if (value !== -1 && value !== 1) return
      } else if (value < YEAR_MIN || value > new Date().getFullYear() + 1) {
        return
      }
      answer = value
    }

    game.answers[playerId] = answer
    game.times = { ...game.times, [playerId]: Date.now() - (game.startedAt ?? Date.now()) }

    // Everyone who is here has answered: no need to wait for the clock.
    const waiting = this.playing().filter((p) => !(p.id in game.answers) && this.isHere(p.id))
    if (waiting.length === 0) {
      await this.reveal()
      return
    }

    await this.ctx.storage.put('game', game)
    this.broadcastState()
  }

  private isHere(playerId: string): boolean {
    return this.ctx.getWebSockets(playerTag(playerId)).some(isOpen)
  }

  /** Mark the round, add the points up, and show the answer. */
  private async reveal(): Promise<void> {
    const game = this.game
    const song = game?.songs[game.round]
    if (!game || game.step !== 'listen') return
    // Every game but the year in review has a song a round.
    if (game.kind !== 'recap' && !song) return

    const ids = this.playing().map((p) => p.id)
    const leaderBefore = leaderOf(ids, this.scores)

    const results = this.playing().map((p): GameResult => {
      const given = game.answers[p.id]
      const base: ResultBase = {
        playerId: p.id,
        ms: given === undefined ? null : (game.times?.[p.id] ?? 0),
        points: 0,
        tookLead: false,
        sips: 0,
        slowest: false,
        last: false,
        drink: 0,
      }
      if (game.kind === 'hits') return this.markPick(game, base, given, hitsPoints)
      if (game.kind === 'recap' || !song) return this.markPick(game, base, given, recapPoints)
      return game.kind === 'song'
        ? this.markSong(game, song, base, given)
        : this.markYear(game, song, base, given)
    })
    results.sort((a, b) => b.points - a.points)

    // The slowest answer, when there is more than one to compare.
    const timed = results.filter((r) => r.ms !== null)
    const longest = Math.max(...timed.map((r) => r.ms ?? 0))
    const slow = timed.filter((r) => r.ms === longest)
    if (timed.length > 1 && slow.length === 1 && slow[0]) slow[0].slowest = true

    for (const result of results) {
      this.scores[result.playerId] = (this.scores[result.playerId] ?? 0) + result.points
    }

    // Whoever is alone at the top now, and was not before, has taken the lead.
    const leader = leaderOf(ids, this.scores)
    const taker = leader !== leaderBefore && results.find((r) => r.playerId === leader)
    if (taker) taker.tookLead = true

    // And every so often, whoever is at the bottom pays for it.
    if ((game.round + 1) % LAST_EVERY === 0) {
      const totals = ids.map((id) => this.scores[id] ?? 0)
      const least = Math.min(...totals)
      if (least < Math.max(...totals)) {
        for (const result of results) {
          if ((this.scores[result.playerId] ?? 0) === least) result.last = true
        }
      }
    }

    results.forEach(tally)
    game.results = results
    game.step = 'reveal'
    await this.ctx.storage.put({ game, scores: this.scores })
    await this.touch()
    this.broadcastState()
  }

  /** A guess at the year, or at "before or after". */
  private markYear(
    game: GameRecord,
    song: Song,
    base: ResultBase,
    given: Answer | undefined,
  ): YearResult {
    const mode = this.modeOf(game)
    const last = game.songs[game.round - 1]
    const guess = typeof given === 'number' ? given : null
    const ms = base.ms ?? 0

    let points = 0
    if (guess !== null) {
      if (mode === 'year') points = yearPoints(guess, song.year, ms)
      else if (last && Math.sign(song.year - last.year) === guess) points = comparePoints(ms)
    }
    return {
      ...base,
      points,
      guess,
      exact: mode === 'year' && guess === song.year,
      // Not answering is not marked: it costs the points and nothing more.
      far: mode === 'year' && guess !== null && Math.abs(guess - song.year) >= YEAR_SPAN,
      wrongSide: mode === 'compare' && guess !== null && points === 0,
    }
  }

  /** An artist and a title, typed or picked. */
  private markSong(
    game: GameRecord,
    song: Song,
    base: ResultBase,
    given: Answer | undefined,
  ): SongResult {
    const result: SongResult = {
      ...base,
      artist: '',
      title: '',
      pick: null,
      artistOk: false,
      titleOk: false,
      full: false,
      none: false,
    }

    if (game.input === 'choice') {
      result.pick = typeof given === 'number' ? given : null
      const right = game.options?.[game.round]?.indexOf(song.id) ?? -1
      result.artistOk = result.titleOk = result.pick !== null && result.pick === right
    } else if (given && typeof given === 'object') {
      result.artist = given.artist
      result.title = given.title
      // Someone who puts the right things in the wrong fields still knew them.
      result.artistOk =
        matches(given.artist, song.artist, 'artist') || matches(given.title, song.artist, 'artist')
      result.titleOk =
        matches(given.title, song.title, 'title') || matches(given.artist, song.title, 'title')
    }

    scoreSong(result, game)
    return result
  }

  /**
   * A pick in the hits game or the year in review. Marked like a pick in the
   * song game; `worth` is what the right one pays after so many milliseconds.
   */
  private markPick(
    game: GameRecord,
    base: ResultBase,
    given: Answer | undefined,
    worth: (elapsedMs: number) => number,
  ): SongResult {
    const pick = typeof given === 'number' ? given : null
    const right = pick !== null && pick === game.order?.[game.round]?.indexOf(0)
    return {
      ...base,
      points: right ? worth(base.ms ?? 0) : 0,
      artist: '',
      title: '',
      pick,
      artistOk: right,
      titleOk: right,
      full: right,
      none: pick !== null && !right,
    }
  }

  /**
   * The host overrules the room: a typed answer it turned down was right
   * after all. Only while that round's answer is on screen.
   */
  private async approve(playerId: unknown, part: unknown): Promise<void> {
    const game = this.game
    if (!this.room || this.room.phase !== 'game' || !game) return
    if (game.kind !== 'song' || game.input === 'choice' || game.step !== 'reveal') return
    if (part !== 'artist' && part !== 'title') return

    const result = (game.results as SongResult[]).find((r) => r.playerId === playerId)
    if (!result || result.ms === null) return
    if (part === 'artist' ? result.artistOk : result.titleOk) return

    const before = result.points
    if (part === 'artist') result.artistOk = true
    else result.titleOk = true
    scoreSong(result, game)
    tally(result)
    this.scores[result.playerId] = (this.scores[result.playerId] ?? 0) + result.points - before
    game.results.sort((a, b) => b.points - a.points)

    await this.ctx.storage.put({ game, scores: this.scores })
    this.broadcastState()
  }

  /** Move the game on: the answer, the next song, the standings, the selector. */
  private async nextStep(): Promise<void> {
    const game = this.game
    if (!this.room || this.room.phase !== 'game' || !game) return

    if (game.step === 'listen') {
      await this.reveal()
      return
    }
    if (game.step === 'final') {
      await this.endGame()
      return
    }

    const more = game.round + 1 < roundsOf(game)
    if (game.step === 'reveal' && more && game.toasts?.includes(game.round)) {
      game.step = 'toast'
      await this.ctx.storage.put('game', game)
      this.broadcastState()
      return
    }

    if (more) {
      game.round += 1
      game.step = 'listen'
      game.startedAt = Date.now()
      game.answers = {}
      game.times = {}
      game.results = []
    } else {
      game.step = 'final'
    }
    await this.ctx.storage.put('game', game)
    this.broadcastState()
  }

  /** Back to the game selector, from a game or from the intro. */
  private async endGame(): Promise<void> {
    this.game = null
    await this.ctx.storage.delete('game')
    await this.setPhase('select')
  }

  /** What the room may know about the game right now. */
  private gameState(): QuizGame | null {
    const game = this.game
    if (!game) return null
    const open = game.step !== 'listen'

    if (game.kind === 'recap') {
      const question = RECAP[game.questions?.[game.round] ?? -1]
      if (!question) return null
      const order = game.order?.[game.round] ?? []
      return {
        kind: 'recap',
        round: game.round + 1,
        rounds: roundsOf(game),
        step: game.step,
        seconds: RECAP_SECONDS,
        clip: null,
        answered: Object.keys(game.answers),
        answer: null,
        year: HITS_YEAR,
        topic: question.topic,
        question: question.question,
        choices: order.map((i) => question.options[i] ?? ''),
        right: open ? order.indexOf(0) : null,
        note: open ? question.note : null,
        results: open ? (game.results as SongResult[]) : [],
      }
    }

    const song = game.songs[game.round]
    if (!song) return null

    const card = (s: Song): SongCard => ({ title: s.title, artist: s.artist, year: s.year })
    const base = {
      round: game.round + 1,
      rounds: roundsOf(game),
      step: game.step,
      clip: { id: song.id, url: song.url },
      answered: Object.keys(game.answers),
      answer: open ? card(song) : null,
    }

    if (game.kind === 'hits') {
      const month = HITS[game.round]
      const shown = (game.order?.[game.round] ?? []).flatMap((i) => month?.options[i] ?? [])
      return {
        ...base,
        kind: 'hits',
        seconds: HITS_SECONDS,
        // The clip is the answer, so it is kept back with it.
        clip: open ? base.clip : null,
        month: month?.month ?? '',
        year: HITS_YEAR,
        choices: shown.map((option) => ({
          title: option.title,
          artist: option.artist,
          art: option.art,
          clip: { id: option.id, url: option.url },
        })),
        right: open ? (game.order?.[game.round]?.indexOf(0) ?? null) : null,
        facts: open ? shown.map((option) => ({ ones: option.ones, best: option.best })) : [],
        results: open ? (game.results as SongResult[]) : [],
      }
    }

    if (game.kind === 'song') {
      const options = game.options?.[game.round] ?? []
      return {
        ...base,
        kind: 'song',
        seconds: songSeconds(game),
        input: game.input ?? 'text',
        twist: game.twists?.[game.round] ?? 'none',
        choices: options.flatMap((id) => {
          const option = songById().get(id)
          return option ? [{ title: option.title, artist: option.artist }] : []
        }),
        right: open && options.length ? options.indexOf(song.id) : null,
        results: open ? (game.results as SongResult[]) : [],
      }
    }

    const mode = this.modeOf(game)
    const last = game.songs[game.round - 1]
    return {
      ...base,
      kind: 'year',
      seconds: YEAR_SECONDS,
      mode,
      against: mode === 'compare' && last ? card(last) : null,
      results: open ? (game.results as YearResult[]) : [],
    }
  }

  /** Anything that is not a number from 0 to 1 is ignored. */
  private async setVolume(value: unknown): Promise<void> {
    if (!this.room || typeof value !== 'number' || !Number.isFinite(value)) return
    const volume = Math.round(Math.min(Math.max(value, 0), 1) * 100) / 100
    if (volume === (this.room.volume ?? DEFAULT_VOLUME)) return
    this.room.volume = volume
    await this.ctx.storage.put('room', this.room)
    this.broadcastState()
  }

  /**
   * Pick a mascot none of the contestants has. A host's own (the one they had
   * before they became the god) is not held for them. There are more mascots
   * than seats, so there is always one free; if there ever is not, any.
   */
  private dealMascot(): MascotId {
    const taken = new Set(this.playing().map((p) => p.mascot))
    const free = MASCOTS.filter((m) => !taken.has(m))
    const pool = free.length > 0 ? free : MASCOTS
    return pool[Math.floor(Math.random() * pool.length)]!
  }

  /**
   * Someone wants another mascot. They get it if it is one of ours and
   * nobody else in the room has it, and only between games: in the middle of
   * one, or of the intro, faces stay as they are.
   */
  private async pickMascot(playerId: string, mascot: unknown): Promise<void> {
    if (!this.room || (this.room.phase !== 'lobby' && this.room.phase !== 'select')) return
    const wanted = MASCOTS.find((m) => m === mascot)
    const player = this.playing().find((p) => p.id === playerId)
    if (!wanted || !player || player.mascot === wanted) return
    if (this.playing().some((p) => p.id !== playerId && p.mascot === wanted)) return

    player.mascot = wanted
    await this.savePlayers()
    this.broadcastState()
  }

  /**
   * Someone tapped their mascot. Tell everyone else so the TV can fire it; the
   * phone that tapped has already drawn its own. Nothing is stored, and a
   * phone that mashes the button is simply ignored between bursts.
   */
  private confetti(from: WebSocket, playerId: string): void {
    const now = Date.now()
    if (now - (this.lastConfetti.get(playerId) ?? 0) < CONFETTI_EVERY_MS) return
    this.lastConfetti.set(playerId, now)

    const payload = JSON.stringify({ type: 'confetti', playerId } satisfies ServerMessage)
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === from || !isOpen(ws)) continue
      try {
        ws.send(payload)
      } catch {
        // See `send`.
      }
    }
  }

  /** Everyone in the room who is playing, as opposed to running it. */
  private playing(): PlayerRecord[] {
    return this.players.filter((p) => !p.controller)
  }

  /**
   * Make someone a controller, which takes them out of the game and frees
   * their seat, or put them back among the players. Going back needs a free
   * seat like any other way in, so it is refused when the room is full.
   */
  private async setController(id: string, on: boolean): Promise<void> {
    const player = this.players.find((p) => p.id === id)
    if (!player || player.controller === on) return
    if (!on && this.playing().length >= MAX_PLAYERS) return
    // Back among the contestants: the face they had may have been taken since.
    if (!on && this.playing().some((p) => p.mascot === player.mascot)) {
      player.mascot = this.dealMascot()
    }
    player.controller = on
    await this.savePlayers()
    this.broadcastState()
  }

  /** Take a player out of the room and tell everyone. */
  private async removePlayer(id: string, reason: QuizErrorCode | null): Promise<void> {
    const before = this.players.length
    this.players = this.players.filter((p) => p.id !== id)
    if (this.players.length === before) return

    await this.savePlayers()
    this.evict(this.ctx.getWebSockets(playerTag(id)), reason)
    this.broadcastState()
  }

  /** End the room: tell everyone, hang up, forget everything. */
  private async destroy(): Promise<void> {
    this.evict(this.ctx.getWebSockets(), 'room_closed')
    this.room = null
    this.players = []
    this.game = null
    this.scores = {}
    this.played = []
    await this.ctx.storage.deleteAlarm()
    await this.ctx.storage.deleteAll()
  }

  /** Push the cleanup alarm out. Called whenever the host does something. */
  private async touch(): Promise<void> {
    await this.ctx.storage.setAlarm(Date.now() + ROOM_TTL_MS)
  }

  private async savePlayers(): Promise<void> {
    await this.ctx.storage.put('players', this.players)
  }

  private nameTaken(name: string, exceptId?: string): boolean {
    const wanted = name.toLocaleLowerCase()
    return this.players.some((p) => p.id !== exceptId && p.name.toLocaleLowerCase() === wanted)
  }

  /**
   * Close sockets for good. With a reason they are told why first and get a
   * close code that stops the browser reconnecting; without one (a player who
   * chose to leave) it is an ordinary close.
   */
  private evict(sockets: WebSocket[], reason: QuizErrorCode | null): void {
    for (const ws of sockets) {
      if (reason) this.send(ws, { type: 'error', code: reason })
      try {
        ws.close(reason ? CLOSE_FATAL : 1000, reason ?? 'left')
      } catch {
        // Already closed.
      }
    }
  }

  private send(ws: WebSocket, message: ServerMessage): void {
    try {
      ws.send(JSON.stringify(message))
    } catch {
      // A socket that is going away. Its close handler tidies up.
    }
  }

  /**
   * Send the whole room to everyone in it. The state is a few hundred bytes,
   * so there are no deltas to get out of sync. `closing` is a socket that is
   * in the middle of going away and must not count as connected.
   */
  private broadcastState(closing?: WebSocket): void {
    if (!this.room) return

    const live = (tag: string) =>
      this.ctx.getWebSockets(tag).some((ws) => ws !== closing && isOpen(ws))

    const seat = (p: PlayerRecord) => ({
      id: p.id,
      name: p.name,
      mascot: p.controller ? HOST_MASCOT : (p.mascot ?? MASCOTS[0]),
      connected: live(playerTag(p.id)),
    })

    const state: RoomState = {
      code: this.room.code,
      phase: this.room.phase,
      maxPlayers: MAX_PLAYERS,
      volume: this.room.volume ?? DEFAULT_VOLUME,
      hostConnected: live(HOST_TAG),
      players: this.playing().map(seat),
      controllers: this.players.filter((p) => p.controller).map(seat),
      game: this.room.phase === 'game' ? this.gameState() : null,
      scores: this.scores,
      songs: playable().length,
      questions: RECAP.length,
    }

    const payload = JSON.stringify({ type: 'state', state } satisfies ServerMessage)
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === closing || !isOpen(ws)) continue
      try {
        ws.send(payload)
      } catch {
        // See `send`.
      }
    }
  }
}

/** The year the hits game and the year in review ask about. */
const HITS_YEAR = 2026

/**
 * A question of the year in review, as it is in `recap/recap.json`. The
 * first of `options` is the right one. `source` is where it was checked,
 * for whoever edits the file; it is never sent to anyone.
 */
interface RecapQuestion {
  id: string
  topic: string
  question: string
  options: string[]
  note: string
  source: string
}

/** Only the questions that can be asked: four answers, all different. */
const RECAP: RecapQuestion[] = (RECAP_FILE as RecapQuestion[]).filter(
  (q) => q.question && q.options.length === 4 && new Set(q.options).size === 4,
)

/** What a question is called among the songs this room has had tonight. */
const RECAP_PREFIX = 'recap:'
const recapId = (i: number) => `${RECAP_PREFIX}${RECAP[i]?.id ?? i}`

/** How many rounds a game is. */
function roundsOf(game: GameRecord): number {
  return game.questions?.length ?? game.songs.length
}

/** What someone typed, tidied: one line, no longer than a long title. */
function typed(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 80) : ''
}

/** How a round of the song game is played: straight about two times in five. */
function dealTwist(): Twist {
  const deck: Twist[] = ['none', 'none', 'reverse', 'slow', 'fast']
  return deck[Math.floor(Math.random() * deck.length)]!
}

/**
 * Four songs to pick from: the right one and three from about the same
 * years by other artists, so the decade does not give it away.
 */
function optionsFor(song: Song, all: Song[]): string[] {
  const near = all
    .filter((other) => other.id !== song.id && other.artist !== song.artist && other.title !== song.title)
    .sort((a, b) => Math.abs(a.year - song.year) - Math.abs(b.year - song.year))
    .slice(0, 14)
  const decoys = shuffle(near).slice(0, SONG_CHOICES - 1)
  return shuffle([song, ...decoys]).map((option) => option.id)
}

/** How long a round of the song game lasts. */
function songSeconds(game: GameRecord): number {
  return game.input === 'choice' ? SONG_CHOICE_SECONDS : SONG_SECONDS
}

/** Points for a song answer, and whether it was all right or all wrong. */
function scoreSong(result: SongResult, game: GameRecord): void {
  const parts = (result.artistOk ? 1 : 0) + (result.titleOk ? 1 : 0)
  const twist = game.twists?.[game.round] ?? 'none'
  result.points = result.ms === null ? 0 : songPoints(parts, twist, result.ms, songSeconds(game))
  result.full = parts === 2
  // An answer with nothing right in it. Not answering is not marked.
  result.none = result.ms !== null && parts === 0
}

/** Add up what a result hands out and what it costs, from its marks. */
function tally(result: GameResult): void {
  const marks = result as Partial<YearResult & SongResult>
  result.sips =
    (marks.exact ? SIPS_EXACT : 0) + (marks.full ? SIPS_FULL : 0) + (result.tookLead ? SIPS_LEAD : 0)
  result.drink =
    (marks.far ? SIPS_FAR : 0) +
    (marks.wrongSide ? SIPS_WRONG_SIDE : 0) +
    (marks.none ? SIPS_NONE : 0) +
    (result.slowest ? SIPS_SLOWEST : 0) +
    (result.last ? SIPS_LAST : 0)
}

let songIndex: Map<string, Song> | undefined

/** The songs by id. */
function songById(): Map<string, Song> {
  return (songIndex ??= new Map(playable().map((song) => [song.id, song])))
}

/** The one with the most points, if they are alone with them. */
function leaderOf(ids: string[], scores: Record<string, number>): string | null {
  let best = 0
  let leader: string | null = null
  for (const id of ids) {
    const points = scores[id] ?? 0
    if (points > best) {
      best = points
      leader = id
    } else if (points === best) {
      leader = null
    }
  }
  return leader
}

/** Which rounds of a game are followed by a toast. Never the last one. */
function toastRounds(rounds: number): number[] {
  const [least, most] = TOAST_EVERY
  const gap = () => least + Math.floor(Math.random() * (most - least + 1))
  const after: number[] = []
  for (let at = gap() - 1; at < rounds - 1; at += gap()) after.push(at)
  return after
}

/** The songs that have a clip and a year. */
function playable(): Song[] {
  return (SONGS as Song[]).filter((song) => song.url && song.year)
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}

function isOpen(ws: WebSocket): boolean {
  return ws.readyState === WebSocket.READY_STATE_OPEN
}
