<script setup lang="ts">
import type { Component } from 'vue'
import { QuizRecapPhone, QuizSongPhone, QuizYearPhone } from '#components'
import type { GameKind, MascotId, SongInput } from '#shared/quiz'
import {
  CODE_LENGTH,
  MASCOTS,
  NAME_MAX_LENGTH,
  YEAR_ROUNDS_DEFAULT,
  isRoomCode,
  normaliseCode,
  normaliseName,
} from '#shared/quiz'

/**
 * The phone side of the quiz: type the code from the TV (or arrive with it
 * already filled in from the QR code), pick a name, and you are dealt a
 * mascot, a number and a seat in the lobby.
 *
 * Your card is a button. Tapping it throws confetti here and on the TV.
 *
 * The page is prerendered like every other, so it starts as an empty form and
 * only looks at the address bar and at storage once it is running in a
 * browser.
 */
definePageMeta({ layout: 'quiz' })

useSeoMeta({
  title: 'Vær med i nytårsquizzen',
  description: 'Vær med i QH Studios nytårsquiz fra din mobil.',
})

/**
 * What this phone remembers. `token` is its identity for the night: the same
 * token gets the same seat back after a reload or a dropped connection.
 * `code` is only set while it is in a room.
 */
interface Seat {
  token: string
  name: string
  code?: string
}

interface ConfettiCanvas {
  burstFrom: (element: Element | null, options?: Record<string, number | string[]>) => void
}

const SEAT_KEY = 'qh-quiz-seat'

const route = useRoute()
const { state, connection, error, playerId, connect, send, disconnect, onConfetti } =
  useQuizSocket()

const code = ref('')
const name = ref('')
const formError = ref('')
const confetti = ref<ConfettiCanvas | null>(null)
const meButton = ref<HTMLElement | null>(null)
/** How many times each mascot has been told to jump. */
const bumps = reactive<Record<string, number>>({})
/** The "tap me" bubble has done its job once the mascot has been tapped. */
const tapped = ref(false)
let seat: Seat = { token: '', name: '' }
/** True while taking an old seat back on page load, with nobody asking. */
let returning = false

const joined = computed(() => Boolean(state.value && playerId.value))
const joining = computed(
  () => !joined.value && (connection.value === 'connecting' || connection.value === 'open'),
)
/** The TV made this phone the host: it runs the quiz and does not play. */
const inControl = computed(
  () => state.value?.controllers.some((p) => p.id === playerId.value) ?? false,
)
const me = computed(() =>
  [...(state.value?.players ?? []), ...(state.value?.controllers ?? [])].find(
    (p) => p.id === playerId.value,
  ),
)
const others = computed(() => (state.value?.players ?? []).filter((p) => p.id !== playerId.value))
const hostedBy = computed(() => (state.value?.controllers ?? []).map((p) => p.name).join(' og '))
const canJoin = computed(() => isRoomCode(code.value) && normaliseName(name.value).length > 0)

const message = computed(() => formError.value || (error.value ? quizErrorText[error.value] : ''))

const headline = computed(() => {
  if (state.value?.phase === 'intro') return 'Showtime!'
  if (state.value?.phase === 'select') return 'Så er vi i gang!'
  return inControl.value ? 'Du er vært!' : 'Du er med!'
})

const lede = computed(() => {
  const phase = state.value?.phase
  if (phase === 'intro') {
    return inControl.value
      ? 'Nu bliver du præsenteret. Kig op, og nyd det!'
      : 'Showet åbner. Kig på skærmen!'
  }
  if (phase === 'select') {
    return inControl.value
      ? 'Vælg, hvad vi skal spille.'
      : 'Værten vælger et spil. Kig på skærmen.'
  }
  return inControl.value
    ? 'Du styrer showet og spiller ikke selv med. Start, når alle er klar.'
    : 'Kig på skærmen. Vi starter, når alle er klar.'
})

/** What a phone answers with: a year, a side or a pick; or what was typed. */
type Answer = number | { artist: string; title: string }

/**
 * The game's screen for a phone. Each takes the same things and its own kind
 * of `game`, which the room guarantees, so the pairing is not checked here.
 */
