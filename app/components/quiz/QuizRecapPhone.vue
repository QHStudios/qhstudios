<script setup lang="ts">
import type { QuizPlayer, RecapGame } from '#shared/quiz'

/**
 * The year in review on a phone. For a player: the question and four answers
 * to tap, then the right one and what the pick earned. For the host: the
 * question, who has answered, and the button that moves the game on.
 *
 * The phone never knows the answer before the room reveals it.
 */
const props = defineProps<{
  game: RecapGame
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

/** What this phone last picked this round. */
const sent = ref<number | null>(null)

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

const rightAnswer = computed(() =>
  props.game.right === null ? '' : (props.game.choices[props.game.right] ?? ''),
)

/** Why this player gets to hand out sips, if they do. */
const myDrink = computed(() => {
  const result = mine.value
  if (!result?.sips) return ''
  if (result.full && result.tookLead) return 'Du svarede rigtigt, og du har taget føringen.'
  return result.full ? 'Du svarede rigtigt.' : 'Du har taget føringen.'
})

/** Why this player has to drink, if they do: one line for each reason. */
const myPenalties = computed(() => {
  const result = mine.value
  if (!result?.drink) return []
  const why: string[] = []
  if (result.none) why.push('Du svarede forkert.')
  if (result.slowest) why.push('Du var den langsomste.')
  if (result.last) why.push('Du ligger sidst.')
  return why
})

const nextLabel = computed(() => {
  if (props.game.step === 'listen') return 'Vis svaret'
  if (props.game.step === 'final') return 'Tilbage til spilvalg'
  return props.game.round < props.game.rounds ? 'Næste spørgsmål' : 'Se slutstillingen'
})

// A new question: nothing picked.
watch(
  () => props.game.round,
  () => {
    sent.value = null
  },
)

function pick(index: number) {
  sent.value = index
  emit('answer', index)
  navigator.vibrate?.(18)
}
</script>

<template>
  <div class="flex flex-1 flex-col">
    <Transition name="nq-page" mode="out-in">
    <div :key="`${game.round}:${game.step}`" class="nq-rise flex flex-col">
    <p class="nq-label mt-7 justify-center">
      Spørgsmål
      <span class="text-white">{{ game.round }} / {{ game.rounds }}</span>
    </p>

    <!-- The question -->
    <template v-if="game.step === 'listen'">
      <p class="nq-recap-topic is-phone mt-4">{{ game.topic }} <span>{{ game.year }}</span></p>
      <h1 class="nq-recap-question is-phone mt-3">{{ game.question }}</h1>

      <p v-if="inControl" class="nq-lede mt-4 text-center">
        {{ answers }} af {{ players.length }} har svaret. Svaret vises af sig selv, når alle har
        svaret, eller tiden er gået.
      </p>

      <template v-else>
        <div class="mt-5 flex flex-col gap-3">
          <button
            v-for="(choice, i) in game.choices"
            :key="i"
            type="button"
            class="nq-choice"
            :class="{ 'is-picked': sent === i }"
            :aria-pressed="sent === i"
            @click="pick(i)"
          >
            <b>{{ quizLetter(i) }}</b>
            <span>
              <strong>{{ choice }}</strong>
            </span>
          </button>
        </div>
        <p v-if="sent !== null" class="nq-lede mt-5 text-center" role="status">
          Dit svar: <strong class="text-white">{{ quizLetter(sent) }}</strong
          >. Du kan skifte, men tiden tæller fra dit sidste svar.
        </p>
        <p v-else-if="answered" class="nq-lede mt-5 text-center" role="status">
          Dit svar er modtaget.
        </p>
      </template>
    </template>

    <!-- The answer -->
    <template v-else-if="game.step === 'reveal'">
      <p class="mt-4 text-center text-[0.9375rem]" style="color: var(--nq-dim)">
        {{ game.question }}
      </p>
      <p class="mt-2 text-center text-3xl leading-tight font-bold text-white">{{ rightAnswer }}</p>
      <p v-if="game.note" class="nq-lede mt-2 text-center">{{ game.note }}</p>

      <div v-if="!inControl" class="nq-panel mt-6 p-5 text-center">
        <p class="nq-label justify-center">Du svarede</p>
        <p v-if="!mine || mine.pick === null" class="mt-1 text-2xl font-bold text-white">
          Intet svar
        </p>
        <p v-else class="nq-typed mt-2" :class="mine.full ? 'is-ok' : 'is-off'">
          {{ game.choices[mine.pick] }}
        </p>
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
