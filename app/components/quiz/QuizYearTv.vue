<script setup lang="ts">
import { SIPS_EXACT, SIPS_LAST, SIPS_LEAD, type QuizPlayer, type YearGame } from '#shared/quiz'
import type { RoundAudio } from '~/composables/useQuizRound'

/**
 * The year game on the TV. A clip plays and a clock runs while the phones
 * answer; then the song, its year, and what everyone guessed; and after the
 * last song, the standings. Now and then, between two songs, a toast.
 *
 * The room decides everything. This only shows `game` as it arrives; the
 * clip and the clock are kept by `useQuizRound`.
 */
const props = defineProps<{
  game: YearGame
  players: QuizPlayer[]
  scores: Record<string, number>
  audio: RoundAudio
}>()

const emit = defineEmits<{
  next: []
  quit: []
  celebrate: [what: 'reveal' | 'toast' | 'final']
}>()

const { left, failed } = useQuizRound(() => props.game, props.audio, {
  next: () => emit('next'),
  celebrate: (what) => emit('celebrate', what),
})

const byId = computed(() => new Map(props.players.map((player) => [player.id, player])))

const rows = computed(() =>
  props.game.results.flatMap((result) => {
    const player = byId.value.get(result.playerId)
    return player ? [{ ...result, player, total: props.scores[player.id] ?? 0 }] : []
  }),
)

/**
 * The drinks worth calling out by name: who gets to hand out sips after this
 * song, and who is paying for last place. Everything else a player has to
 * drink is on their own row of the board.
 */
const drinks = computed(() => {
  const lines: { why: string; text: string }[] = []
  const exact = rows.value.filter((row) => row.exact).map((row) => row.player.name)
  if (exact.length) {
    lines.push({
      why: 'Lige i plet',
      text: `${quizNames(exact)} deler ${quizSips(SIPS_EXACT)} ud${exact.length > 1 ? ' hver' : ''}`,
    })
  }
  const leader = rows.value.find((row) => row.tookLead)
  if (leader) {
    lines.push({ why: 'Ny fører', text: `${leader.player.name} deler ${quizSips(SIPS_LEAD)} ud` })
  }
  const last = rows.value.filter((row) => row.last).map((row) => row.player.name)
  if (last.length) {
    lines.push({
      why: 'Sidsteplads',
      text: `${quizNames(last)} drikker ${quizSips(SIPS_LAST)}${last.length > 1 ? ' hver' : ''}`,
    })
  }
  return lines
})

const standings = computed(() =>
  props.players
    .map((player) => ({ player, total: props.scores[player.id] ?? 0 }))
    .sort((a, b) => b.total - a.total),
)

const answered = computed(
  () => props.players.filter((player) => props.game.answered.includes(player.id)).length,
)

const nextLabel = computed(() => {
  if (props.game.step === 'listen') return 'Vis svaret'
  if (props.game.step === 'final') return 'Tilbage til spilvalg'
  return props.game.round < props.game.rounds ? 'Næste sang' : 'Slutstilling'
})

function guessText(guess: number | null): string {
  if (guess === null) return 'Intet svar'
  if (props.game.mode === 'compare') return guess < 0 ? 'Før' : 'Efter'
  return String(guess)
}

</script>

