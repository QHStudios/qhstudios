<script setup lang="ts">
import {
  MASCOTS,
  RECAP_ROUNDS_DEFAULT,
  YEAR_ROUNDS_DEFAULT,
  type GameKind,
  type SongInput,
} from '#shared/quiz'

/**
 * The TV side of the quiz. Open this on the screen everyone can see, create a
 * room, and the phones join with the code or the QR code.
 *
 * The room belongs to this browser: the secret that proves it is kept in
 * storage, so reloading the page (or the PC going to sleep) picks the same
 * room up again with everyone still in it.
 *
 * This screen is usually a PC plugged into the TV, out of reach of whoever is
 * running the night. So that person joins on their phone like everyone else,
 * and the crown on their card here makes them the host: their phone gets the
 * controls, and they stop counting as a player. The crown and the cross only
 * appear under the mouse, because everything on this screen is also on the
 * TV.
 *
 * This is also the only screen that makes a sound.
 */
definePageMeta({ layout: 'quiz' })

useSeoMeta({
  title: 'Vært · Nytårsquiz',
  description: 'Værtsskærmen til QH Studios nytårsquiz.',
})

interface HostedRoom {
  code: string
  hostKey: string
}

interface ConfettiCanvas {
  burst: (x: number, y: number, options?: Record<string, number | string[]>) => void
  burstFrom: (element: Element | null, options?: Record<string, number | string[]>) => void
  firework: (x: number, y: number, size?: number, colour?: string) => void
}

const ROOM_KEY = 'qh-quiz-host'

const { state, connection, error, connect, send, disconnect, onConfetti } = useQuizSocket()
const audio = useQuizAudio()
const config = useRuntimeConfig()

const creating = ref(false)
const createFailed = ref(false)
const confirmingClose = ref(false)
const isFullscreen = ref(false)
const canFullscreen = ref(false)
/** Where the phones go. Only known in a browser, so filled in on mount. */
const site = ref({ origin: '', host: '' })
const confetti = ref<ConfettiCanvas | null>(null)
/** How many times each mascot has been told to jump. */
const bumps = reactive<Record<string, number>>({})
let room: HostedRoom | null = null
const cannons: ReturnType<typeof setTimeout>[] = []
let sky: ReturnType<typeof setInterval> | undefined

/** The year being rung in, behind the title on the start screen. */
const year = quizYear()

/** A contestant's number: their place in the line-up, as two digits. */
const number = (index: number) => String(index + 1).padStart(2, '0')

const players = computed(() => state.value?.players ?? [])
const controllers = computed(() => state.value?.controllers ?? [])
const openSeats = computed(() => (state.value ? state.value.maxPlayers - players.value.length : 0))

/** The trailing slash is the real address; without it Cloudflare redirects. */
const joinUrl = computed(() =>
  state.value ? `${site.value.origin}/quiz/?code=${state.value.code}` : '',
)

/** Another tab took the room over. It is still there to take back. */
const replaced = computed(() => connection.value === 'closed' && error.value === 'replaced')

