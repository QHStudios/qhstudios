import { HITS_CLIP_SECONDS, TWIST_RATE, type QuizGame } from '#shared/quiz'

/** What a game on the TV needs from the sound: see `useQuizAudio`. */
export interface RoundAudio {
  playClip: (
    url: string,
    options?: { rate?: number; reverse?: boolean; fade?: number },
  ) => Promise<'playing' | 'failed' | 'stale'>
  stopClip: () => void
  scratch: () => Promise<void>
  preload: (url: string) => void
}

/**
 * What every game does on the TV while a round runs: it plays the round's
 * clip and keeps the clock. When the clock runs out it asks for the next
 * step, which is the one decision the TV makes; the room decides the rest.
 *
 * A clip starts with its round, out of a record scratch, and plays on under
 * the answer. The hits game has four songs to pick from and no clip of its
 * own until the answer: it gets the scratch and then a bit of each of the
 * four in turn (`reel` says which one is playing). In the song game a clip may be twisted while people guess
 * (backwards, too slow, too fast); when the answer is shown it starts again
 * the right way round, so everyone hears what it was. The year in review
 * plays no songs, so it has no scratch either: only its clock is kept here.
 */
export function useQuizRound(
  game: () => QuizGame,
  audio: RoundAudio,
  on: { next: () => void; celebrate: (what: 'reveal' | 'toast' | 'final') => void },
) {
  const left = ref(game().seconds)
  /** No source had the clip. The host can still move on. */
  const failed = ref(false)
  let timer: ReturnType<typeof setInterval> | undefined
  let deadline = 0
  /** The clip that is playing, and how, so a step change does not restart it. */
  let playing = ''
  /** The hits game: which of the four songs is playing while people pick. */
  const reel = ref(-1)

  /** How the clip is played right now: twisted only while people guess. */
  function twist() {
    const now = game()
    return now.kind === 'song' && now.step === 'listen' ? now.twist : 'none'
  }

  /** Apple's address for a clip can change. Its id does not, so ask again. */
  async function lookUp(id: string): Promise<string | null> {
    try {
      const response = await fetch(`https://itunes.apple.com/lookup?id=${id}&country=dk`)
      return (await response.json()).results?.[0]?.previewUrl ?? null
    } catch {
      return null
    }
  }

  /**
   * Play the round's clip: from the address in the song list, then from a
   * fresh one, then from a file of our own (`public/quiz/audio/songs/<id>.mp3`)
   * if someone has put one there.
   */
  async function play(key: string, fade?: number) {
    const clip = game().clip
    const how = twist()
    playing = key
    failed.value = false
    reel.value = -1
    if (!clip) {
      audio.stopClip()
      playReel(key)
      return
    }

    const sources = [
      () => clip.url,
      () => lookUp(clip.id),
      () => `/quiz/audio/songs/${clip.id}.mp3`,
    ]
    for (const source of sources) {
      const url = await source()
      if (playing !== key) return
      if (!url) continue
      const options = { fade, rate: TWIST_RATE[how], reverse: how === 'reverse' }
      if ((await audio.playClip(url, options)) !== 'failed') return
    }
    if (playing === key) failed.value = true
  }

  /**
   * The hits game while people pick: a bit of each of the four songs, one
   * after the other, and then quiet.
   */
  async function playReel(key: string) {
    const now = game()
    if (now.kind !== 'hits' || now.step !== 'listen') return
    for (const [i, choice] of now.choices.entries()) {
      if (!choice.clip) continue
      const started = await audio.playClip(choice.clip.url, { fade: 0.3 })
      if (playing !== key) return
      if (started !== 'playing') continue
      reel.value = i
      const next = now.choices[i + 1]?.clip
      if (next) audio.preload(next.url)
      await new Promise((done) => setTimeout(done, HITS_CLIP_SECONDS * 1000))
      if (playing !== key) return
    }
    reel.value = -1
    audio.stopClip()
  }

  /**
   * Cut to a new song: the old one stops, the record scratches, and the new
   * one fades in under the last of the scratch. The clip is fetched while the
   * scratch plays, so it is ready by then.
   */
  async function cut(key: string) {
    playing = key
    failed.value = false
    audio.stopClip()
    reel.value = -1
    const now = game()
    // No song to cut to in the year in review, so no record to scratch.
    if (now.kind === 'recap') return
    const clip = now.clip ?? (now.kind === 'hits' ? now.choices[0]?.clip : null)
    if (clip) audio.preload(clip.url)
    await audio.scratch()
    if (playing === key) play(key, 0.9)
  }

  function startClock() {
    clearInterval(timer)
    const seconds = game().seconds
    deadline = Date.now() + seconds * 1000
    left.value = seconds
    timer = setInterval(() => {
      left.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      if (left.value > 0) return
      clearInterval(timer)
      if (game().step === 'listen') on.next()
    }, 250)
  }

  onMounted(() => {
    // Watched as one string: the room sends a fresh `game` with every answer,
    // and only a new song or a new step may restart the clock.
    watch(
      () => `${game().round}:${game().step}`,
      (_now, before) => {
        const step = game().step
        if (step === 'final') {
          clearInterval(timer)
          playing = ''
          audio.stopClip()
          on.celebrate('final')
          return
        }

        // A round with no clip of its own is its own thing to play (or not).
        const key = `${game().clip?.id ?? `quiet-${game().round}`}:${twist()}`
        if (playing !== key) {
          if (step === 'listen') cut(key)
          else play(key, 0.4)
        }

        if (step === 'listen') startClock()
        else {
          clearInterval(timer)
          if (before) on.celebrate(step === 'toast' ? 'toast' : 'reveal')
        }
      },
      { immediate: true },
    )
  })

  onBeforeUnmount(() => {
    clearInterval(timer)
    playing = ''
    reel.value = -1
    audio.stopClip()
  })

  return { left, failed, reel }
}
