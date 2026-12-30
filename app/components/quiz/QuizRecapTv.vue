<script setup lang="ts">
import {
  SIPS_FULL,
  SIPS_LAST,
  SIPS_LEAD,
  type QuizPlayer,
  type RecapGame,
  type SongResult,
} from '#shared/quiz'
import type { RoundAudio } from '~/composables/useQuizRound'

/**
 * The year in review on the TV: a question about the year that is ending and
 * four answers, while the phones pick. Then the right one, a line more about
 * it, and what everyone picked. No song plays; the lobby's music does.
 *
 * The room decides everything. This only shows `game` as it arrives; the
 * clock is kept by `useQuizRound`.
 */
const props = defineProps<{
  game: RecapGame
  players: QuizPlayer[]
  scores: Record<string, number>
  audio: RoundAudio
}>()

const emit = defineEmits<{
  next: []
  quit: []
  celebrate: [what: 'reveal' | 'toast' | 'final']
}>()

const { left } = useQuizRound(() => props.game, props.audio, {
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

/** The drinks worth calling out by name. The rest is on each player's row. */
const drinks = computed(() => {
  const lines: { why: string; text: string }[] = []
  const full = rows.value.filter((row) => row.full).map((row) => row.player.name)
  if (full.length) {
    lines.push({
      why: 'Rigtigt',
      // With half the room right, the names would fill the screen.
      text:
        full.length > 3
          ? `${full.length} spillere deler ${quizSips(SIPS_FULL)} ud hver`
          : `${quizNames(full)} deler ${quizSips(SIPS_FULL)} ud${full.length > 1 ? ' hver' : ''}`,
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
  return props.game.round < props.game.rounds ? 'Næste spørgsmål' : 'Slutstilling'
})

const rightAnswer = computed(() =>
  props.game.right === null ? '' : (props.game.choices[props.game.right] ?? ''),
)

/** What a pick was, as the board shows it. */
function pickText(result: SongResult): string {
  if (result.pick === null) return 'Intet svar'
  return `${quizLetter(result.pick)} · ${props.game.choices[result.pick] ?? ''}`
}

/** A long question is set smaller, so it stays on three lines. */
const questionSize = computed(() => {
  const length = props.game.question.length
  return length > 96 ? 2.4 : length > 75 ? 2.7 : length > 48 ? 3 : 3.4
})

/**
 * The question's size and its line length. The line is as long as the row of
 * answers under it whatever the size, so a long question takes two lines and
 * not three.
 */
const questionStyle = computed(() => ({
  fontSize: `${questionSize.value}em`,
  maxWidth: `${(70 / questionSize.value).toFixed(2)}em`,
}))

/**
 * The answer is set as big as its column takes: its longest word has to fit
 * on a line, and all of it on about two, which leaves room under it for the
 * note and for who drinks.
 */
const answerSize = computed(() => {
  const text = rightAnswer.value
  const longest = Math.max(...text.split(/\s+/).map((word) => word.length), 1)
  const size = Math.min(4.6, 23 / (0.5 * longest + 0.6), 72 / Math.max(text.length, 1))
  return `${Math.max(2, size).toFixed(2)}em`
})
</script>

<template>
  <section class="nq-game">
    <header class="nq-game-head">
      <p class="nq-title nq-game-round">
        Spørgsmål <b class="nq-digits">{{ game.round }}/{{ game.rounds }}</b>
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
    <!-- The question -->
    <div v-if="game.step === 'listen'" class="nq-game-main nq-recap">
      <p class="nq-recap-topic">{{ game.topic }} <span>{{ game.year }}</span></p>
      <h1 class="nq-recap-question" :style="questionStyle">{{ game.question }}</h1>
      <ol class="nq-choices is-text">
        <li v-for="(choice, i) in game.choices" :key="i">
          <b>{{ quizLetter(i) }}</b>
          <span>
            <strong>{{ choice }}</strong>
          </span>
        </li>
      </ol>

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
        Vælg på mobilen. Hurtige svar giver flest point. {{ answered }} af {{ players.length }} har
        svaret.
      </p>
    </div>

    <!-- The answer -->
    <div v-else-if="game.step === 'reveal'" class="nq-reveal is-song is-recap">
      <div class="nq-reveal-answer">
        <p class="nq-recap-asked">{{ game.question }}</p>
        <p class="nq-title nq-reveal-song" :style="{ fontSize: answerSize }">
          <span class="nq-mark">{{ rightAnswer }}</span>
        </p>
        <p v-if="game.note" class="nq-recap-note">{{ game.note }}</p>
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
          <span class="nq-board-typed">
            <span :class="row.pick === null ? 'is-none' : row.full ? 'is-ok' : 'is-off'">
              {{ pickText(row) }}
            </span>
          </span>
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
    </footer>
  </section>
</template>