onMounted(() => {
  // Phones normally go to wherever this screen was opened. In development
  // that is localhost, so QUIZ_JOIN_ORIGIN can name a forwarded address.
  const origin = (config.public.quizJoinOrigin || location.origin).replace(/\/+$/, '')
  site.value = { origin, host: origin.replace(/^https?:\/\//, '') }

  canFullscreen.value = document.fullscreenEnabled
  document.addEventListener('fullscreenchange', onFullscreenChange)

  // It is New Year's Eve: every few seconds a rocket goes up somewhere in
  // the top half of the screen. Silent, and not during the intro, which
  // sets off its own, or a game, where people are trying to think.
  sky = setInterval(() => {
    const phase = state.value?.phase
    if (document.hidden || phase === 'intro' || phase === 'game') return
    confetti.value?.firework(
      window.innerWidth * (0.08 + Math.random() * 0.84),
      window.innerHeight * (0.14 + Math.random() * 0.3),
      0.09 + Math.random() * 0.08,
    )
  }, 3800)

  room = readStored<HostedRoom>(ROOM_KEY)
  if (room) {
    open()
    // Nobody has clicked yet, so this will usually be refused, and the
    // "turn the sound on" button appears. Worth trying all the same.
    audio.start()
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  cannons.forEach(clearTimeout)
  clearInterval(sky)
})

function open() {
  if (room) connect(room.code, { role: 'host', key: room.hostKey })
}

async function create() {
  // This click is what lets the page make sound at all.
  audio.start()
  creating.value = true
  createFailed.value = false
  try {
    room = await createQuizRoom()
    writeStored(ROOM_KEY, room)
    open()
  } catch {
    createFailed.value = true
  } finally {
    creating.value = false
  }
}

function closeRoom() {
  send({ type: 'close' })
  confirmingClose.value = false
}

function forget() {
  disconnect()
  room = null
  clearStored(ROOM_KEY)
}

// The room is gone (closed from here, expired, or never was). Anything but
// `replaced` means the stored key is no use any more.
watch(error, (reason) => {
  if (reason && reason !== 'replaced') {
    room = null
    clearStored(ROOM_KEY)
  }
})

/**
 * Which screen is up, as far as the wipe between screens is concerned. A new
 * song counts as a new screen, and so does a toast; an answer being shown
 * does not.
 */
const screen = computed(() => {
  const room = state.value
  if (!room) return 'start'
  if (room.phase === 'game' && room.game) {
    if (room.game.step === 'final') return 'game:final'
    return `game:${room.game.round}${room.game.step === 'toast' ? ':toast' : ''}`
  }
  return room.phase === 'intro' ? 'lobby' : room.phase
})

// Someone tapped their mascot: it hops here, and up goes whatever that
// mascot throws.
onConfetti((playerId) => {
  bumps[playerId] = (bumps[playerId] ?? 0) + 1
  const person = [...players.value, ...controllers.value].find((p) => p.id === playerId)
  const own = person ? mascotThrow(person.mascot) : {}

  // During the intro the same player is on screen twice, in the lobby under
  // the curtain and in the scene on top of it. The last one is the one seen.
  const seat = [...document.querySelectorAll(`[data-seat="${playerId}"]`)].pop()
  const mascot = seat?.matches('.nq-mascot') ? seat : seat?.querySelector('.nq-mascot')

  if (mascot) confetti.value?.burstFrom(mascot, { count: 34, power: 0.9, ...own })
  // Nobody is standing on the game selector, so it comes up from the floor.
  else {
    confetti.value?.burst(window.innerWidth * (0.1 + Math.random() * 0.8), window.innerHeight, {
      count: 28,
      power: 1.1,
      ...own,
    })
  }
  audio.pop()
})

// The volume belongs to the room, so the host's phone can set it too. The
// slider here shows `volume` and not the room's value, or it would stutter
// under the mouse while its own messages make the round trip.
const volume = ref(0.7)
let lastVolumeSent = 0

watch(
  () => state.value?.volume,
  (value) => {
    if (value === undefined) return
    audio.setVolume(value)
    // Not while this slider is the one moving it.
    if (Date.now() - lastVolumeSent > 400) volume.value = value
  },
  { immediate: true },
)

function onVolume(event: Event) {
  volume.value = Number((event.target as HTMLInputElement).value)
  audio.setVolume(volume.value)
  lastVolumeSent = Date.now()
  send({ type: 'volume', value: volume.value })
}

// The music sits quietly under the lobby and the game selector. The intro
// drives it itself, cue by cue, and a game has songs of its own to play.
// The exception is the year in review, which has no songs: the music stays.
watch(
  () => {
    const room = state.value
    if (room?.phase !== 'game') return room?.phase
    return room.game?.kind === 'recap' ? 'game:quiet' : 'game'
  },
  (phase) => {
    // The intro's soundtrack ends with the intro, played out or skipped.
    if (phase !== 'intro') audio.stopIntro()
    if (phase === 'lobby' || phase === 'select' || phase === 'game:quiet') audio.setMusicLevel('bed')
    else if (phase === 'game') audio.setMusicLevel('off')
  },
  { immediate: true },
)

/**
 * Start the year game from this screen. Only offered when nobody is hosting
 * from a phone, and then with the usual number of songs: how many is the
 * host's to choose, on their phone.
 */
/** Start a game from this screen: for a night with no host on a phone. */
function play(game: GameKind, input?: SongInput) {
  const rounds = game === 'recap' ? RECAP_ROUNDS_DEFAULT : YEAR_ROUNDS_DEFAULT
  send({ type: 'play', game, rounds, input })
}

const hasScores = computed(() => Object.values(state.value?.scores ?? {}).some((n) => n > 0))

/** A game has something to show off: an answer, or who won. */
function onCelebrate(what: 'reveal' | 'toast' | 'final') {
  if (what === 'toast') {
    audio.tada()
    const width = window.innerWidth
    const height = window.innerHeight
    const glasses = { glyphs: ['🥂', '🍻', '🍾'], count: 60, spread: 50, power: 1.4 }
    confetti.value?.burst(width * 0.06, height * 0.96, { ...glasses, angle: -64 })
    confetti.value?.burst(width * 0.94, height * 0.96, { ...glasses, angle: -116 })
    confetti.value?.firework(width * 0.5, height * 0.24, 0.2)
    return
  }
  if (what === 'final') {
    audio.tada()
    audio.setMusicLevel('show', true)
    fireCannons()
    for (const delay of [800, 1900, 3200]) cannons.push(setTimeout(fireCannons, delay))
    return
  }
  const width = window.innerWidth
  const height = window.innerHeight
  confetti.value?.firework(width * 0.2, height * 0.3, 0.16)
  confetti.value?.firework(width * 0.42, height * 0.2, 0.12)
  audio.pop()
}

/** Two cannons at the foot of the stage, aimed over the host, and a rocket above. */
function fireCannons() {
  const width = window.innerWidth
  const height = window.innerHeight
  confetti.value?.firework(width * (0.15 + Math.random() * 0.7), height * (0.2 + Math.random() * 0.25), 0.2)
  confetti.value?.burst(width * 0.04, height * 0.96, { count: 80, angle: -62, spread: 44, power: 1.5 })
  confetti.value?.burst(width * 0.96, height * 0.96, { count: 80, angle: -118, spread: 44, power: 1.5 })
  audio.pop()
}

/**
 * The intro has a soundtrack of its own (`public/quiz/audio/intro.mp3`). When
 * it plays, it is the drum roll, the fanfare and the music; the thud of each
 * landing and the whoosh of each contestant still come from here, since they
 * are what ties the sound to the picture. Without the file, the drum roll and
 * the fanfare are made here too.
 */
let introTrack = false

function onIntroCue(act: 'open' | 'roll' | 'reveal' | 'finale') {
  if (act === 'open') {
    // Kill the music so the intro has the room to itself.
    audio.setMusicLevel('off')
    // A small room has a shorter roll call: the same stretch comes out of the music.
    const cut = quizIntroCut(players.value.length)
    const doors = QUIZ_INTRO_DOORS_AT
    introTrack = audio.playIntro(cut > 0 ? { from: doors - cut, to: doors } : undefined)
    if (!introTrack) audio.whoosh()
  } else if (act === 'roll') {
    // From the doors starting to shut until they open again: two bars and a bit.
    if (!introTrack) audio.drumroll(4.3)
  } else if (act === 'reveal') {
    if (!introTrack) {
      audio.tada()
      audio.setMusicLevel('show', true)
    }
    fireCannons()
    // One salvo as the host lands, then one with each hype line.
    for (const delay of [500, 2000, 3500, 5000]) cannons.push(setTimeout(fireCannons, delay))
  } else {
    if (!introTrack) audio.tada()
    fireCannons()
  }
}

/** A contestant's card in the roll call: in they come, throwing their own things. */
function onIntroCard(player: { mascot: string }, side: 'left' | 'right') {
  audio.whoosh()
  confetti.value?.burst(window.innerWidth * (side === 'left' ? 0.24 : 0.76), window.innerHeight, {
    count: 36,
    angle: side === 'left' ? -72 : -108,
    spread: 46,
    power: 1.35,
    ...mascotThrow(player.mascot),
  })
}

function onIntroDone() {
  cannons.forEach(clearTimeout)
  send({ type: 'menu' })
}

function onFullscreenChange() {
  isFullscreen.value = Boolean(document.fullscreenElement)
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen().catch(() => {})
}
</script>

<template>
  <div class="nq-tv">
    <QuizConfetti ref="confetti" />
    <QuizWipe :on="screen" />

    <div v-if="state" class="nq-tv-tools">
      <button
        v-if="audio.blocked.value"
        type="button"
        class="nq-btn nq-btn-cyan nq-nudge"
        @click="audio.start()"
      >
        Slå lyden til
      </button>
      <div class="nq-volume">
        <button
          type="button"
          :aria-label="audio.muted.value ? 'Slå lyden til' : 'Slå lyden fra'"
          :title="audio.muted.value ? 'Slå lyden til' : 'Slå lyden fra'"
          :aria-pressed="audio.muted.value"
          @click="audio.toggleMute()"
        >
          <svg
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
            <path v-if="audio.muted.value" d="M16 9.5l5 5m0-5l-5 5" />
            <path v-else d="M15.5 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" />
          </svg>
        </button>
        <input
          class="nq-range"
          type="range"
          min="0"
          max="1"
          step="0.05"
          :value="volume"
          aria-label="Lydstyrke"
          @input="onVolume"
        >
      </div>
    </div>

    <Transition name="nq-page" mode="out-in">
      <!-- A room is open -->
      <!-- The lobby stays underneath the intro, so the doors have something
           to close on when the show opens. -->
      <div v-if="state && (state.phase === 'lobby' || state.phase === 'intro')" key="lobby" class="nq-screen">
        <section class="nq-lobby">
          <div class="nq-panel nq-join nq-slide-in">
            <p class="nq-title nq-join-title"><span class="nq-mark">Vær med</span></p>
            <div class="nq-join-qr">
              <QuizQr :value="joinUrl" label="QR-kode til at være med i quizzen" />
            </div>
            <p class="nq-join-how">
              Scan koden, eller gå til
              <strong :class="{ 'nq-join-long': site.host.length > 24 }">{{ site.host }}/quiz</strong>
              og tast koden
            </p>
            <p class="nq-tiles nq-join-code" aria-label="Rumkode">
              <span v-for="(letter, i) in state.code" :key="i">{{ letter }}</span>
            </p>
          </div>

          <div class="nq-stage">
            <div class="nq-stage-head">
              <h1 class="nq-title nq-stage-title">
                Deltagere
                <b class="nq-digits">{{ players.length }}/{{ state.maxPlayers }}</b>
              </h1>

              <!-- Whoever is running it. Not contestants: they stand apart
                   from them and do not take a seat. -->
              <div v-if="controllers.length" class="flex items-center gap-[1em]">
                <div
                  v-for="(host, i) in controllers"
                  :key="host.id"
                  class="nq-hostcard nq-slide-in"
                  :style="{ '--team': mascotColour(host.mascot) }"
                  :data-seat="host.id"
                >
                  <QuizMascot
                    :kind="host.mascot"
                    :bump="bumps[host.id] ?? 0"
                    :seed="i + 20"
                    :away="!host.connected"
                  />
                  <div>
                    <p class="nq-hostcard-label"><QuizCrown filled /> Vært</p>
                    <p class="nq-hostcard-name">{{ host.name }}</p>
                  </div>
                  <div class="nq-seat-tools">
                    <button
                      type="button"
                      class="nq-icon-btn"
                      :disabled="openSeats === 0"
                      :aria-label="`Gør ${host.name} til spiller igen`"
                      :title="
                        openSeats === 0
                          ? `Rummet er fyldt, så der er ingen plads til ${host.name}`
                          : `Gør ${host.name} til spiller igen`
                      "
                      @click="send({ type: 'controller', playerId: host.id, on: false })"
                    >
                      <QuizCrown />
                    </button>
                    <button
                      type="button"
                      class="nq-icon-btn nq-icon-btn-pink"
                      :aria-label="`Fjern ${host.name}`"
                      :title="`Fjern ${host.name}`"
                      @click="send({ type: 'kick', playerId: host.id })"
                    >
                      <span aria-hidden="true">&times;</span>
                    </button>
                  </div>
                </div>
              </div>

              <p v-else-if="players.length" class="nq-tv-hint">
                <QuizCrown filled style="color: var(--nq-champagne); font-size: 1.3em" />
                Styrer du quizzen fra mobilen? Hold musen over dit kort, og klik på kronen.
              </p>
            </div>

            <ul class="nq-seats" aria-live="polite">
              <li
                v-for="(player, i) in players"
                :key="player.id"
                class="nq-seat nq-slide-in"
                :style="{ '--team': mascotColour(player.mascot) }"
                :data-seat="player.id"
              >
                <span class="nq-seat-no" aria-hidden="true">{{ number(i) }}</span>
                <div class="nq-seat-tools">
                  <button
                    type="button"
                    class="nq-icon-btn nq-icon-btn-crown"
                    :aria-label="`Gør ${player.name} til vært`"
                    :title="`Gør ${player.name} til vært. Værten styrer quizzen og spiller ikke selv med.`"
                    @click="send({ type: 'controller', playerId: player.id, on: true })"
                  >
                    <QuizCrown filled />
                  </button>
                  <button
                    type="button"
                    class="nq-icon-btn nq-icon-btn-pink"
                    :aria-label="`Fjern ${player.name}`"
                    :title="`Fjern ${player.name}`"
                    @click="send({ type: 'kick', playerId: player.id })"
                  >
                    <span aria-hidden="true">&times;</span>
                  </button>
                </div>
                <QuizMascot
                  :kind="player.mascot"
                  :bump="bumps[player.id] ?? 0"
                  :seed="i"
                  :away="!player.connected"
                />
                <span class="nq-plate">{{ player.name }}</span>
              </li>
              <li
                v-for="n in openSeats"
                :key="`empty-${n}`"
                class="nq-seat nq-seat-empty"
                aria-hidden="true"
              >
                <span class="nq-seat-no">{{ number(players.length + n - 1) }}</span>
              </li>
            </ul>
          </div>
        </section>

        <footer class="nq-tv-bar">
          <button
            type="button"
            class="nq-btn"
            :disabled="players.length === 0"
            @click="send({ type: 'start' })"
          >
            Start showet
            <span aria-hidden="true">&raquo;</span>
          </button>

          <template v-if="confirmingClose">
            <span style="margin-left: 0.6em">Luk rummet for alle?</span>
            <button type="button" class="nq-btn nq-btn-ghost" @click="closeRoom">Ja, luk det</button>
            <button type="button" class="nq-btn nq-btn-ghost" @click="confirmingClose = false">
              Fortryd
            </button>
          </template>
          <template v-else>
            <button type="button" class="nq-btn nq-btn-ghost" @click="confirmingClose = true">
              Luk rum
            </button>
            <button
              v-if="canFullscreen"
              type="button"
              class="nq-btn nq-btn-ghost"
              @click="toggleFullscreen"
            >
              {{ isFullscreen ? 'Forlad fuld skærm' : 'Fuld skærm' }}
            </button>
          </template>

          <span v-if="connection === 'reconnecting'" class="nq-pill" role="status">
            Forbinder igen
          </span>
        </footer>

        <QuizIntro
          v-if="state.phase === 'intro'"
          :hosts="controllers"
          :audience="players"
          @cue="onIntroCue"
          @hit="audio.slam()"
          @card="onIntroCard"
          @done="onIntroDone"
        />
      </div>

      <QuizSongTv
        v-else-if="
          state &&
          state.phase === 'game' &&
          (state.game?.kind === 'song' || state.game?.kind === 'hits')
        "
        key="game-song"
        :game="state.game"
        :players="players"
        :scores="state.scores"
        :audio="audio"
        @next="send({ type: 'next' })"
        @quit="send({ type: 'menu' })"
        @celebrate="onCelebrate"
      />

      <QuizRecapTv
        v-else-if="state && state.phase === 'game' && state.game?.kind === 'recap'"
        key="game-recap"
        :game="state.game"
        :players="players"
        :scores="state.scores"
        :audio="audio"
        @next="send({ type: 'next' })"
        @quit="send({ type: 'menu' })"
        @celebrate="onCelebrate"
      />

      <QuizYearTv
        v-else-if="state && state.phase === 'game' && state.game?.kind === 'year'"
        key="game"
        :game="state.game"
        :players="players"
        :scores="state.scores"
        :audio="audio"
        @next="send({ type: 'next' })"
        @quit="send({ type: 'menu' })"
        @celebrate="onCelebrate"
      />

      <!-- The game selector. Every game starts and ends here. -->
      <section v-else-if="state" key="select" class="nq-tv-centre nq-select nq-rise">
        <h1 class="nq-title" style="font-size: 6em">
          Vælg et <span class="nq-mark">spil</span>
        </h1>
        <div class="nq-games">
          <div class="nq-gamecard">
            <span class="nq-gamecard-no" aria-hidden="true">01</span>
            <span class="nq-gamecard-name">Hvilket år?</span>
            <span class="nq-gamecard-about">
              En sang spiller. Gæt, hvilket år den er fra. Jo tættere på og jo hurtigere, jo flere
              point.
            </span>
            <span v-if="!controllers.length" class="nq-gamecard-start">
              <button
                type="button"
                class="nq-btn"
                aria-label="Start Hvilket år?"
                :disabled="players.length === 0"
                @click="play('year')"
              >
                Start
                <span aria-hidden="true">&raquo;</span>
              </button>
            </span>
          </div>
          <div class="nq-gamecard">
            <span class="nq-gamecard-no" aria-hidden="true">02</span>
            <span class="nq-gamecard-name">Gæt sangen</span>
            <span class="nq-gamecard-about">
              Hvem synger, og hvad hedder den? Nogle gange baglæns, nogle gange alt for hurtigt.
            </span>
            <span v-if="!controllers.length" class="nq-gamecard-start">
              <button
                type="button"
                class="nq-btn"
                aria-label="Start Gæt sangen med fritekst"
                :disabled="players.length === 0"
                @click="play('song', 'text')"
              >
                Fritekst
              </button>
              <button
                type="button"
                class="nq-btn"
                aria-label="Start Gæt sangen med fire valg"
                :disabled="players.length === 0"
                @click="play('song', 'choice')"
              >
                Fire valg
              </button>
            </span>
          </div>
          <div class="nq-gamecard">
            <span class="nq-gamecard-no" aria-hidden="true">03</span>
            <span class="nq-gamecard-name">Årets hits</span>
            <span class="nq-gamecard-about">
              Fire sange, én måned. Hvilken var størst i {{ year - 1 }}?
            </span>
            <span v-if="!controllers.length" class="nq-gamecard-start">
              <button
                type="button"
                class="nq-btn"
                aria-label="Start Årets hits"
                :disabled="players.length === 0"
                @click="play('hits')"
              >
                Start
                <span aria-hidden="true">&raquo;</span>
              </button>
            </span>
          </div>
          <div class="nq-gamecard">
            <span class="nq-gamecard-no" aria-hidden="true">04</span>
            <span class="nq-gamecard-name">Året der gik</span>
            <span class="nq-gamecard-about">
              Ingen musik. Hvad skete der egentlig i {{ year - 1 }}? Fire svar, ét er rigtigt.
            </span>
            <span v-if="!controllers.length" class="nq-gamecard-start">
              <button
                type="button"
                class="nq-btn"
                aria-label="Start Året der gik"
                :disabled="players.length === 0 || state.questions === 0"
                @click="play('recap')"
              >
                Start
                <span aria-hidden="true">&raquo;</span>
              </button>
            </span>
          </div>
        </div>
        <p class="nq-lede">Værten vælger spil og indstillinger på sin mobil.</p>
        <div class="flex items-center gap-[1.4em]">
          <button type="button" class="nq-btn nq-btn-ghost" @click="send({ type: 'lobby' })">
            <span aria-hidden="true">&laquo;</span>
            Tilbage til lobbyen
          </button>
          <button
            v-if="hasScores"
            type="button"
            class="nq-btn nq-btn-ghost"
            @click="send({ type: 'reset' })"
          >
            Nulstil point
          </button>
        </div>

        <!-- Everyone, along the front of the stage, so a tap on a phone has
             somewhere to throw its confetti from. -->
        <ul class="nq-stand">
          <li
            v-for="(person, i) in [...players, ...controllers]"
            :key="person.id"
            :style="{ '--team': mascotColour(person.mascot) }"
            :data-seat="person.id"
          >
            <QuizMascot
              :kind="person.mascot"
              :bump="bumps[person.id] ?? 0"
              :seed="i"
              :away="!person.connected"
            />
            <span>{{ person.name }}</span>
          </li>
        </ul>
      </section>


    <!-- No room yet -->
    <section v-else key="start" class="nq-tv-centre nq-rise">
      <h1 class="nq-title nq-tv-hero">
        <span class="nq-year" aria-hidden="true">{{ year }}</span>
        Nytårs<span class="nq-mark">quiz</span>
      </h1>

      <template v-if="replaced">
        <p class="nq-lede">
          Rummet er åbnet som vært i en anden fane. Kun én skærm kan styre det.
        </p>
        <div class="flex items-center gap-[2em]">
          <button type="button" class="nq-btn" @click="open">Brug denne skærm</button>
          <button type="button" class="nq-btn nq-btn-ghost" @click="forget">Start forfra</button>
        </div>
      </template>

      <template v-else-if="connection === 'connecting' || connection === 'open'">
        <p class="nq-lede">Åbner rummet&hellip;</p>
        <button type="button" class="nq-btn nq-btn-ghost" @click="forget">Annuller</button>
      </template>

      <template v-else>
        <p class="nq-lede">
          Sæt skærmen, så alle kan se den, og opret et rum. Op til ti spillere er med fra mobilen.
        </p>

        <p v-if="createFailed" class="nq-alert" role="alert">
          Kunne ikke få fat i quizserveren. Prøv igen.
        </p>
        <p v-else-if="error === 'room_closed'" class="nq-pill" role="status">Rummet er lukket.</p>

        <button type="button" class="nq-btn" :disabled="creating" @click="create">
          {{ creating ? 'Opretter' : 'Opret rum' }}
          <span aria-hidden="true">&raquo;</span>
        </button>

        <div class="nq-lineup" aria-hidden="true">
          <div
            v-for="(kind, i) in MASCOTS"
            :key="kind"
            class="nq-seat"
            :style="{ '--team': mascotColour(kind) }"
          >
            <QuizMascot :kind="kind" :seed="i * 2" />
          </div>
        </div>

        <p style="color: var(--nq-dim)">
          Vil du bare spille med?
          <NuxtLink to="/quiz" class="nq-link">Gå til et rum</NuxtLink>
        </p>
      </template>
    </section>
    </Transition>
  </div>
</template>
