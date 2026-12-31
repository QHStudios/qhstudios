<script setup lang="ts">
import type { QuizPlayer } from '#shared/quiz'

/**
 * The show opens. Played on the TV when the host presses start, before the
 * game selector. It is cut like the opening of a sports broadcast:
 *
 * 1. The announcer's words fly in one line at a time and land hard, ending
 *    on the quiz's name and the year.
 * 2. The roll call. Every contestant gets the whole screen for a moment:
 *    their character storms in from one side, their name slams in from the
 *    other.
 * 3. The studio doors slam shut and a drum rolls.
 * 4. The doors fly apart: the host drops onto the stage at the lectern, the
 *    name lands letter by letter, the contestants go wild along the front,
 *    and hype lines fly across. Then one last card, and the show is on.
 *
 * It is a list of beats on a timer. A beat is what fills the screen; the act
 * it belongs to is a class on the root (`is-open`, `is-roll`, `is-reveal`)
 * and the CSS in quiz.css does the rest. Sound and confetti are not made
 * here: the page that owns the speakers and the confetti canvas is told of
 * each act with `cue`, of every hard landing with `hit`, and of each
 * contestant's card with `card`.
 *
 * With no host on a phone there is nobody to present, so the doors open on
 * the quiz's name instead.
 *
 * The timing is musical, so that a soundtrack can be cut to it: everything
 * that lands, lands on a beat of 120 to the minute (`BEAT`). Every
 * contestant has the screen for `CARD_BEATS`, a whole bar, so the roll call
 * is as long as the room is big. The cue sheet in the README is the scene
 * with four contestants, which is what the soundtrack was written to; with
 * more or fewer, everything after the roll call comes that much later or
 * sooner (still on the beat), and the page makes the music fit.
 */
const props = defineProps<{
  hosts: QuizPlayer[]
  audience: QuizPlayer[]
}>()

const emit = defineEmits<{
  cue: [act: 'open' | 'roll' | 'reveal' | 'finale']
  hit: []
  card: [player: QuizPlayer, side: 'left' | 'right']
  done: []
}>()

type Side = 'left' | 'right' | 'top' | 'bottom'

type Beat =
  | { kind: 'say'; text: string; from: Side }
  | { kind: 'title' }
  | { kind: 'card'; player: QuizPlayer; number: string; side: 'left' | 'right' }
  | { kind: 'roll' }
  | { kind: 'reveal' }

/** One beat at 120 to the minute. Four make a bar. */
const BEAT = 500
/** How long after it appears something that flies in touches down (`nq-fly`). */
const LAND = 230
/** The same for the doors closing, for the host dropping onto the stage, and for a hype line. */
const DOORS_SHUT = 360
const HOST_LANDS = BEAT
const HYPE_LANDS = 190
/** How long each contestant has the screen in the roll call, in beats. */
const CARD_BEATS = (QUIZ_INTRO_CARD_SECONDS * 1000) / BEAT
/** What flies across the stage once the host is on it. */
const HYPE = ['Giv en hånd!', 'Skål!', 'Så er der quiz!']

/**
 * When things land, counted in beats from the start.
 * Bars 1 and 2: the announcer, on the backbeats. Bar 3: the year, on the one.
 * Bar 4: "tonight's contestants". From bar 5: the roll call, a bar each.
 * Everything from `doors` on is given as it is with four contestants (bar 9:
 * the doors, then a word on each beat; bar 10: the drum on its own; bar 11:
 * the host; then a hype line every three beats, and the last card in bar
 * 14), and moves with the length of the roll call.
 */
const AT = {
  says: [1, 3, 5],
  title: [7, 7.5, 8],
  contestants: 12,
  rollCall: 16,
  doors: 32,
  reveal: 40,
  hype: [44, 47, 50],
  finale: [53, 54],
  done: 57,
}

const beat = shallowRef<Beat | null>(null)
/** Counts the beats, so each one is a fresh element and its animation plays. */
const turn = ref(0)
const hype = ref<{ text: string; n: number } | null>(null)
const finale = ref(false)
const cam = ref<HTMLElement | null>(null)
const timers: ReturnType<typeof setTimeout>[] = []

const hasHost = computed(() => props.hosts.length > 0)
const names = computed(() => props.hosts.map((host) => host.name).join(' & '))
const letters = computed(() => [...`${names.value}!`])

const act = computed(() => {
  if (beat.value?.kind === 'roll') return 'roll'
  return beat.value?.kind === 'reveal' ? 'reveal' : 'open'
})

/** How long each word of the drum roll's line waits, to land on its own beat. */
function rollWait(word: number): string {
  return `${DOORS_SHUT + (word + 1) * BEAT - LAND}ms`
}

/** The same for the two halves of the last card. */
const finaleWaits = AT.finale.map((lands) => `${(lands - AT.finale[0]! + 1) * BEAT - LAND}ms`)