<template>
  <section class="nq-game">
    <header class="nq-game-head">
      <p class="nq-title nq-game-round">
        Sang <b class="nq-digits">{{ game.round }}/{{ game.rounds }}</b>
      </p>
      <p
        v-if="game.step === 'listen'"
        class="nq-game-clock"
        :class="{ 'is-late': left <= 10 }"
        role="timer"
      >
        <b class="nq-digits">{{ left }}</b>
      </p>
    </header>

    <Transition name="nq-page" mode="out-in">
    <div :key="`${game.round}:${game.step}`" class="nq-game-stage">
    <!-- The clip is playing -->
    <div
      v-if="game.step === 'listen'"
      class="nq-game-main"
      :class="{ 'is-compare': game.mode === 'compare' }"
    >
      <div class="nq-eq" aria-hidden="true">
        <i v-for="n in 11" :key="n" :style="{ '--d': `${0.38 + ((n * 7) % 5) * 0.09}s` }" />
      </div>

      <template v-if="game.mode === 'compare' && game.against">
        <h1 class="nq-title nq-question">Før eller <span class="nq-mark">efter</span>?</h1>
        <p class="nq-game-lede">Er sangen, der spiller nu, fra før eller efter denne?</p>
        <div class="nq-songcard">
          <b class="nq-digits">{{ game.against.year }}</b>
          <div>
            <p class="nq-song-title">{{ game.against.title }}</p>
            <p class="nq-song-artist">{{ game.against.artist }}</p>
          </div>
        </div>
      </template>
      <h1 v-else class="nq-title nq-question">
        Hvilket <span class="nq-mark">år</span> er sangen fra?
      </h1>

      <ul class="nq-answered">
        <li
          v-for="(player, i) in players"
          :key="player.id"
          :class="{ 'is-in': game.answered.includes(player.id) }"
          :style="{ '--team': mascotColour(player.mascot) }"
          :data-seat="player.id"
        >
          <QuizMascot :kind="player.mascot" mood="still" :seed="i" :away="!player.connected" />
          <span>{{ player.name }}</span>
        </li>
      </ul>
      <p class="nq-game-lede">
        Svar på mobilen. Hurtige svar giver flest point, og den langsomste drikker.
        {{ answered }} af {{ players.length }} har svaret.
      </p>
    </div>

    <!-- The answer -->
    <div v-else-if="game.step === 'reveal' && game.answer" class="nq-reveal">
      <div class="nq-reveal-answer" :class="{ 'is-busy': drinks.length > 2 }">
        <p class="nq-title nq-reveal-year">
          <span class="nq-mark">{{ game.answer.year }}</span>
        </p>
        <p class="nq-song-title">{{ game.answer.title }}</p>
        <p class="nq-song-artist">{{ game.answer.artist }}</p>
        <p v-if="game.mode === 'compare' && game.against" class="nq-game-lede">
          {{ game.answer.year > game.against.year ? 'Efter' : 'Før' }}
          {{ game.against.title }} ({{ game.against.year }})
        </p>
        <ul v-if="drinks.length" class="nq-sips">
          <li v-for="line in drinks" :key="line.why">
            <b>{{ line.why }}</b>
            <span>{{ line.text }}</span>
          </li>
        </ul>
      </div>

      <ol class="nq-board">
        <li
          v-for="(row, i) in rows"
          :key="row.player.id"
          class="nq-slide-in"
          :class="{ 'is-zero': row.points === 0 }"
          :style="{ '--team': mascotColour(row.player.mascot), animationDelay: `${i * 70}ms` }"
          :data-seat="row.player.id"
        >
          <QuizMascot :kind="row.player.mascot" mood="still" />
          <span class="nq-board-name">{{ row.player.name }}</span>
          <span class="nq-board-guess">{{ guessText(row.guess) }}</span>
          <span class="nq-board-time" :class="{ 'is-slowest': row.slowest }">
            {{ row.ms === null ? '' : quizSeconds(row.ms) }}
          </span>
          <b class="nq-board-points">+{{ quizPoints(row.points) }}</b>
          <span class="nq-board-total">{{ quizPoints(row.total) }}</span>
          <span class="nq-board-drinks">
            <i v-if="row.sips" class="is-give">Del {{ row.sips }}</i>
            <i v-if="row.drink">Drik {{ row.drink }}</i>
          </span>
        </li>
      </ol>
    </div>

    <!-- Everyone drinks -->
    <div v-else-if="game.step === 'toast'" class="nq-game-main nq-toast">
      <p class="nq-toast-glass" aria-hidden="true">🥂</p>
      <h1 class="nq-title nq-question">Fælles <span class="nq-mark">skål</span>!</h1>
      <p class="nq-game-lede">Alle løfter glasset og drikker. Skål!</p>
    </div>

    <!-- The standings -->
    <div v-else class="nq-reveal">
      <div class="nq-reveal-answer">
        <h1 class="nq-title nq-question">Slut<span class="nq-mark">stilling</span></h1>
        <div
          v-if="standings[0]"
          class="nq-seat nq-winner"
          :style="{ '--team': mascotColour(standings[0].player.mascot) }"
          :data-seat="standings[0].player.id"
        >
          <span class="nq-seat-no" aria-hidden="true">01</span>
          <QuizMascot :kind="standings[0].player.mascot" mood="cheer" />
          <span class="nq-plate">{{ standings[0].player.name }}</span>
        </div>
      </div>

      <ol class="nq-board">
        <li
          v-for="(row, i) in standings"
          :key="row.player.id"
          class="nq-slide-in nq-board-rank"
          :style="{ '--team': mascotColour(row.player.mascot), animationDelay: `${i * 70}ms` }"
        >
          <b class="nq-board-place">{{ i + 1 }}</b>
          <QuizMascot :kind="row.player.mascot" mood="still" />
          <span class="nq-board-name">{{ row.player.name }}</span>
          <span class="nq-board-total">{{ quizPoints(row.total) }}</span>
        </li>
      </ol>
    </div>
    </div>
    </Transition>

    <footer class="nq-tv-bar">
      <button type="button" class="nq-btn nq-btn-ghost" @click="emit('next')">
        {{ nextLabel }}
        <span aria-hidden="true">&raquo;</span>
      </button>
      <button
        v-if="game.step !== 'final'"
        type="button"
        class="nq-btn nq-btn-ghost"
        @click="emit('quit')"
      >
        Afslut spillet
      </button>
      <span v-if="failed" class="nq-pill" role="status">Klippet kunne ikke hentes</span>
    </footer>
  </section>
</template>
