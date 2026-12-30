<script setup lang="ts">
import { YEAR_MIN, YEAR_SPAN, type QuizPlayer, type YearGame } from '#shared/quiz'

/**
 * The year game on a phone. For a player: a field for the year (or two
 * buttons, when the question is "before or after"), then what the answer was
 * and what it earned. For the host: who has answered, and the button that
 * moves the game on.
 *
 * The phone never knows the answer before the room reveals it.
 */
const props = defineProps<{
  game: YearGame
  players: QuizPlayer[]
  scores: Record<string, number>
  playerId: string
  /** This phone runs the quiz and does not play. */
  inControl: boolean
}>()

const emit = defineEmits<{
  answer: [value: number]
  next: []
  quit: []
}>()

/** What is in the field, and what this phone last sent this round. */
const year = ref('')
const sent = ref<number | null>(null)

const latest = new Date().getFullYear() + 1
const valid = computed(
  () => /^\d{4}$/.test(year.value) && Number(year.value) >= YEAR_MIN && Number(year.value) <= latest,
)

/** True after a reload too, when `sent` has been forgotten. */
const answered = computed(() => props.game.answered.includes(props.playerId))
const answers = computed(
  () => props.players.filter((player) => props.game.answered.includes(player.id)).length,
)

const mine = computed(() => props.game.results.find((result) => result.playerId === props.playerId))
const total = computed(() => props.scores[props.playerId] ?? 0)

const standings = computed(() =>
  props.players
    .map((player) => ({ player, total: props.scores[player.id] ?? 0 }))
    .sort((a, b) => b.total - a.total),
)
const place = computed(() => standings.value.findIndex((row) => row.player.id === props.playerId) + 1)

/** Why this player gets to hand out sips, if they do. */
const myDrink = computed(() => {
  const result = mine.value
  if (!result?.sips) return ''
  if (result.exact && result.tookLead) return 'Lige i plet, og du har taget føringen.'
  return result.exact ? 'Du ramte lige i plet.' : 'Du har taget føringen.'
})

/** Why this player has to drink, if they do: one line for each reason. */
const myPenalties = computed(() => {
  const result = mine.value
  if (!result?.drink) return []
  const why: string[] = []
  if (result.far) {
    why.push(`Du var ${YEAR_SPAN} år eller mere fra.`)
  }
  if (result.wrongSide) {
    why.push('Du valgte den forkerte side.')
  }
  if (result.slowest) why.push('Du var den langsomste.')
  if (result.last) why.push('Du ligger sidst.')
  return why
})

const myGuess = computed(() => {
  const guess = mine.value?.guess ?? null
  if (guess === null) return 'Intet svar'
  if (props.game.mode === 'compare') return guess < 0 ? 'Før' : 'Efter'
  return String(guess)
})

const nextLabel = computed(() => {
  if (props.game.step === 'listen') return 'Vis svaret'
  if (props.game.step === 'final') return 'Tilbage til spilvalg'
  return props.game.round < props.game.rounds ? 'Næste sang' : 'Se slutstillingen'
})

// A new song: an empty field.
watch(
  () => props.game.round,
  () => {
    year.value = ''
    sent.value = null
  },
)

function onYearInput(event: Event) {
  const input = event.target as HTMLInputElement
  year.value = input.value.replace(/\D/g, '').slice(0, 4)
  input.value = year.value
}

function submit() {
  if (!valid.value) return
  sent.value = Number(year.value)
  emit('answer', sent.value)
  navigator.vibrate?.(18)
}

function pick(side: -1 | 1) {
  sent.value = side
  emit('answer', side)
  navigator.vibrate?.(18)
}
</script>

