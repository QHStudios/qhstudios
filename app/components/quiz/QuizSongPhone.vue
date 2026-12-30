<script setup lang="ts">
import { REVERSE_BONUS, type HitsGame, type QuizPlayer, type SongGame } from '#shared/quiz'

/**
 * The song game on a phone. For a player: two fields, artist and title (or
 * four songs to pick from, if the host chose that), then what the song was
 * and what the answer earned. For the host: who has answered, the button
 * that moves the game on, and, when answers are typed, a way to accept one
 * the room turned down (under the buttons, so the list never pushes them
 * out of reach).
 *
 * It is also the hits game's screen: a month for a question, and four songs
 * to pick from.
 *
 * The phone never knows the answer before the room reveals it.
 */
const props = defineProps<{
  game: SongGame | HitsGame
  players: QuizPlayer[]
  scores: Record<string, number>
  playerId: string
  /** This phone runs the quiz and does not play. */
  inControl: boolean
}>()

const emit = defineEmits<{
  answer: [value: number | { artist: string; title: string }]
  approve: [playerId: string, part: 'artist' | 'title']
  next: []
  quit: []
}>()

/** The hits game, or null in the song game. */
const hits = computed(() => (props.game.kind === 'hits' ? props.game : null))
/** The answers are picked, not typed. */
const choice = computed(() => props.game.kind === 'hits' || props.game.input === 'choice')
const twist = computed(() => (props.game.kind === 'song' ? props.game.twist : 'none'))
/** How the right song did that month, once it is known. */
const rightFact = computed(() => {
  const game = hits.value
  return game && game.right !== null ? (game.facts[game.right] ?? null) : null
})

/** What is in the fields, and what this phone last sent this round. */
const artist = ref('')
const title = ref('')
const sent = ref<{ artist: string; title: string } | number | null>(null)

const tidy = (text: string) => text.replace(/\s+/g, ' ').trim()
const valid = computed(() => tidy(artist.value) !== '' || tidy(title.value) !== '')
/** The fields hold something other than what was last sent. */
const changed = computed(() => {
  const last = sent.value
  if (last === null || typeof last === 'number') return true
  return last.artist !== tidy(artist.value) || last.title !== tidy(title.value)
})

/** True after a reload too, when `sent` has been forgotten. */
const answered = computed(() => props.game.answered.includes(props.playerId))
const answers = computed(
  () => props.players.filter((player) => props.game.answered.includes(player.id)).length,
)

const mine = computed(() => props.game.results.find((result) => result.playerId === props.playerId))
const total = computed(() => props.scores[props.playerId] ?? 0)

const byId = computed(() => new Map(props.players.map((player) => [player.id, player])))

const standings = computed(() =>
  props.players
    .map((player) => ({ player, total: props.scores[player.id] ?? 0 }))
    .sort((a, b) => b.total - a.total),
)
const place = computed(() => standings.value.findIndex((row) => row.player.id === props.playerId) + 1)

/** Typed answers the room turned down, for the host to look over. */
const doubts = computed(() =>
  choice.value
    ? []
    : props.game.results.flatMap((result) => {
        const player = byId.value.get(result.playerId)
        // Only what was typed and turned down: an empty field has nothing to accept.
        const open = (!result.artistOk && result.artist) || (!result.titleOk && result.title)
        return player && open ? [{ ...result, player }] : []
      }),
)

/** Why this player gets to hand out sips, if they do. */
const myDrink = computed(() => {
  const result = mine.value
  if (!result?.sips) return ''
  const right =
    choice.value ? 'Du valgte den rigtige sang' : 'Både kunstner og titel'
  if (result.full && result.tookLead) return `${right}, og du har taget føringen.`
  return result.full ? `${right}.` : 'Du har taget føringen.'
})

/** Why this player has to drink, if they do: one line for each reason. */
const myPenalties = computed(() => {
  const result = mine.value
  if (!result?.drink) return []
  const why: string[] = []
  if (result.none) why.push('Du havde intet rigtigt.')
  if (result.slowest) why.push('Du var den langsomste.')
  if (result.last) why.push('Du ligger sidst.')
  return why
})