/** The stage is lit in the host's colour. */
const light = computed(() => (props.hosts[0] ? mascotColour(props.hosts[0].mascot) : '#f72b6f'))

const year = String(quizYear())

const rollWords = computed(() => {
  if (!hasHost.value) return ['Er', 'I', 'klar?']
  return ['Og', 'aftenens', props.hosts.length > 1 ? 'værter' : 'vært', 'er']
})

const label = computed(() =>
  hasHost.value
    ? `Showet åbner. Aftenens ${props.hosts.length > 1 ? 'værter' : 'vært'} er ${names.value}.`
    : 'Showet åbner. Velkommen til nytårsquiz.',
)

/** A name as big as its length allows: short names shout, long ones still fit. */
function nameSize(name: string, most: number, room: number): string {
  return `${Math.min(most, room / (0.5 * Math.max(name.length, 1))).toFixed(2)}em`
}

function at(ms: number, run: () => void) {
  timers.push(setTimeout(run, ms))
}

/** Something heavy has landed: the page makes the sound, the picture jolts. */
function hit() {
  emit('hit')
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  cam.value?.animate(
    [
      { translate: '0 0' },
      { translate: '-0.5em 0.4em' },
      { translate: '0.4em -0.3em' },
      { translate: '-0.25em 0.18em' },
      { translate: '0 0' },
    ],
    { duration: 260, easing: 'ease-out' },
  )
}

/**
 * Put a beat on screen so that it lands on `beats` (counted from the start).
 * `lead` is how long it flies before it lands, and `more` are further
 * landings within it, as beats.
 */
function show(beats: number, next: Beat, lead = LAND, more: number[] = []) {
  at(beats * BEAT - lead, () => {
    beat.value = next
    turn.value++
  })
  for (const land of [beats, ...more]) at(land * BEAT, hit)
}

onMounted(() => {
  emit('cue', 'open')

  // 1. The announcer. Nothing is on screen until the first line flies in.
  show(AT.says[0]!, { kind: 'say', text: 'Mine damer', from: 'left' })
  show(AT.says[1]!, { kind: 'say', text: 'og herrer', from: 'right' })
  show(AT.says[2]!, { kind: 'say', text: 'Velkommen til', from: 'top' })
  show(AT.title[0]!, { kind: 'title' }, LAND, AT.title.slice(1))

  // 2. The roll call: a bar for everyone who is playing, each landing on the
  // one. The doors shut when the last of them has had theirs, so the rest of
  // the scene is `late` beats later than in `AT` (earlier, in a small room).
  // The page makes the soundtrack as long: see `quizIntroParts`.
  const text = props.audience.length === 1 ? 'Aftenens deltager' : 'Aftenens deltagere'
  show(AT.contestants, { kind: 'say', text, from: 'bottom' })
  const doors = AT.rollCall + props.audience.length * CARD_BEATS
  const late = doors - AT.doors
  props.audience.forEach((player, i) => {
    const side = i % 2 ? 'right' : 'left'
    const lands = AT.rollCall + i * CARD_BEATS
    at(lands * BEAT - LAND, () => emit('card', player, side))
    show(lands, { kind: 'card', player, number: String(i + 1).padStart(2, '0'), side })
  })

  // 3. The doors, and the drum.
  at(doors * BEAT - DOORS_SHUT, () => emit('cue', 'roll'))
  show(doors, { kind: 'roll' }, DOORS_SHUT, [1, 2, 3, 4].slice(0, rollWords.value.length).map((n) => doors + n))

  // 4. The host: the doors open on the one, the host lands on the two.
  const opens = (AT.reveal + late) * BEAT
  at(opens, () => emit('cue', 'reveal'))
  at(opens, () => {
    beat.value = { kind: 'reveal' }
    turn.value++
  })
  at(opens + (hasHost.value ? HOST_LANDS : 150 + LAND), hit)
  if (hasHost.value) at(opens + 650 + letters.value.length * 55 + 150, hit)
  AT.hype.forEach((beats, n) => {
    const lands = beats + late
    at(lands * BEAT - HYPE_LANDS, () => (hype.value = { text: HYPE[n]!, n }))
    at(lands * BEAT, hit)
  })

  // The last card: pink across everything half a beat early, then the words.
  at((AT.finale[0]! + late) * BEAT - BEAT, () => {
    hype.value = null
    finale.value = true
    emit('cue', 'finale')
  })
  for (const lands of AT.finale) at((lands + late) * BEAT, hit)
  at((AT.done + late) * BEAT, () => emit('done'))
})

onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div
    class="nq-intro"
    :class="[`is-${act}`, { 'is-titlecard': !hasHost }]"
    :style="{ '--team': light }"
    role="img"
    :aria-label="label"
  >
    <div ref="cam" class="nq-intro-cam">
      <span class="nq-beam" />
      <span class="nq-beam" />
      <span class="nq-beam" />
      <span class="nq-beam" />

      <!-- A line from the announcer -->
      <div
        v-if="beat?.kind === 'say'"
        :key="`say${turn}`"
        class="nq-intro-says"
        :class="`is-from-${beat.from}`"
      >
        <p class="nq-title nq-fly">{{ beat.text }}</p>
      </div>

      <!-- The quiz's name and the year -->
      <div v-else-if="beat?.kind === 'title'" :key="`title${turn}`" class="nq-intro-says nq-intro-title">
        <p class="nq-title">
          <span class="nq-fly is-from-left">Nytårs</span>
          <span class="nq-mark nq-fly is-from-right" :style="{ '--wait': `${BEAT / 2}ms` }">quiz</span>
        </p>
        <p class="nq-title nq-intro-year nq-fly is-from-bottom" :style="{ '--wait': `${BEAT}ms` }">
          {{ year }}
        </p>
      </div>

      <!-- One contestant, the whole screen -->
      <div
        v-else-if="beat?.kind === 'card'"
        :key="`card${turn}`"
        class="nq-intro-card"
        :class="`is-${beat.side}`"
        :style="{ '--team': mascotColour(beat.player.mascot) }"
      >
        <span class="nq-card-slab" />
        <span class="nq-card-no" aria-hidden="true">{{ beat.number }}</span>
        <QuizMascot :kind="beat.player.mascot" mood="cheer" :seed="turn" />
        <div class="nq-card-text">
          <p class="nq-card-kicker">Deltager {{ beat.number }}</p>
          <p class="nq-title nq-card-name" :style="{ fontSize: nameSize(beat.player.name, 13, 35) }">
            <span>{{ beat.player.name }}</span>
          </p>
        </div>
      </div>

      <!-- Behind the doors until they open -->
      <div v-else-if="beat?.kind === 'reveal'" class="nq-intro-reveal">
        <div class="nq-rays" />

        <template v-if="hasHost">
          <p class="nq-intro-kicker nq-fly is-from-left" style="--wait: 350ms">
            {{ hosts.length > 1 ? 'Aftenens værter' : 'Aftenens vært' }}
          </p>
          <p class="nq-title nq-intro-name" :style="{ fontSize: nameSize(names, 8.4, 60) }">
            <span class="nq-mark">
              <span v-for="(letter, i) in letters" :key="i" class="nq-letter" :style="{ '--i': i }">{{
                letter
              }}</span>
            </span>
          </p>

          <div class="nq-podium-wrap">
            <div
              v-for="(host, i) in hosts"
              :key="host.id"
              class="nq-podium-spot"
              :style="{ '--team': mascotColour(host.mascot), '--i': i }"
            >
              <QuizMascot :kind="host.mascot" mood="cheer" :seed="i * 3" :data-seat="host.id" />
              <div class="nq-podium">
                <QuizCrown filled />
                <span>Vært</span>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <p class="nq-intro-kicker nq-fly is-from-left">Velkommen til</p>
          <p class="nq-title nq-intro-name">
            <span class="nq-mark nq-fly is-from-top" style="--wait: 150ms">Nytårsquiz!</span>
          </p>
        </template>

        <p class="nq-applause nq-applause-l">Applaus</p>
        <p class="nq-applause nq-applause-r">Applaus</p>
      </div>

      <div class="nq-door nq-door-l" aria-hidden="true">{{ year.slice(0, 2) }}</div>
      <div class="nq-door nq-door-r" aria-hidden="true">{{ year.slice(2) }}</div>

      <!-- The drum rolls, in front of the doors -->
      <div v-if="beat?.kind === 'roll'" class="nq-intro-says nq-intro-roll">
        <p class="nq-title">
          <span
            v-for="(word, i) in rollWords"
            :key="word"
            class="nq-fly is-from-top"
            :style="{ '--wait': rollWait(i) }"
            >{{ word }}</span
          >
        </p>
      </div>

      <template v-if="beat?.kind === 'reveal'">
        <div class="nq-flash" />

        <div class="nq-audience">
          <QuizMascot
            v-for="(player, i) in audience"
            :key="player.id"
            :kind="player.mascot"
            mood="cheer"
            :seed="i * 5 + 1"
            :style="{ '--i': i }"
            :data-seat="player.id"
          />
        </div>

        <p v-if="hype" :key="hype.n" class="nq-title nq-hype" :class="`is-${hype.n % 3}`">
          <span>{{ hype.text }}</span>
        </p>
      </template>

      <!-- The last card: the show is on -->
      <div v-if="finale" class="nq-intro-finale">
        <p class="nq-title">
          <span class="nq-fly is-from-left" :style="{ '--wait': finaleWaits[0] }">Lad os</span>
          <span class="nq-fly is-from-right" :style="{ '--wait': finaleWaits[1] }">komme i gang!</span>
        </p>
      </div>
    </div>

    <button type="button" class="nq-btn nq-btn-ghost nq-intro-skip" @click="emit('done')">
      Spring over
    </button>
  </div>
</template>