<template>
  <div class="flex flex-1 flex-col">
    <Transition name="nq-page" mode="out-in">
    <div :key="`${game.round}:${game.step}`" class="nq-rise flex flex-col">
    <p class="nq-label mt-7 justify-center">
      Sang
      <span class="text-white">{{ game.round }} / {{ game.rounds }}</span>
    </p>

    <!-- The clip is playing -->
    <template v-if="game.step === 'listen'">
      <template v-if="inControl">
        <h1 class="nq-title nq-phone-title mt-3 text-center">Der lyttes</h1>
        <p class="nq-lede mt-4 text-center">
          {{ answers }} af {{ players.length }} har svaret. Svaret vises af sig selv, når alle har
          svaret, eller tiden er gået.
        </p>
      </template>

      <template v-else-if="game.mode === 'compare' && game.against">
        <h1 class="nq-title nq-phone-title mt-3 text-center">
          Før eller <span class="nq-mark">efter</span>?
        </h1>
        <p class="nq-lede mt-4 text-center">Er sangen, der spiller nu, fra før eller efter denne?</p>
        <div class="nq-panel mt-4 p-4 text-center">
          <p class="text-xl font-bold text-white">{{ game.against.title }}</p>
          <p style="color: var(--nq-dim)">{{ game.against.artist }} · {{ game.against.year }}</p>
        </div>
        <div class="mt-6 flex flex-col gap-4 px-1">
          <button
            type="button"
            class="nq-btn w-full"
            :class="{ 'nq-btn-white': sent === -1 }"
            :aria-pressed="sent === -1"
            @click="pick(-1)"
          >
            <span aria-hidden="true">&laquo;</span>
            Før {{ game.against.year }}
          </button>
          <button
            type="button"
            class="nq-btn w-full"
            :class="{ 'nq-btn-white': sent === 1 }"
            :aria-pressed="sent === 1"
            @click="pick(1)"
          >
            Efter {{ game.against.year }}
            <span aria-hidden="true">&raquo;</span>
          </button>
        </div>
        <p v-if="sent !== null" class="nq-lede mt-5 text-center" role="status">
          Dit svar: <strong class="text-white">{{ sent < 0 ? 'før' : 'efter' }}</strong
          >. Du kan skifte, men tiden tæller fra dit sidste svar.
        </p>
        <p v-else-if="answered" class="nq-lede mt-5 text-center" role="status">
          Dit svar er modtaget.
        </p>
      </template>

      <template v-else>
        <h1 class="nq-title nq-phone-title mt-3 text-center">
          Hvilket <span class="nq-mark">år</span>?
        </h1>
        <form class="mt-6 flex flex-col gap-5" novalidate @submit.prevent="submit">
          <div>
            <label for="quiz-year" class="nq-label">Sangen er fra år</label>
            <input
              id="quiz-year"
              :value="year"
              class="nq-input nq-input-code mt-2"
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              autocomplete="off"
              enterkeyhint="send"
              maxlength="4"
              @input="onYearInput"
            >
          </div>
          <div class="px-1">
            <button type="submit" class="nq-btn w-full" :disabled="!valid">
              {{ sent === null ? 'Lås svar' : 'Ret svar' }}
            </button>
          </div>
        </form>
        <p v-if="sent !== null" class="nq-lede mt-5 text-center" role="status">
          Dit svar: <strong class="text-white">{{ sent }}</strong
          >. Du kan rette det, men tiden tæller fra dit sidste svar.
        </p>
        <p v-else-if="answered" class="nq-lede mt-5 text-center" role="status">
          Dit svar er modtaget. Du kan stadig rette det.
        </p>
        <p v-else class="mt-5 text-center text-[0.9375rem]" style="color: var(--nq-dim)">
          Jo tættere på og jo hurtigere, jo flere point. {{ YEAR_SPAN }} år fra, eller
          langsomst af alle, og du drikker.
        </p>
      </template>
    </template>

    <!-- The answer -->
    <template v-else-if="game.step === 'reveal' && game.answer">
      <h1 class="nq-title nq-phone-title mt-3 text-center">
        <span class="nq-mark">{{ game.answer.year }}</span>
      </h1>
      <p class="mt-5 text-center text-2xl font-bold text-white">{{ game.answer.title }}</p>
      <p class="nq-lede text-center">{{ game.answer.artist }}</p>

      <div v-if="!inControl" class="nq-panel mt-6 p-5 text-center">
        <p class="nq-label justify-center">Du gættede</p>
        <p class="mt-1 text-3xl font-bold text-white">{{ myGuess }}</p>
        <p class="nq-title mt-3 text-6xl" style="color: var(--nq-cyan)">
          +{{ quizPoints(mine?.points ?? 0) }}
        </p>
        <p v-if="mine && mine.ms !== null" class="mt-1 text-[0.9375rem]" style="color: var(--nq-dim)">
          Du svarede efter {{ quizSeconds(mine.ms) }}.
        </p>
        <p class="nq-lede mt-2">{{ quizPoints(total) }} point i alt. Du er nummer {{ place }}.</p>
      </div>

      <div v-if="!inControl && mine?.sips" class="nq-sips-mine mt-5" role="status">
        <p class="nq-title text-4xl">Del {{ quizSips(mine.sips) }} ud</p>
        <p class="mt-1 font-semibold">{{ myDrink }} Vælg selv, hvem der skal drikke.</p>
      </div>

      <div v-if="!inControl && mine?.drink" class="nq-sips-mine is-drink mt-5" role="status">
        <p class="nq-title text-4xl">Drik {{ quizSips(mine.drink) }}</p>
        <p v-for="line in myPenalties" :key="line" class="mt-1 font-semibold">{{ line }}</p>
      </div>
    </template>

    <!-- Everyone drinks -->
    <template v-else-if="game.step === 'toast'">
      <p class="mt-6 text-center text-7xl" aria-hidden="true">🥂</p>
      <h1 class="nq-title nq-phone-title mt-3 text-center">
        Fælles <span class="nq-mark">skål</span>!
      </h1>
      <p class="nq-lede mt-4 text-center">Løft glasset og drik. Skål!</p>
    </template>

    <!-- The standings -->
    <template v-else>
      <h1 class="nq-title nq-phone-title mt-3 text-center">
        Slut<span class="nq-mark">stilling</span>
      </h1>
      <p v-if="!inControl" class="nq-lede mt-4 text-center">
        Du blev nummer <strong class="text-white">{{ place }}</strong> med
        <strong class="text-white">{{ quizPoints(total) }}</strong> point.
      </p>
      <ol class="nq-board mt-6">
        <li
          v-for="(row, i) in standings"
          :key="row.player.id"
          class="nq-board-rank"
          :style="{ '--team': mascotColour(row.player.mascot) }"
        >
          <b class="nq-board-place">{{ i + 1 }}</b>
          <QuizMascot :kind="row.player.mascot" mood="still" />
          <span class="nq-board-name">{{ row.player.name }}</span>
          <span class="nq-board-total">{{ quizPoints(row.total) }}</span>
        </li>
      </ol>
    </template>
    </div>
    </Transition>

    <div v-if="inControl" class="nq-panel mt-7 p-5">
      <p class="nq-label">
        <QuizCrown filled />
        Værtens knapper
      </p>
      <button type="button" class="nq-btn mt-4 w-full" @click="emit('next')">
        {{ nextLabel }}
        <span aria-hidden="true">&raquo;</span>
      </button>
      <button
        v-if="game.step !== 'final'"
        type="button"
        class="nq-btn nq-btn-ghost mt-4 w-full"
        @click="emit('quit')"
      >
        Afslut spillet
      </button>
      <slot />
    </div>
  </div>
</template>
