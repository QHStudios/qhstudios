<script setup lang="ts">
import {
  HITS_CLIP_SECONDS,
  REVERSE_BONUS,
  SIPS_FULL,
  SIPS_LAST,
  SIPS_LEAD,
  type HitsGame,
  type QuizPlayer,
  type SongGame,
  type SongResult,
} from '#shared/quiz'
import type { RoundAudio } from '~/composables/useQuizRound'

/**
 * The song game on the TV. A clip plays, sometimes backwards, too slow or
 * too fast, while the phones name the artist and the song (typed, or picked
 * from four, as the host chose). Then the song, and what everyone answered;
 * the clip starts again the right way round, so everyone hears what it was.
 *
 * It is also the hits game's screen, which is the same thing with a month
 * for a question: four songs on four cards, each played for a moment in
 * turn, and then how each of them did on the chart beside the answer.
 *
 * The room decides everything. This only shows `game` as it arrives; the
 * clip and the clock are kept by `useQuizRound`.
 */
const props = defineProps<{
  game: SongGame | HitsGame
  players: QuizPlayer[]
  scores: Record<string, number>
  audio: RoundAudio
}>()

const emit = defineEmits<{
  next: []
  quit: []
  celebrate: [what: 'reveal' | 'toast' | 'final']
}>()

const { left, failed, reel } = useQuizRound(() => props.game, props.audio, {
  next: () => emit('next'),
  celebrate: (what) => emit('celebrate', what),
})

/** The hits game, or null in the song game. */
const hits = computed(() => (props.game.kind === 'hits' ? props.game : null))
/** The answers are picked, not typed. */
const choice = computed(() => props.game.kind === 'hits' || props.game.input === 'choice')
const twist = computed(() => (props.game.kind === 'song' ? props.game.twist : 'none'))

/** How the songs that were not the answer did that month. */
const others = computed(() => {
  const game = hits.value
  if (!game) return []
  return game.choices.flatMap((song, i) => {
    const fact = game.facts[i]
    return fact && i !== game.right ? [{ letter: quizLetter(i), title: song.title, fact }] : []
  })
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
      why: choice.value ? 'Rigtigt' : 'Begge rigtige',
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
  if (props.game.round >= props.game.rounds) return 'Slutstilling'
  return hits.value ? 'Næste måned' : 'Næste sang'
})

/** What a pick was, as the board shows it. */
function pickText(result: SongResult): string {
  if (result.pick === null) return 'Intet svar'
  return `${quizLetter(result.pick)} · ${props.game.choices[result.pick]?.title ?? ''}`
}

/**
 * The title is set as big as its column takes: its longest word has to fit
 * on a line, and all of it on about three. The figures are the column's
 * width in em and the width of an average letter of the display face.
 */
const titleSize = computed(() => {
  const title = props.game.answer?.title ?? ''
  const longest = Math.max(...title.split(/\s+/).map((word) => word.length), 1)
  // In the hits game the column has three more songs to show under it.
  const most = hits.value ? 4.2 : 6.4
  const size = Math.min(most, 23 / (0.5 * longest + 0.6), 105 / Math.max(title.length, 1))
  return `${Math.max(2.4, size).toFixed(2)}em`
})
</script>