const GamePhone = computed<Component>(() => {
  const kind = state.value?.game?.kind
  if (kind === 'year') return QuizYearPhone
  return kind === 'recap' ? QuizRecapPhone : QuizSongPhone
})

/** Who has each character that is not this phone's: nobody else can pick those. */
const takenBy = computed(() => {
  const room = state.value
  const taken = new Map<MascotId, string>()
  for (const player of [...(room?.players ?? []), ...(room?.controllers ?? [])]) {
    if (player.id !== playerId.value) taken.set(player.mascot, player.name)
  }
  return taken
})

/**
 * Characters can be swapped between games, not in the middle of one. The
 * host has nothing to choose: whoever hosts is the Greek god.
 */
const canPick = computed(
  () => !inControl.value && (state.value?.phase === 'lobby' || state.value?.phase === 'select'),
)

function pickMascot(mascot: MascotId) {
  if (takenBy.value.has(mascot) || me.value?.mascot === mascot) return
  send({ type: 'mascot', mascot })
  navigator.vibrate?.(18)
}

/** Which game the host wants next, and how the song game is answered. */
const pickedGame = ref<GameKind>('year')
const songInput = ref<SongInput>('text')
const gameAbout = computed(() => {
  if (pickedGame.value === 'year') {
    return 'En sang spiller, og alle gætter året. Hurtige svar giver flest point.'
  }
  if (pickedGame.value === 'song') {
    return 'En sang spiller, nogle gange baglæns, for langsomt eller for hurtigt. Alle gætter kunstner og titel.'
  }
  if (pickedGame.value === 'hits') {
    return `Tolv måneder, fire sange hver gang. Hvilken lå nummer 1 flest uger på hitlisten i ${quizYear() - 1}?`
  }
  return `Ingen musik. Spørgsmål om alt det, der skete i ${quizYear() - 1}, med fire svar at vælge imellem.`
})
const inputAbout = computed(() =>
  songInput.value === 'text'
    ? 'Spillerne skriver kunstner og titel. Stavefejl er tilgivet, og du kan godkende et afvist svar bagefter.'
    : 'Spillerne vælger mellem fire sange. Nemmere og hurtigere.',
)

/** How many rounds the chosen game can be at most. */
const roundsMost = computed(() =>
  pickedGame.value === 'recap' ? (state.value?.questions ?? 0) : (state.value?.songs ?? 0),
)

/** How many songs (or questions) the host wants in the next game. */
const rounds = ref<number | string>(YEAR_ROUNDS_DEFAULT)
const roundsOk = computed(
  () =>
    typeof rounds.value === 'number' &&
    Number.isInteger(rounds.value) &&
    rounds.value >= 1 &&
    rounds.value <= roundsMost.value,
)

function play() {
  // The hits game is always the twelve months.
  if (pickedGame.value !== 'hits' && !roundsOk.value) return
  send({
    type: 'play',
    game: pickedGame.value,
    rounds: rounds.value as number,
    input: pickedGame.value === 'song' ? songInput.value : undefined,
  })
}

/** Which screen is up, for the wipe between screens. */
const screen = computed(() => {
  const room = state.value
  if (!joined.value || !room) return 'join'
  if (room.phase === 'game' && room.game) {
    if (room.game.step === 'final') return 'game:final'
    return `game:${room.game.round}${room.game.step === 'toast' ? ':toast' : ''}`
  }
  return room.phase
})

const hasScores = computed(() => Object.values(state.value?.scores ?? {}).some((n) => n > 0))

/** Five of the cast, lined up under the form. */
const GREETERS: MascotId[] = ['racer', 'astronaut', 'luchador', 'viking', 'skier']

/** This contestant's number, as on their card on the TV. The host has none. */
const myNumber = computed(() => {
  const place = (state.value?.players ?? []).findIndex((p) => p.id === playerId.value)
  return String(place + 1).padStart(2, '0')
})