const nextLabel = computed(() => {
  if (props.game.step === 'listen') return 'Vis svaret'
  if (props.game.step === 'final') return 'Tilbage til spilvalg'
  if (props.game.round >= props.game.rounds) return 'Se slutstillingen'
  return hits.value ? 'Næste måned' : 'Næste sang'
})

// A new song: empty fields.
watch(
  () => props.game.round,
  () => {
    artist.value = ''
    title.value = ''
    sent.value = null
  },
)

function submit() {
  if (!valid.value) return
  sent.value = { artist: tidy(artist.value), title: tidy(title.value) }
  emit('answer', sent.value)
  navigator.vibrate?.(18)
  // Put the keyboard away, so the confirmation is in view.
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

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
      {{ hits ? 'Måned' : 'Sang' }}
      <span class="text-white">{{ game.round }} / {{ game.rounds }}</span>
    </p>

    <!-- The clip is playing -->
    <template v-if="game.step === 'listen'">
      <p v-if="twist !== 'none'" class="nq-twist is-phone mt-3" :class="`is-${twist}`">
        <b>{{ quizTwist(twist) }}</b>
        <span v-if="twist === 'reverse'">{{ REVERSE_BONUS }}x point</span>
      </p>

      <template v-if="inControl">
        <h1 class="nq-title nq-phone-title mt-3 text-center">
          <template v-if="hits">Størst i <span class="nq-mark">{{ hits.month }}</span>?</template>
          <template v-else>Der lyttes</template>
        </h1>
        <p class="nq-lede mt-4 text-center">
          {{ answers }} af {{ players.length }} har svaret. Svaret vises af sig selv, når alle har
          svaret, eller tiden er gået.
        </p>
      </template>

      <template v-else-if="choice">
        <template v-if="hits">
          <h1 class="nq-title nq-phone-title mt-3 text-center">
            Størst i <span class="nq-mark">{{ hits.month }}</span>?
          </h1>
          <p class="nq-lede mt-3 text-center">
            Hvilken lå nummer 1 flest uger på hitlisten i {{ hits.month }} {{ hits.year }}?
          </p>
        </template>
        <h1 v-else class="nq-title nq-phone-title mt-3 text-center">
          Hvilken <span class="nq-mark">sang</span>?
        </h1>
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
            <img
              v-if="hits?.choices[i]?.art"
              :src="hits.choices[i]!.art!"
              alt=""
              decoding="async"
            >
            <span>
              <strong>{{ choice.title }}</strong>
              <em>{{ choice.artist }}</em>
            </span>
          </button>
        </div>
        <p v-if="typeof sent === 'number'" class="nq-lede mt-5 text-center" role="status">
          Dit svar: <strong class="text-white">{{ quizLetter(sent) }}</strong
          >. Du kan skifte, men tiden tæller fra dit sidste svar.
        </p>
        <p v-else-if="answered" class="nq-lede mt-5 text-center" role="status">
          Dit svar er modtaget.
        </p>
      </template>

      <template v-else>
        <h1 class="nq-title nq-phone-title mt-3 text-center">
          Gæt <span class="nq-mark">sangen</span>
        </h1>
        <form class="mt-5 flex flex-col gap-4" novalidate @submit.prevent="submit">
          <div>
            <label for="quiz-artist" class="nq-label">Kunstner</label>
            <input
              id="quiz-artist"
              v-model="artist"
              class="nq-input mt-2"
              type="text"
              autocomplete="off"
              autocapitalize="words"
              autocorrect="off"
              spellcheck="false"
              enterkeyhint="next"
              maxlength="80"
            >
          </div>
          <div>
            <label for="quiz-title" class="nq-label">Titel</label>
            <input
              id="quiz-title"
              v-model="title"
              class="nq-input mt-2"
              type="text"
              autocomplete="off"
              autocapitalize="sentences"
              autocorrect="off"
              spellcheck="false"
              enterkeyhint="send"
              maxlength="80"
            >
          </div>
          <div class="mt-1 px-1">
            <button type="submit" class="nq-btn w-full" :disabled="!valid || !changed">
              {{ sent === null ? 'Lås svar' : 'Ret svar' }}
            </button>
          </div>
        </form>
        <p v-if="sent !== null" class="nq-lede mt-5 text-center" role="status">
          Dit svar er låst. Du kan rette det, men tiden tæller fra dit sidste svar.
        </p>
        <p v-else-if="answered" class="nq-lede mt-5 text-center" role="status">
          Dit svar er modtaget. Du kan stadig rette det.
        </p>
        <p v-else class="mt-5 text-center text-[0.9375rem]" style="color: var(--nq-dim)">
          Det ene er nok til halve point. Stavefejl er tilgivet. Intet rigtigt, eller langsomst
          af alle, og du drikker.
        </p>
      </template>
    </template>

    <!-- The answer -->
    <template v-else-if="game.step === 'reveal' && game.answer">
      <p class="mt-4 text-center text-3xl leading-tight font-bold text-white">
        {{ game.answer.title }}
      </p>
      <p class="nq-lede mt-1 text-center">
        {{ game.answer.artist }} ·
        {{ rightFact ? quizHitFact(rightFact) : game.answer.year }}
      </p>

      <div v-if="!inControl" class="nq-panel mt-6 p-5 text-center">
        <p class="nq-label justify-center">Du svarede</p>
        <template v-if="!mine || mine.ms === null">
          <p class="mt-1 text-2xl font-bold text-white">Intet svar</p>
        </template>
        <template v-else-if="choice">
          <p class="nq-typed mt-2" :class="mine.full ? 'is-ok' : 'is-off'">
            {{ mine.pick === null ? '' : game.choices[mine.pick]?.title }}
          </p>
        </template>
        <template v-else>
          <p class="nq-typed mt-2" :class="mine.artistOk ? 'is-ok' : 'is-off'">
            {{ mine.artist || '(ingen kunstner)' }}
          </p>
          <p class="nq-typed mt-1" :class="mine.titleOk ? 'is-ok' : 'is-off'">
            {{ mine.title || '(ingen titel)' }}
          </p>
        </template>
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

    <!-- The host has the last word on a typed answer. -->
    <div v-if="inControl && game.step === 'reveal' && !choice" class="mt-7">
      <p class="nq-label">Afviste svar</p>
      <p v-if="doubts.length === 0" class="nq-lede mt-2">Ingen. Alle svar er godkendt.</p>
      <template v-else>
        <p class="mt-1 text-[0.9375rem]" style="color: var(--nq-dim)">
          Var et svar rigtigt alligevel? Tryk for at godkende det.
        </p>
        <ul class="nq-doubts mt-3">
          <li
            v-for="row in doubts"
            :key="row.playerId"
            :style="{ '--team': mascotColour(row.player.mascot) }"
          >
            <p class="font-bold text-white">{{ row.player.name }}</p>
            <button
              v-if="!row.artistOk && row.artist"
              type="button"
              class="nq-doubt"
              :aria-label="`Godkend kunstner for ${row.player.name}: ${row.artist}`"
              @click="emit('approve', row.playerId, 'artist')"
            >
              <span>
                <em>Kunstner</em>
                <strong>{{ row.artist }}</strong>
              </span>
              <b>Godkend</b>
            </button>
            <button
              v-if="!row.titleOk && row.title"
              type="button"
              class="nq-doubt"
              :aria-label="`Godkend titel for ${row.player.name}: ${row.title}`"
              @click="emit('approve', row.playerId, 'title')"
            >
              <span>
                <em>Titel</em>
                <strong>{{ row.title }}</strong>
              </span>
              <b>Godkend</b>
            </button>
          </li>
        </ul>
      </template>
    </div>
  </div>
</template>