<template>
  <section class="nq-game">
    <header class="nq-game-head">
      <p class="nq-title nq-game-round">
        {{ hits ? 'Måned' : 'Sang' }} <b class="nq-digits">{{ game.round }}/{{ game.rounds }}</b>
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
      :class="{ 'is-compare': choice }"
    >
      <p v-if="twist !== 'none'" class="nq-twist" :class="`is-${twist}`">
        <b>{{ quizTwist(twist) }}</b>
        <span v-if="twist === 'reverse'">{{ REVERSE_BONUS }}x point</span>
      </p>

      <div v-if="!hits" class="nq-eq" :class="`is-${twist}`" aria-hidden="true">
        <i v-for="n in 11" :key="n" :style="{ '--d': `${0.38 + ((n * 7) % 5) * 0.09}s` }" />
      </div>

      <template v-if="choice">
        <template v-if="hits">
          <h1 class="nq-title nq-question">Størst i <span class="nq-mark">{{ hits.month }}</span>?</h1>
          <p class="nq-game-lede">
            Hvilken af de fire lå nummer 1 flest uger på hitlisten i {{ hits.month }} {{ hits.year }}?
          </p>
          <ol
            class="nq-hitcards"
            :class="{ 'is-rolling': reel >= 0 }"
            :style="{ '--clip': `${HITS_CLIP_SECONDS}s` }"
          >
            <li
              v-for="(song, i) in hits.choices"
              :key="i"
              class="nq-hitcard"
              :class="{ 'is-playing': reel === i }"
            >
              <span class="nq-hitcard-art">
                <img v-if="song.art" :src="song.art" alt="" decoding="async">
                <b>{{ quizLetter(i) }}</b>
                <i v-if="reel === i" aria-hidden="true">Spiller nu</i>
              </span>
              <span class="nq-hitcard-text">
                <strong>{{ song.title }}</strong>
                <em>{{ song.artist }}</em>
              </span>
            </li>
          </ol>
        </template>
        <h1 v-else class="nq-title nq-question">Hvilken <span class="nq-mark">sang</span> er det?</h1>
        <ol v-if="!hits" class="nq-choices">
          <li v-for="(choice, i) in game.choices" :key="i">
            <b>{{ quizLetter(i) }}</b>
            <span>
              <strong>{{ choice.title }}</strong>
              <em>{{ choice.artist }}</em>
            </span>
          </li>
        </ol>
      </template>
      <h1 v-else class="nq-title nq-question">Hvem synger <span class="nq-mark">hvad</span>?</h1>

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
        <template v-if="choice">Vælg på mobilen.</template>
        <template v-else>Skriv kunstner og titel på mobilen. Stavefejl er tilgivet.</template>
        Hurtige svar giver flest point. {{ answered }} af {{ players.length }} har svaret.
      </p>
    </div>

    <!-- The answer -->
    <div
      v-else-if="game.step === 'reveal' && game.answer"
      class="nq-reveal is-song"
      :class="{ 'is-hits': hits }"
    >
      <div class="nq-reveal-answer">
        <p v-if="twist !== 'none'" class="nq-twist is-small" :class="`is-${twist}`">
          <b>{{ quizTwist(twist) }}</b>
          <span v-if="twist === 'reverse'">{{ REVERSE_BONUS }}x point</span>
        </p>
        <p class="nq-title nq-reveal-song" :style="{ fontSize: titleSize }">
          <span class="nq-mark">{{ game.answer.title }}</span>
        </p>
        <p class="nq-song-title">{{ game.answer.artist }}</p>
        <template v-if="hits">
          <p v-if="hits.right !== null && hits.facts[hits.right]" class="nq-song-artist">
            {{ quizHitFact(hits.facts[hits.right]!) }} i {{ hits.month }}
          </p>
          <ul class="nq-hitfacts">
            <li v-for="song in others" :key="song.letter">
              <b>{{ song.letter }}</b>
              <span>{{ song.title }}</span>
              <em>{{ quizHitFact(song.fact) }}</em>
            </li>
          </ul>
        </template>
        <p v-else class="nq-song-artist">{{ game.answer.year }}</p>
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
          <span v-if="choice" class="nq-board-typed">
            <span :class="row.pick === null ? 'is-none' : row.full ? 'is-ok' : 'is-off'">
              {{ pickText(row) }}
            </span>
          </span>
          <span v-else-if="row.ms === null" class="nq-board-typed">
            <span class="is-none">Intet svar</span>
          </span>
          <span v-else class="nq-board-typed">
            <span :class="row.artistOk ? 'is-ok' : 'is-off'">{{ row.artist || '(ingen kunstner)' }}</span>
            <span :class="row.titleOk ? 'is-ok' : 'is-off'">{{ row.title || '(ingen titel)' }}</span>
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
      <span v-if="failed" class="nq-pill" role="status">Klippet kunne ikke hentes</span>
    </footer>
  </section>
</template>
