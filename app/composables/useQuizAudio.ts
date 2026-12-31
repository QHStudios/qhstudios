/**
 * Sound for the TV. The phones stay silent: ten of them slightly out of step
 * would be noise, and the room already has speakers.
 *
 * Three kinds of sound, on purpose handled differently:
 *
 * - **Music** is a file, `public/quiz/audio/gameshow_background.mp3`, looped
 *   through an ordinary audio element. `setMusicLevel` moves it between a
 *   quiet bed under the lobby and full volume for the show, with a short
 *   fade so it never jumps.
 * - **Effects** (the pop of a confetti cannon, a drum roll, a cymbal) are
 *   synthesised on the spot with Web Audio. They are a few oscillators and
 *   some filtered noise each, so there is nothing to download and nothing to
 *   get out of sync.
 * - **Song clips**, for the games, are downloaded and decoded whole, then
 *   played through Web Audio. That is what lets a game play one backwards or
 *   at another speed, which an audio element cannot do.
 *
 * Everything goes through one volume, set with `setVolume`. The page takes it
 * from the room, so the host can turn the TV down from their phone.
 *
 * A browser will not play anything until someone has clicked the page. The
 * click on "create a room" covers that. After a reload nobody has clicked
 * yet, so `start()` fails quietly and `blocked` turns true: the page shows a
 * "turn the sound on" button, and that click is the permission.
 */

import { DEFAULT_VOLUME } from '#shared/quiz'

const MUSIC_SRC = '/quiz/audio/gameshow_background.mp3'
const SCRATCH_SRC = '/quiz/audio/scratch.mp3'
/**
 * The intro's own soundtrack: 120 beats to the minute, cut to the scene's
 * cue sheet (see the README). Without the file the intro falls back on the
 * drum roll and fanfare made here.
 */
const INTRO_SRC = '/quiz/audio/intro.mp3'
const INTRO_LEVEL = 0.9
/** A cut in the soundtrack is made this long before the beat, to keep the beat's attack whole. */
const INTRO_SPLICE_EARLY = 0.04
/** How far a landing pushes the intro's soundtrack down for a moment, to make room for the kick. */
const INTRO_DUCK = 0.55
/** The confetti pop, against the other effects: about 18 dB down, a tick under the music. */
const POP_LEVEL = 0.12
/**
 * The overdrive on the kick of a landing: a soft clip, so a loud note comes
 * out squared off and a quiet one untouched. The squaring adds overtones,
 * which is what lets a note this low be heard on speakers too small to play
 * it, and it holds the note at full weight for a while before it dies away.
 */
const KICK_DRIVE = 3
const KICK_CURVE = Float32Array.from({ length: 2049 }, (_, i) => {
  return Math.tanh(KICK_DRIVE * (i / 1024 - 1)) / Math.tanh(KICK_DRIVE)
})
/** How long the next song and the end of the scratch overlap, in seconds. */
const SCRATCH_OVERLAP = 0.7
const MUTE_KEY = 'qh-quiz-muted'

export type MusicLevel = 'off' | 'bed' | 'show'

const LEVELS: Record<MusicLevel, number> = { off: 0, bed: 0.3, show: 0.85 }