onMounted(() => {
  const stored = readStored<Seat>(SEAT_KEY)
  seat = { token: stored?.token || randomToken(), name: stored?.name ?? '', code: stored?.code }
  writeStored(SEAT_KEY, seat)

  const fromLink = normaliseCode(String(route.query.code ?? ''))
  name.value = seat.name
  code.value = fromLink || seat.code || ''

  // Back after a reload, or the browser threw the tab away while the phone
  // was locked: take the old seat again without asking. Not if the link is
  // for a different room, though. Then the link wins and the form shows.
  if (seat.code && seat.name && (!fromLink || fromLink === seat.code)) join(true)
})

function join(auto = false) {
  returning = auto
  formError.value = ''
  const cleanName = normaliseName(name.value)

  if (!isRoomCode(code.value)) {
    formError.value = `Koden er ${CODE_LENGTH} bogstaver. Den står på skærmen.`
    return
  }
  if (!cleanName) {
    formError.value = quizErrorText.invalid_name
    return
  }

  name.value = cleanName
  connect(code.value, { role: 'player', token: seat.token, name: cleanName })
}

function leave() {
  send({ type: 'leave' })
  disconnect()
  forgetRoom()
}

function cancel() {
  disconnect()
  forgetRoom()
}

function forgetRoom() {
  seat = { token: seat.token, name: seat.name }
  writeStored(SEAT_KEY, seat)
}

/** A tap on your own mascot: it jumps, confetti goes up, and the TV hears. */
function cheer() {
  if (!me.value) return
  tapped.value = true
  bumps[me.value.id] = (bumps[me.value.id] ?? 0) + 1
  confetti.value?.burstFrom(meButton.value, {
    count: 40,
    power: 1.05,
    ...mascotThrow(me.value.mascot),
  })
  navigator.vibrate?.(18)
  send({ type: 'confetti' })
}

// The TV's volume, for the host. The slider shows `volume` and not the
// room's value, or it would stutter under the thumb while its own messages
// make the round trip.
const volume = ref(0.7)
let lastVolumeSent = 0

watch(
  () => state.value?.volume,
  (value) => {
    if (value !== undefined && Date.now() - lastVolumeSent > 400) volume.value = value
  },
  { immediate: true },
)

function onVolume(event: Event) {
  volume.value = Number((event.target as HTMLInputElement).value)
  lastVolumeSent = Date.now()
  send({ type: 'volume', value: volume.value })
}

// Someone else tapped theirs: it hops in the row below.
onConfetti((id) => {
  bumps[id] = (bumps[id] ?? 0) + 1
  const person = state.value?.players.find((p) => p.id === id)
  confetti.value?.burstFrom(document.querySelector(`[data-seat="${id}"] .nq-mascot`), {
    count: 12,
    power: 0.45,
    ...(person ? mascotThrow(person.mascot) : {}),
  })
})

// Let in: remember the room, so a reload comes straight back here.
watch(joined, (isIn) => {
  if (!isIn || !state.value || !me.value) return
  seat = { token: seat.token, name: me.value.name, code: state.value.code }
  writeStored(SEAT_KEY, seat)
})

// Turned away, or the room ended. Coming back on its own would only get the
// same answer, so stop remembering the room. The exception is `replaced`:
// that seat is alive in another tab, and that tab still needs the memory.
watch(error, (reason) => {
  if (!reason || reason === 'replaced') return
  forgetRoom()

  // Last night's room is gone. Nobody typed that code just now, so there is
  // nothing to tell them: show a clean form.
  if (returning && reason === 'room_not_found') {
    error.value = null
    code.value = ''
  }
})

function onCodeInput(event: Event) {
  const input = event.target as HTMLInputElement
  code.value = normaliseCode(input.value)
  // The model may not have changed (a rejected character), so the field is
  // put right by hand.
  input.value = code.value
}
</script>