export function useQuizAudio() {
  const muted = ref(false)
  /** Autoplay was refused: the page needs a click before it can make sound. */
  const blocked = ref(false)

  let music: HTMLAudioElement | null = null
  let context: AudioContext | null = null
  let master: GainNode | null = null
  let level: MusicLevel = 'bed'
  let volume = DEFAULT_VOLUME
  let fade = 0
  /** The song clip that is playing, if any. */
  let clip: { source: AudioBufferSourceNode; gain: GainNode } | null = null
  /** Goes up with every play and stop, so a slow download knows it is stale. */
  let clipTurn = 0
  /** The intro's soundtrack, once it has been fetched, and what is playing of it. */
  let introBuffer: AudioBuffer | null = null
  let intro: { sources: AudioBufferSourceNode[]; gain: GainNode } | null = null
  /** The kick of the last landing, while it rings: the next one cuts it short. */
  let ringing: GainNode | null = null
  const decoded = new Map<string, Promise<AudioBuffer>>()

  function audio(): AudioContext | null {
    if (!context) {
      const Ctor = window.AudioContext ?? (window as any).webkitAudioContext
      if (!Ctor) return null
      context = new Ctor() as AudioContext
      master = context.createGain()
      master.gain.value = muted.value ? 0 : volume
      master.connect(context.destination)
    }
    if (context.state === 'suspended') context.resume().catch(() => {})
    return context
  }

  /** Begin the music. Call it from a click whenever possible. */
  async function start() {
    if (!music) {
      music = new Audio(MUSIC_SRC)
      music.loop = true
      music.preload = 'auto'
      music.volume = 0
    }
    music.muted = muted.value
    const ctx = audio()
    // The intro's soundtrack has to be ready the moment the show starts.
    if (ctx && !introBuffer) {
      decode(ctx, INTRO_SRC)
        .then((buffer) => (introBuffer = buffer))
        .catch(() => {})
    }

    try {
      await music.play()
      blocked.value = false
      setMusicLevel(level)
    } catch {
      blocked.value = true
    }
  }

  /** Glide the music to a new level. `restart` takes the track from the top. */
  function setMusicLevel(next: MusicLevel, restart = false) {
    level = next
    if (!music) return
    if (restart) music.currentTime = 0

    cancelAnimationFrame(fade)
    const from = music.volume
    const to = LEVELS[next] * volume
    const began = performance.now()
    const step = (now: number) => {
      if (!music) return
      // A frame's timestamp can be a hair before `began`, hence the floor.
      const t = Math.min(Math.max((now - began) / 600, 0), 1)
      music.volume = from + (to - from) * t
      if (t < 1) fade = requestAnimationFrame(step)
    }
    fade = requestAnimationFrame(step)
  }

  /** Set the volume of everything, from 0 to 1. Immediate: it follows a slider. */
  function setVolume(next: number) {
    volume = Math.min(Math.max(next, 0), 1)
    if (music) {
      cancelAnimationFrame(fade)
      music.volume = LEVELS[level] * volume
    }
    if (master && context && !muted.value) {
      master.gain.setTargetAtTime(volume, context.currentTime, 0.02)
    }
  }

  function toggleMute() {
    muted.value = !muted.value
    if (music) music.muted = muted.value
    if (master && context) {
      master.gain.setTargetAtTime(muted.value ? 0 : volume, context.currentTime, 0.02)
    }
    try {
      localStorage.setItem(MUTE_KEY, muted.value ? '1' : '0')
    } catch {
      // Nothing to do.
    }
  }

  // ---- song clips --------------------------------------------------------

  function decode(ctx: AudioContext, url: string): Promise<AudioBuffer> {
    let buffer = decoded.get(url)
    if (!buffer) {
      buffer = fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error(`${response.status}`)
          return response.arrayBuffer()
        })
        .then((data) => ctx.decodeAudioData(data))
      // A failed download is not remembered, so it can be tried again.
      buffer.catch(() => decoded.delete(url))
      decoded.set(url, buffer)
    }
    return buffer
  }

  /**
   * Play a song clip, looping, in place of whatever clip was playing.
   * `rate` is the speed (and with it the pitch); `reverse` plays it
   * backwards. Resolves to `'playing'`, to `'failed'` if the clip could not
   * be fetched or decoded, or to `'stale'` if another clip was asked for
   * while this one was still loading.
   */
  async function playClip(
    url: string,
    options: { rate?: number; reverse?: boolean; fade?: number } = {},
  ): Promise<'playing' | 'failed' | 'stale'> {
    const ctx = audio()
    if (!ctx || !master) return 'failed'
    stopClip()
    const turn = clipTurn

    let buffer: AudioBuffer
    try {
      buffer = await decode(ctx, url)
    } catch {
      return turn === clipTurn ? 'failed' : 'stale'
    }
    if (turn !== clipTurn || !master) return 'stale'

    if (options.reverse) {
      const backwards = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate)
      for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
        backwards.copyToChannel(buffer.getChannelData(channel).slice().reverse(), channel)
      }
      buffer = backwards
    }

    const source = ctx.createBufferSource()
    const gain = ctx.createGain()
    source.buffer = buffer
    source.loop = true
    source.playbackRate.value = options.rate ?? 1
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(1, ctx.currentTime + (options.fade ?? 0.25))
    source.connect(gain).connect(master)
    source.start()
    clip = { source, gain }
    return 'playing'
  }

  /**
   * A DJ's record scratch: the cut to the next song. A file, played once.
   * Resolves a little before the last of it is heard (or at once, if it
   * cannot be played): that is when the song should start fading in, so the
   * one runs into the other with no silence between them. A file's quiet
   * tail is not counted as part of the scratch.
   */
  async function scratch(): Promise<void> {
    const ctx = audio()
    if (!ctx) return
    try {
      const buffer = await decode(ctx, SCRATCH_SRC)
      if (!master) return
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(master)
      const heard = audibleEnd(buffer)
      source.start()
      await new Promise<void>((done) => {
        setTimeout(done, Math.max(0, heard - SCRATCH_OVERLAP) * 1000)
      })
    } catch {
      // No scratch, then. The song still plays.
    }
  }

  /** Where the sound in a buffer stops, in seconds: the end, less any silence. */
  function audibleEnd(buffer: AudioBuffer): number {
    const samples = buffer.getChannelData(0)
    let last = samples.length - 1
    while (last > 0 && Math.abs(samples[last]!) < 0.02) last--
    return last / buffer.sampleRate
  }

  /** Fetch and decode a clip ahead of time, so it can start the moment it is asked for. */
  function preload(url: string) {
    const ctx = audio()
    if (ctx) decode(ctx, url).catch(() => {})
  }

  /**
   * Play the intro's soundtrack. `parts` are the stretches of it to play one
   * after the other, in seconds (see `quizIntroParts`): the roll call is as
   * long as the room is big, so a small room leaves some of the music out
   * and a big one hears a few bars of it twice. With none, or with stretches
   * the file is too short for, it plays straight through. False if there is
   * no soundtrack to play.
   */
  function playIntro(parts: { from: number; to?: number }[] = []): boolean {
    const ctx = audio()
    if (!ctx || !master || !introBuffer) return false
    stopIntro(0.05)

    const end = introBuffer.duration
    const fits = parts.length > 0 && parts.every((part) => part.from < (part.to ?? end) && (part.to ?? end) <= end)
    const plan = fits ? parts : [{ from: 0 }]

    const gain = ctx.createGain()
    gain.gain.value = INTRO_LEVEL
    gain.connect(master)
    let when = ctx.currentTime
    const sources = plan.map((part, i) => {
      // A part that follows a cut starts a moment before its beat, and a
      // part that a cut follows stops as long before the next one's.
      const cutIn = i > 0
      const cutOut = i < plan.length - 1
      const offset = cutIn ? Math.max(part.from - INTRO_SPLICE_EARLY, 0) : part.from
      const length = (part.to ?? end) - (cutOut ? INTRO_SPLICE_EARLY : 0) - offset

      const source = ctx.createBufferSource()
      const edge = ctx.createGain()
      source.buffer = introBuffer
      // A few milliseconds of fade at each cut, so it does not click.
      edge.gain.setValueAtTime(cutIn ? 0.0001 : 1, when)
      edge.gain.linearRampToValueAtTime(1, when + 0.012)
      if (cutOut) {
        edge.gain.setValueAtTime(1, when + length - 0.012)
        edge.gain.linearRampToValueAtTime(0.0001, when + length)
      }
      source.connect(edge).connect(gain)
      if (cutOut) source.start(when, offset, length)
      else source.start(when, offset)
      when += length
      return source
    })
    intro = { sources, gain }
    return true
  }

  /** Fade the intro's soundtrack out, if it is playing. */
  function stopIntro(fade = 0.8) {
    if (!intro || !context) return
    const { sources, gain } = intro
    intro = null
    const now = context.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(0.0001, now + fade)
    for (const source of sources) {
      try {
        source.stop(now + fade + 0.02)
      } catch {
        // It had already played out.
      }
    }
  }

  /** Fade the clip out and let it go. */
  function stopClip() {
    clipTurn++
    if (!clip || !context) return
    const { source, gain } = clip
    clip = null
    const now = context.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(0.0001, now + 0.3)
    source.stop(now + 0.32)
  }

  function stop() {
    cancelAnimationFrame(fade)
    clipTurn++
    clip = null
    intro = null
    introBuffer = null
    ringing = null
    music?.pause()
    music = null
    context?.close().catch(() => {})
    context = null
    master = null
  }

  // ---- effects ------------------------------------------------------------

  /** A burst of white noise, the raw material for pops, snares and cymbals. */
  function noise(ctx: AudioContext, seconds: number): AudioBufferSourceNode {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource()
    source.buffer = buffer
    return source
  }

  /**
   * A party popper: a short thump and a puff of paper. Kept very quiet: with
   * ten phones in the room it goes off all night, and it is the confetti that
   * is the event, not its noise.
   */
  function pop() {
    const ctx = audio()
    if (!ctx || !master) return
    const now = ctx.currentTime

    const out = ctx.createGain()
    out.gain.value = POP_LEVEL
    out.connect(master)

    const thump = ctx.createOscillator()
    const thumpGain = ctx.createGain()
    thump.type = 'sine'
    thump.frequency.setValueAtTime(520 + Math.random() * 160, now)
    thump.frequency.exponentialRampToValueAtTime(90, now + 0.12)
    thumpGain.gain.setValueAtTime(0.5, now)
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)
    thump.connect(thumpGain).connect(out)
    thump.start(now)
    thump.stop(now + 0.18)

    const puff = noise(ctx, 0.25)
    const filter = ctx.createBiquadFilter()
    const puffGain = ctx.createGain()
    filter.type = 'highpass'
    filter.frequency.value = 2400
    puffGain.gain.setValueAtTime(0.22, now)
    puffGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22)
    puff.connect(filter).connect(puffGain).connect(out)
    puff.start(now)
  }

  /** A snare roll that swells for `seconds`, the sound of "and the host is". */
  function drumroll(seconds: number) {
    const ctx = audio()
    if (!ctx || !master) return
    const now = ctx.currentTime
    const hits = Math.floor(seconds * 22)

    for (let i = 0; i < hits; i++) {
      const at = now + (i / hits) * seconds
      const swell = 0.08 + 0.3 * (i / hits) ** 2
      const hit = noise(ctx, 0.06)
      const filter = ctx.createBiquadFilter()
      const gain = ctx.createGain()
      filter.type = 'bandpass'
      filter.frequency.value = 1900
      filter.Q.value = 0.8
      // Alternate hands: every other stroke is a touch softer.
      gain.gain.setValueAtTime(swell * (i % 2 ? 0.75 : 1), at)
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.05)
      hit.connect(filter).connect(gain).connect(master)
      hit.start(at)
    }
  }

  /** The reveal: a cymbal crash over a three-note brass "ta-daa". */
  function tada() {
    const ctx = audio()
    if (!ctx || !master) return
    const now = ctx.currentTime

    const crash = noise(ctx, 1.8)
    const crashFilter = ctx.createBiquadFilter()
    const crashGain = ctx.createGain()
    crashFilter.type = 'highpass'
    crashFilter.frequency.value = 3800
    crashGain.gain.setValueAtTime(0.42, now)
    crashGain.gain.exponentialRampToValueAtTime(0.001, now + 1.7)
    crash.connect(crashFilter).connect(crashGain).connect(master)
    crash.start(now)

    const kick = ctx.createOscillator()
    const kickGain = ctx.createGain()
    kick.frequency.setValueAtTime(160, now)
    kick.frequency.exponentialRampToValueAtTime(45, now + 0.25)
    kickGain.gain.setValueAtTime(0.7, now)
    kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
    kick.connect(kickGain).connect(master)
    kick.start(now)
    kick.stop(now + 0.32)

    // C major, low to high, the last note held: "ta, ta, daaa".
    const fanfare: [number, number, number][] = [
      [523.25, 0, 0.16],
      [659.25, 0.15, 0.16],
      [783.99, 0.3, 1.1],
      [1046.5, 0.3, 1.1],
    ]
    for (const [frequency, delay, length] of fanfare) {
      const at = now + delay
      const voice = ctx.createOscillator()
      const filter = ctx.createBiquadFilter()
      const gain = ctx.createGain()
      voice.type = 'sawtooth'
      voice.frequency.value = frequency
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(900, at)
      filter.frequency.linearRampToValueAtTime(3200, at + 0.08)
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.linearRampToValueAtTime(0.16, at + 0.03)
      gain.gain.setValueAtTime(0.16, at + length * 0.6)
      gain.gain.exponentialRampToValueAtTime(0.001, at + length)
      voice.connect(filter).connect(gain).connect(master)
      voice.start(at)
      voice.stop(at + length + 0.05)
    }
  }

  /**
   * Something heavy landing: a kick drum tuned very low, with a crack on top
   * of it. The kick is one sine. It starts as a knock and falls to a sub
   * note within a few hundredths of a second (the fall is the punch), then
   * rings on down there (that is the weight), through an overdrive.
   */
  function slam() {
    const ctx = audio()
    if (!ctx || !master) return
    const now = ctx.currentTime

    // One drum, so one note at a time: this hit stops what is left of the
    // last. Two of them ringing at once would only be mud, and twice as loud.
    if (ringing) {
      ringing.gain.cancelScheduledValues(now)
      ringing.gain.setTargetAtTime(0, now, 0.008)
    }

    const body = ctx.createOscillator()
    const bodyGain = ctx.createGain()
    const drive = ctx.createWaveShaper()
    const out = ctx.createGain()
    body.type = 'sine'
    body.frequency.setValueAtTime(190, now)
    body.frequency.exponentialRampToValueAtTime(58, now + 0.07)
    body.frequency.exponentialRampToValueAtTime(41, now + 0.5)
    bodyGain.gain.setValueAtTime(0.0001, now)
    bodyGain.gain.linearRampToValueAtTime(1, now + 0.004)
    bodyGain.gain.setValueAtTime(1, now + 0.05)
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75)
    drive.curve = KICK_CURVE
    drive.oversample = '4x'
    out.gain.value = 0.85
    body.connect(bodyGain).connect(drive).connect(out).connect(master)
    body.start(now)
    body.stop(now + 0.8)
    ringing = out
    body.onended = () => {
      out.disconnect()
      if (ringing === out) ringing = null
    }

    const crack = noise(ctx, 0.12)
    const filter = ctx.createBiquadFilter()
    const crackGain = ctx.createGain()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(5200, now)
    filter.frequency.exponentialRampToValueAtTime(500, now + 0.09)
    crackGain.gain.setValueAtTime(0.32, now)
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11)
    crack.connect(filter).connect(crackGain).connect(master)
    crack.start(now)

    // Under the intro's soundtrack the kick would be fighting the music's
    // own bass, so the music steps back for the length of the punch.
    if (intro) {
      const level = intro.gain.gain
      level.cancelScheduledValues(now)
      level.setTargetAtTime(INTRO_LEVEL * INTRO_DUCK, now, 0.006)
      level.setTargetAtTime(INTRO_LEVEL, now + 0.1, 0.09)
    }
  }

  /** A quick rising sweep, for something sliding onto the stage. */
  function whoosh() {
    const ctx = audio()
    if (!ctx || !master) return
    const now = ctx.currentTime
    const air = noise(ctx, 0.5)
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()
    filter.type = 'bandpass'
    filter.Q.value = 1.4
    filter.frequency.setValueAtTime(300, now)
    filter.frequency.exponentialRampToValueAtTime(3600, now + 0.4)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.28, now + 0.2)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48)
    air.connect(filter).connect(gain).connect(master)
    air.start(now)
  }

  onMounted(() => {
    try {
      muted.value = localStorage.getItem(MUTE_KEY) === '1'
    } catch {
      // Nothing to do.
    }
  })

  onBeforeUnmount(stop)

  return {
    muted,
    blocked,
    start,
    setMusicLevel,
    setVolume,
    toggleMute,
    playClip,
    stopClip,
    scratch,
    preload,
    playIntro,
    stopIntro,
    pop,
    drumroll,
    tada,
    whoosh,
    slam,
  }
}