<template>
  <div class="nq-phone">
    <QuizConfetti ref="confetti" />
    <QuizWipe :on="screen" />

    <Transition name="nq-page" mode="out-in">
    <!-- In the room -->
    <section v-if="joined && state && me" key="room" class="nq-rise flex flex-1 flex-col">
      <div class="flex items-center justify-between gap-4">
        <p class="nq-tiles text-3xl" :aria-label="`Rum ${state.code}`">
          <span v-for="(letter, i) in state.code" :key="i" aria-hidden="true">{{ letter }}</span>
        </p>
        <button type="button" class="nq-btn nq-btn-ghost" @click="leave">Forlad</button>
      </div>

      <Transition name="nq-page" mode="out-in">
      <component
        :is="GamePhone"
        v-if="state.phase === 'game' && state.game"
        key="game"
        :game="state.game"
        :players="state.players"
        :scores="state.scores"
        :player-id="me.id"
        :in-control="inControl"
        @answer="(value: Answer) => send({ type: 'answer', value })"
        @approve="(playerId: string, part: 'artist' | 'title') => send({ type: 'approve', playerId, part })"
        @next="send({ type: 'next' })"
        @quit="send({ type: 'menu' })"
      >
        <label for="quiz-volume-game" class="nq-label mt-6">Lyd på skærmen</label>
        <div class="mt-2 flex items-center gap-3">
          <input
            id="quiz-volume-game"
            class="nq-range"
            type="range"
            min="0"
            max="1"
            step="0.05"
            :value="volume"
            @input="onVolume"
          >
          <output for="quiz-volume-game" class="w-12 text-right font-bold tabular-nums">
            {{ Math.round(volume * 100) }}%
          </output>
        </div>
      </component>

      <div v-else key="lobby" class="flex flex-1 flex-col">
      <h1 class="nq-title nq-phone-title mt-7 text-center">{{ headline }}</h1>

      <div class="relative mt-5">
        <button
          ref="meButton"
          type="button"
          class="nq-seat nq-me"
          :style="{ '--team': mascotColour(me.mascot) }"
          :aria-label="`${me.name}: tryk for konfetti`"
          @click="cheer"
        >
          <span v-if="!inControl" class="nq-seat-no" aria-hidden="true">{{ myNumber }}</span>
          <QuizMascot
            :kind="me.mascot"
            :mood="state.phase === 'intro' ? 'cheer' : 'idle'"
            :bump="bumps[me.id] ?? 0"
          />
          <span class="nq-plate">{{ me.name }}</span>
        </button>
        <span
          v-if="!tapped"
          class="nq-chip nq-nudge absolute -top-3 left-2"
          aria-hidden="true"
        >
          Tryk på mig
        </span>
      </div>

      <p class="nq-lede mt-6 text-center">{{ lede }}</p>

      <section v-if="canPick" class="mt-7" aria-labelledby="quiz-pick-title">
        <h2 id="quiz-pick-title" class="nq-label">Vælg din figur</h2>
        <ul class="nq-picker mt-3">
          <li v-for="kind in MASCOTS" :key="kind">
            <button
              type="button"
              class="nq-pick"
              :class="{ 'is-mine': me.mascot === kind, 'is-taken': takenBy.has(kind) }"
              :style="{ '--team': mascotColour(kind) }"
              :disabled="takenBy.has(kind)"
              :aria-pressed="me.mascot === kind"
              :aria-label="
                takenBy.has(kind)
                  ? `${MASCOT_NAMES[kind]}: optaget af ${takenBy.get(kind)}`
                  : MASCOT_NAMES[kind]
              "
              @click="pickMascot(kind)"
            >
              <QuizMascot :kind="kind" mood="still" />
              <span v-if="takenBy.has(kind)">{{ takenBy.get(kind) }}</span>
              <span v-else-if="me.mascot === kind">Dig</span>
            </button>
          </li>
        </ul>
        <p class="mt-2 text-[0.9375rem]" style="color: var(--nq-dim)">
          Hver figur kan kun have én spiller.
        </p>
      </section>

      <p v-if="connection === 'reconnecting'" class="mt-4 text-center" role="status">
        <span class="nq-pill">Forbinder igen</span>
      </p>
      <p v-else-if="!state.hostConnected" class="mt-4 text-center" role="status">
        <span class="nq-pill">Venter på storskærmen</span>
      </p>

      <!-- Only on the phone the TV picked. The server checks again: hiding
           the buttons is a courtesy, not the lock. -->
      <div v-if="inControl" class="nq-panel mt-7 p-5">
        <p class="nq-label">
          <QuizCrown filled />
          Værtens knapper
        </p>
        <button
          v-if="state.phase === 'lobby'"
          type="button"
          class="nq-btn mt-4 w-full"
          :disabled="state.players.length === 0"
          @click="send({ type: 'start' })"
        >
          Start showet
          <span aria-hidden="true">&raquo;</span>
        </button>
        <button
          v-else-if="state.phase === 'intro'"
          type="button"
          class="nq-btn nq-btn-white mt-4 w-full"
          @click="send({ type: 'menu' })"
        >
          Spring introen over
        </button>
        <template v-else>
          <fieldset class="mt-4">
            <legend class="nq-label">Spil</legend>
            <div class="nq-seg mt-2">
              <label>
                <input v-model="pickedGame" type="radio" name="quiz-game" value="year">
                <span>Hvilket år?</span>
              </label>
              <label>
                <input v-model="pickedGame" type="radio" name="quiz-game" value="song">
                <span>Gæt sangen</span>
              </label>
              <label>
                <input v-model="pickedGame" type="radio" name="quiz-game" value="hits">
                <span>Årets hits</span>
              </label>
              <label>
                <input v-model="pickedGame" type="radio" name="quiz-game" value="recap">
                <span>Året der gik</span>
              </label>
            </div>
          </fieldset>
          <p class="mt-3 text-[0.9375rem]" style="color: var(--nq-dim)">{{ gameAbout }}</p>
          <fieldset v-if="pickedGame === 'song'" class="mt-5">
            <legend class="nq-label">Svarform</legend>
            <div class="nq-seg mt-2">
              <label>
                <input v-model="songInput" type="radio" name="quiz-input" value="text">
                <span>Fritekst</span>
              </label>
              <label>
                <input v-model="songInput" type="radio" name="quiz-input" value="choice">
                <span>Fire valg</span>
              </label>
            </div>
            <p class="mt-3 text-[0.9375rem]" style="color: var(--nq-dim)">{{ inputAbout }}</p>
          </fieldset>
          <form class="mt-5" novalidate @submit.prevent="play">
            <label v-if="pickedGame !== 'hits'" for="quiz-rounds" class="nq-label">
              {{ pickedGame === 'recap' ? 'Antal spørgsmål' : 'Antal sange' }}
            </label>
            <div class="mt-2 flex items-stretch gap-5 px-1">
              <input
                v-if="pickedGame !== 'hits'"
                id="quiz-rounds"
                v-model.number="rounds"
                class="nq-input text-center"
                style="width: 6.5rem"
                type="number"
                inputmode="numeric"
                min="1"
                :max="roundsMost"
              >
              <button
                type="submit"
                class="nq-btn flex-1"
                :disabled="(pickedGame !== 'hits' && !roundsOk) || state.players.length === 0"
              >
                Start spillet
              </button>
            </div>
            <p v-if="pickedGame !== 'hits'" class="mt-2 text-[0.9375rem]" style="color: var(--nq-dim)">
              Der er {{ roundsMost }} {{ pickedGame === 'recap' ? 'spørgsmål' : 'sange' }} at tage af.
            </p>
          </form>
          <button
            type="button"
            class="nq-btn nq-btn-ghost mt-6 w-full"
            @click="send({ type: 'lobby' })"
          >
            <span aria-hidden="true">&laquo;</span>
            Tilbage til lobbyen
          </button>
          <button
            v-if="hasScores"
            type="button"
            class="nq-btn nq-btn-ghost mt-4 w-full"
            @click="send({ type: 'reset' })"
          >
            Nulstil point
          </button>
        </template>
        <p
          v-if="state.phase === 'lobby' && state.players.length === 0"
          class="mt-4 text-[0.9375rem]"
          style="color: var(--nq-dim)"
        >
          Der skal mindst én spiller med, før vi kan starte.
        </p>

        <label for="quiz-volume" class="nq-label mt-6">Lyd på skærmen</label>
        <div class="mt-2 flex items-center gap-3">
          <input
            id="quiz-volume"
            class="nq-range"
            type="range"
            min="0"
            max="1"
            step="0.05"
            :value="volume"
            @input="onVolume"
          >
          <output for="quiz-volume" class="w-12 text-right font-bold tabular-nums">
            {{ Math.round(volume * 100) }}%
          </output>
        </div>
      </div>

      <div class="mt-9">
        <p class="nq-label">
          {{ inControl ? 'Deltagere' : 'Også i rummet' }}
          <span class="text-white">{{ state.players.length }} / {{ state.maxPlayers }}</span>
        </p>

        <p v-if="others.length === 0" class="mt-3" style="color: var(--nq-dim)">
          {{ inControl ? 'Ingen deltagere endnu.' : 'Du er den første. Hvem kommer mon?' }}
        </p>
        <ul v-else class="nq-crowd mt-4" aria-live="polite">
          <li
            v-for="(player, i) in others"
            :key="player.id"
            class="nq-seat"
            :style="{ '--team': mascotColour(player.mascot) }"
            :data-seat="player.id"
          >
            <QuizMascot
              :kind="player.mascot"
              :bump="bumps[player.id] ?? 0"
              :seed="i + 1"
              :away="!player.connected"
            />
            <span class="nq-plate">{{ player.name }}</span>
            <button
              v-if="inControl"
              type="button"
              class="nq-icon-btn nq-icon-btn-pink"
              :aria-label="`Fjern ${player.name}`"
              @click="send({ type: 'kick', playerId: player.id })"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </li>
        </ul>

        <p v-if="hostedBy && !inControl" class="mt-5 flex items-center gap-2 font-semibold">
          <QuizCrown filled style="color: var(--nq-champagne)" />
          Aftenens vært: {{ hostedBy }}
        </p>
      </div>
      </div>
      </Transition>
    </section>

    <!-- Getting in -->
    <section v-else key="join" class="nq-rise flex flex-1 flex-col justify-center">
      <h1 class="nq-title nq-phone-title text-center">
        Vær <span class="nq-mark">med</span>
      </h1>
      <p class="nq-lede mt-4 text-center">
        Tast koden fra skærmen, og vælg det navn, du vil hedde i aften.
      </p>

      <form class="mt-7 flex flex-col gap-5" novalidate @submit.prevent="join()">
        <div>
          <label for="quiz-code" class="nq-label">Rumkode</label>
          <input
            id="quiz-code"
            :value="code"
            class="nq-input nq-input-code mt-2"
            type="text"
            inputmode="text"
            autocomplete="off"
            autocapitalize="characters"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="next"
            :maxlength="CODE_LENGTH"
            :disabled="joining"
            @input="onCodeInput"
          >
        </div>

        <div>
          <label for="quiz-name" class="nq-label">Dit navn</label>
          <input
            id="quiz-name"
            v-model="name"
            class="nq-input mt-2"
            type="text"
            autocomplete="nickname"
            autocapitalize="words"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="go"
            :maxlength="NAME_MAX_LENGTH"
            :disabled="joining"
          >
        </div>

        <p v-if="message && !joining" class="nq-alert" role="alert">{{ message }}</p>

        <div class="mt-2 flex flex-col gap-4 px-1">
          <button type="submit" class="nq-btn w-full" :disabled="!canJoin || joining">
            {{ joining ? 'Går ind' : 'Vær med' }}
            <span v-if="!joining" aria-hidden="true">&raquo;</span>
          </button>
          <button v-if="joining" type="button" class="nq-btn nq-btn-ghost" @click="cancel">
            Annuller
          </button>
        </div>
      </form>

      <div class="nq-lineup mt-9 justify-center" style="font-size: 0.5rem" aria-hidden="true">
        <div
          v-for="(kind, i) in GREETERS"
          :key="kind"
          class="nq-seat"
          :style="{ '--team': mascotColour(kind) }"
        >
          <QuizMascot :kind="kind" :seed="i * 2" />
        </div>
      </div>

      <p class="mt-8 text-center text-[0.9375rem]" style="color: var(--nq-dim)">
        Skal quizzen op på tv'et?
        <NuxtLink to="/quiz/host" class="nq-link">Åbn værtsskærmen</NuxtLink>
      </p>
    </section>
    </Transition>
  </div>
</template>
