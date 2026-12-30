<script setup lang="ts">
import { HOST_MASCOT, MASCOTS, type MascotId } from '#shared/quiz'

/**
 * A gear head: head and shoulders of someone whose face is behind their kit.
 * A racing driver, a motocross rider, a fighter pilot, an astronaut, a diver,
 * a skier, a linebacker, a hockey goalie, a fencer, a luchador, a viking and
 * a knight. Twelve of them, one per player.
 *
 * The thirteenth is not kit at all: the host is a Greek god, white beard,
 * laurels and a thunderbolt, and is drawn by the same rules.
 *
 * They share the shoulders and are otherwise drawn one by one, in the manner
 * of a team badge: flat colour, a dark outline, a streak of light on anything
 * shiny. Each has a colour of its own (see `MASCOT_COLOURS`), which is also
 * the player's colour on their card.
 *
 * Motion is all CSS. `mood` picks the loop (a slow tilt of the head, or
 * bouncing for an audience), and changing `bump` plays one jump, which is how
 * a tap on a phone makes the mascot on the TV hop.
 */
const props = withDefaults(
  defineProps<{
    kind: MascotId
    mood?: 'idle' | 'cheer' | 'still'
    /** Change this number to play one jump. */
    bump?: number
    /** Offsets the loops so a row of mascots does not move in step. */
    seed?: number
    /** Greyed out, for someone whose phone has dropped off. */
    away?: boolean
  }>(),
  { mood: 'idle', bump: 0, seed: 0, away: false },
)

const INK = '#0a0e1f'
const VISOR = '#141a2b'
const WHITE = '#f5f7ff'
const STEEL = '#aeb9cc'
const BRASS = '#e0a93f'
const PINK = '#f72b6f'
const SKIN = '#e9b98c'
const MARBLE = '#f4f1e8'
const BOLT = '#ffd23f'

/** The god's laurels: where each leaf sits and how it leans, up one side. */
const LAURELS: [x: number, y: number, turn: number][] = [
  [30.5, 41, -74],
  [33.5, 30, -58],
  [40.5, 21, -38],
  [50.5, 15.5, -16],
]

/** A room made by an older build may still hold a mascot this one never drew. */
const who = computed<MascotId>(() =>
  props.kind === HOST_MASCOT || (MASCOTS as readonly string[]).includes(props.kind)
    ? props.kind
    : 'racer',
)

const colour = computed(() => mascotColour(who.value))

/** The same colour, darker: the far side of a helmet, the fold of a suit. */
const shade = computed(() => {
  const hex = colour.value.slice(1)
  const part = (at: number) =>
    Math.round(parseInt(hex.slice(at, at + 2), 16) * 0.68)
      .toString(16)
      .padStart(2, '0')
  return `#${part(0)}${part(2)}${part(4)}`
})

/** What each one wears below the neck: the suit, and the stripe down it. */
const SUITS: Partial<Record<MascotId, [suit: string, stripe: string]>> = {
  astronaut: ['#eef2fa', '#9db8ff'],
  diver: ['#1d2436', '#19d3da'],
  fencer: ['#eef2fa', PINK],
  viking: ['#6b4a2c', '#d08a45'],
  knight: [STEEL, BRASS],
  goalie: ['#3d82ff', WHITE],
  god: [SKIN, SKIN],
}

const suit = computed(() => SUITS[who.value]?.[0] ?? colour.value)
const stripe = computed(() => SUITS[who.value]?.[1] ?? WHITE)

/** The fencer's mask is a mesh, and a pattern needs an id of its own. */
const meshId = useId()

const style = computed(() => ({
  '--m-delay': `${-((props.seed * 0.37) % 3).toFixed(2)}s`,
}))
</script>

<template>
  <svg
    viewBox="0 0 120 120"
    class="nq-mascot"
    :class="[`nq-mascot-${mood}`, { 'nq-mascot-away': away }]"
    :style="style"
    aria-hidden="true"
  >
    <g :key="bump" :class="{ 'nq-m-jump': bump > 0 }">
      <g
        class="nq-m-bob"
        :stroke="INK"
        stroke-width="2.5"
        stroke-linejoin="round"
        stroke-linecap="round"
      >
        <!-- Shoulders, the same on everyone -->
        <path d="M6 124 C6 102 24 92 46 89 L74 89 C96 92 114 102 114 124 Z" :fill="suit" />
        <path d="M51 90 L69 90 L66 124 L54 124 Z" :fill="stripe" stroke="none" />
        <path d="M45 80 H75 V91 C66 96 54 96 45 91 Z" :fill="VISOR" />

        <!-- The god wears a toga over one shoulder, pinned with gold -->
        <template v-if="who === 'god'">
          <path d="M45 80 H75 V91 C66 96 54 96 45 91 Z" :fill="SKIN" />
          <path d="M6 124 C6 102 24 92 46 89 L57 89 C70 99 94 110 113 124 Z" :fill="MARBLE" />
          <path d="M57 89 C70 99 94 110 113 124" fill="none" stroke-width="7" />
          <path d="M57 89 C70 99 94 110 113 124" fill="none" :stroke="BRASS" stroke-width="3.5" />
          <path d="M22 104 C36 106 52 114 60 124 M36 97 C50 100 68 110 80 124" fill="none" opacity="0.3" />
          <circle cx="29" cy="99" r="5.5" :fill="BRASS" />
        </template>

        <g class="nq-m-head">
          <!-- Greek god: a cloud of white hair, laurels, eyes like lightning -->
          <template v-if="who === 'god'">
            <path
              d="M27 50 C19 30 34 9 60 9 C86 9 101 30 93 50 C99 60 96 70 88 73 L32 73 C24 70 21 60 27 50 Z"
              :fill="WHITE"
            />
            <path d="M35 40 H85 V62 C85 72 78 76 60 76 C42 76 35 72 35 62 Z" :fill="SKIN" />
            <path
              d="M33 46 C32 27 45 17 60 17 C75 17 88 27 87 46 C81 37 70 34 60 39 C50 34 39 37 33 46 Z"
              :fill="WHITE"
            />
            <path
              d="M30 54 C27 86 44 106 60 108 C76 106 93 86 90 54 L81 57 C79 67 70 69 66 64 L54 64 C50 69 41 67 39 57 Z"
              :fill="WHITE"
            />
            <path
              d="M49 85 C46 92 48 98 52 102 M71 85 C74 92 72 98 68 102 M60 87 V105 M38 70 C38 78 40 84 44 89 M82 70 C82 78 80 84 76 89"
              fill="none"
              stroke="#b4bed3"
            />
            <path d="M51 72 C56 76 64 76 69 72" fill="none" />
            <path d="M60 55 L58 62 H62" fill="none" stroke="#b07f55" />
            <ellipse cx="47.5" cy="56.5" rx="4.6" ry="2.6" fill="#c8f6ff" stroke-width="2" />
            <ellipse cx="72.5" cy="56.5" rx="4.6" ry="2.6" fill="#c8f6ff" stroke-width="2" />
            <path d="M40 48.5 L54 52.5 M80 48.5 L66 52.5" fill="none" stroke-width="6.5" />
            <path d="M40 48.5 L54 52.5 M80 48.5 L66 52.5" fill="none" :stroke="WHITE" stroke-width="3" />
            <g :fill="BRASS" stroke-width="2">
              <ellipse
                v-for="[x, y, turn] in LAURELS"
                :key="`l${x}`"
                :cx="x"
                :cy="y"
                rx="7"
                ry="3.4"
                :transform="`rotate(${turn} ${x} ${y})`"
              />
              <ellipse
                v-for="[x, y, turn] in LAURELS"
                :key="`r${x}`"
                :cx="120 - x"
                :cy="y"
                rx="7"
                ry="3.4"
                :transform="`rotate(${-turn} ${120 - x} ${y})`"
              />
            </g>
          </template>

          <!-- Racing driver: full-face helmet, one stripe over the top -->
          <template v-else-if="who === 'racer'">
            <path
              d="M27 52 C27 27 41 13 60 13 C79 13 93 27 93 52 L93 64 C93 78 80 87 60 87 C40 87 27 78 27 64 Z"
              :fill="colour"
            />
            <path d="M53 14 L67 14 L66 36 L54 36 Z" :fill="WHITE" stroke="none" />
            <path
              d="M31 46 C31 39 44 35 60 35 C76 35 89 39 89 46 L89 55 C89 60 77 64 60 64 C43 64 31 60 31 55 Z"
              :fill="VISOR"
            />
            <path d="M38 41 L50 38.5 L45 60 L35.5 57 Z" fill="#fff" opacity="0.3" stroke="none" />
            <path d="M50 74 H70 M53 80 H67" fill="none" opacity="0.55" />
          </template>

          <!-- Motocross rider: a peak, goggles, a long chin guard -->
          <template v-else-if="who === 'rider'">
            <path
              d="M27 52 C27 27 41 13 60 13 C79 13 93 27 93 52 L93 64 C93 78 80 87 60 87 C40 87 27 78 27 64 Z"
              :fill="colour"
            />
            <path d="M24 34 C38 19 82 19 96 34 L91 40 C80 30 40 30 29 40 Z" :fill="shade" />
            <path d="M26 44 H35 V57 H26 Z M85 44 H94 V57 H85 Z" :fill="WHITE" />
            <rect x="33" y="39" width="54" height="24" rx="10" :fill="VISOR" />
            <rect x="37.5" y="43.5" width="45" height="15" rx="7" fill="#3de0ff" stroke="none" />
            <path d="M44 44.5 L54 44.5 L48 57.5 L40 57.5 Z" fill="#fff" opacity="0.5" stroke="none" />
            <path d="M41 66 L79 66 L76 83 C70 88 50 88 44 83 Z" :fill="shade" />
            <path d="M52 73 H68 M54 79 H66" fill="none" opacity="0.6" />
          </template>

          <!-- Fighter pilot: dark visor, oxygen mask, a hose to the chest -->
          <template v-else-if="who === 'pilot'">
            <path d="M60 84 C60 100 46 98 40 114" fill="none" stroke-width="10" />
            <path d="M60 84 C60 100 46 98 40 114" fill="none" stroke="#3a4359" stroke-width="5.5" />
            <path
              d="M28 50 C28 27 42 14 60 14 C78 14 92 27 92 50 L92 60 C92 70 86 76 78 78 L42 78 C34 76 28 70 28 60 Z"
              :fill="colour"
            />
            <path d="M46 23 L60 28 L74 23 L60 33 Z" :fill="WHITE" stroke="none" />
            <path d="M31 43 C31 37 89 37 89 43 L89 53 C82 63 38 63 31 53 Z" :fill="VISOR" />
            <path d="M39 41.5 L51 40.5 L46 59 L36.5 55 Z" fill="#fff" opacity="0.3" stroke="none" />
            <path d="M45 59 L75 59 L71 81 C67 86 53 86 49 81 Z" fill="#3a4359" />
            <circle cx="60" cy="71" r="5" fill="#77829b" />
          </template>

          <!-- Astronaut: a white bubble with a gold visor -->
          <template v-else-if="who === 'astronaut'">
            <rect x="17" y="41" width="9" height="16" rx="3" :fill="colour" />
            <rect x="94" y="41" width="9" height="16" rx="3" :fill="colour" />
            <circle cx="60" cy="48" r="37" fill="#eef2fa" />
            <ellipse cx="60" cy="50" rx="27" ry="23" fill="#ffb629" />
            <path
              d="M35.5 60 C44 71 76 71 84.5 60 C80 68 70 73 60 73 C50 73 40 68 35.5 60 Z"
              fill="#c9760b"
              stroke="none"
            />
            <path d="M40 43 C44 35 52 31 61 31" fill="none" stroke="#fff" stroke-width="4" opacity="0.7" />
            <rect x="36" y="81" width="48" height="9" rx="4.5" fill="#c3ccdd" />
          </template>

          <!-- Diver: hood, mask, regulator, snorkel -->
          <template v-else-if="who === 'diver'">
            <path d="M51 78 C40 79 34 87 31 100" fill="none" stroke-width="9" />
            <path d="M51 78 C40 79 34 87 31 100" fill="none" stroke="#3a4359" stroke-width="4.5" />
            <path
              d="M30 50 C30 28 43 16 60 16 C77 16 90 28 90 50 L90 66 C90 80 78 88 60 88 C42 88 30 80 30 66 Z"
              fill="#1d2436"
            />
            <path d="M26 64 V24 C26 12 38 10 41 17" fill="none" stroke-width="9.5" />
            <path d="M26 64 V24 C26 12 38 10 41 17" fill="none" :stroke="colour" stroke-width="5" />
            <rect x="33" y="36" width="54" height="26" rx="11" :fill="colour" />
            <rect x="38" y="40.5" width="44" height="17" rx="7" fill="#0c3b4a" stroke="none" />
            <path d="M45 41.5 L55 41.5 L49 56.5 L41 56.5 Z" fill="#fff" opacity="0.4" stroke="none" />
            <path d="M54 60 L66 60 L64 68 L56 68 Z" :fill="colour" />
            <circle cx="60" cy="77" r="9" fill="#3a4359" />
            <circle cx="60" cy="77" r="3.5" fill="#8b96ad" stroke="none" />
          </template>

          <!-- Skier: helmet, mirrored goggles, a buff over the mouth -->
          <template v-else-if="who === 'skier'">
            <path
              d="M33 56 L87 56 L87 72 C87 83 75 89 60 89 C45 89 33 83 33 72 Z"
              fill="#2a3350"
            />
            <path d="M37 74 C45 81 75 81 83 74" fill="none" :stroke="colour" stroke-width="3" />
            <path d="M28 50 C28 27 42 14 60 14 C78 14 92 27 92 50 L92 56 L28 56 Z" :fill="colour" />
            <path d="M50 21 V28 M60 19 V27 M70 21 V28" fill="none" opacity="0.5" />
            <path d="M25 42 H34 V55 H25 Z M86 42 H95 V55 H86 Z" :fill="shade" />
            <rect x="30" y="37" width="60" height="26" rx="12" :fill="VISOR" />
            <rect x="34.5" y="41.5" width="51" height="17" rx="8" fill="#ffd23f" stroke="none" />
            <path d="M34.5 52 H85.5 V50.5 C85.5 55 82 58.5 77.5 58.5 H42.5 C38 58.5 34.5 55 34.5 50.5 Z" fill="#ff8a1f" stroke="none" />
            <path d="M42 42.5 L54 42.5 L48 57.5 L38 57.5 Z" fill="#fff" opacity="0.5" stroke="none" />
          </template>

          <!-- Linebacker: a football helmet with a tinted visor and a cage -->
          <template v-else-if="who === 'linebacker'">
            <path
              d="M26 50 C26 26 41 12 60 12 C79 12 94 26 94 50 L94 62 C94 70 90 76 84 79 L36 79 C30 76 26 70 26 62 Z"
              :fill="colour"
            />
            <path d="M55 13 L65 13 L65 41 L55 41 Z" :fill="VISOR" stroke="none" />
            <path
              d="M35 46 C35 40 85 40 85 46 L85 68 C85 80 73 87 60 87 C47 87 35 80 35 68 Z"
              :fill="VISOR"
            />
            <path d="M38.5 47 C38.5 44 81.5 44 81.5 47 L81.5 58 L38.5 58 Z" fill="#2c4a80" stroke="none" />
            <path d="M43 46 L53 45.5 L49 57.5 L40 57.5 Z" fill="#fff" opacity="0.35" stroke="none" />
            <path
              d="M35 63 C45 67 75 67 85 63 M37 73 C47 78 73 78 83 73 M50 61 V84 M70 61 V84"
              fill="none"
              stroke-width="6.5"
            />
            <path
              d="M35 63 C45 67 75 67 85 63 M37 73 C47 78 73 78 83 73 M50 61 V84 M70 61 V84"
              fill="none"
              :stroke="WHITE"
              stroke-width="3"
            />
          </template>

          <!-- Goalie: the white mask with holes in it -->
          <template v-else-if="who === 'goalie'">
            <path
              d="M27 48 C27 26 41 13 60 13 C79 13 93 26 93 48 L93 60 C93 72 86 80 78 84 L42 84 C34 80 27 72 27 60 Z"
              :fill="shade"
            />
            <path
              d="M37 30 C45 23 75 23 83 30 C90 44 88 66 80 78 C72 89 48 89 40 78 C32 66 30 44 37 30 Z"
              fill="#eef2fa"
            />
            <path
              d="M40 47 C44 41 53 42 55 48 C52 54 44 54 40 47 Z M80 47 C76 41 67 42 65 48 C68 54 76 54 80 47 Z"
              :fill="VISOR"
            />
            <path d="M60 26.5 L67 39 L60 35.5 L53 39 Z" :fill="PINK" stroke="none" />
            <path d="M37.5 60 L47 65 L41 73 Z M82.5 60 L73 65 L79 73 Z" :fill="PINK" stroke="none" />
            <g :fill="INK" stroke="none">
              <circle cx="57" cy="61" r="1.7" />
              <circle cx="63" cy="61" r="1.7" />
              <circle v-for="x in [50, 55, 60, 65, 70]" :key="`a${x}`" :cx="x" cy="69" r="1.7" />
              <circle v-for="x in [52.5, 57.5, 62.5, 67.5]" :key="`b${x}`" :cx="x" cy="75" r="1.7" />
              <circle v-for="x in [55, 60, 65]" :key="`c${x}`" :cx="x" cy="81" r="1.7" />
            </g>
          </template>

          <!-- Fencer: a mesh mask and a bib -->
          <template v-else-if="who === 'fencer'">
            <defs>
              <pattern
                :id="meshId"
                width="5"
                height="5"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <path d="M0 0 H5 M0 0 V5" fill="none" stroke="#9aa5bd" stroke-width="1.2" />
              </pattern>
            </defs>
            <path d="M38 74 L82 74 L88 98 L32 98 Z" fill="#eef2fa" />
            <ellipse cx="60" cy="47" rx="29" ry="35" fill="#dfe6f2" />
            <ellipse cx="60" cy="47" rx="23" ry="29" fill="#232b40" />
            <ellipse cx="60" cy="47" rx="23" ry="29" :fill="`url(#${meshId})`" stroke="none" />
            <path d="M51 13.5 L69 13.5 L67 19.5 L53 19.5 Z" :fill="PINK" />
          </template>

          <!-- Luchador: the mask is the face -->
          <template v-else-if="who === 'luchador'">
            <path
              d="M29 48 C29 26 42 14 60 14 C78 14 91 26 91 48 L91 62 C91 78 78 88 60 88 C42 88 29 78 29 62 Z"
              :fill="colour"
            />
            <path d="M63 17 L53 31 L60 31 L57 42 L68 27 L61 27 Z" fill="#ffd23f" />
            <path
              d="M35 51 C39 42 52 45 55 53 C51 61 40 61 35 51 Z M85 51 C81 42 68 45 65 53 C69 61 80 61 85 51 Z"
              :fill="WHITE"
              stroke="#ffd23f"
              stroke-width="3"
            />
            <circle cx="47" cy="53" r="3.3" :fill="INK" stroke="none" />
            <circle cx="73" cy="53" r="3.3" :fill="INK" stroke="none" />
            <path
              d="M46 69 C52 65 68 65 74 69 C71 80 49 80 46 69 Z"
              :fill="WHITE"
              stroke="#ffd23f"
              stroke-width="3"
            />
            <path d="M48 71.5 H72 M54 67.5 V76.5 M60 67 V77.5 M66 67.5 V76.5" fill="none" stroke-width="1.6" opacity="0.7" />
          </template>

          <!-- Viking: horns, a nose guard, and mostly beard -->
          <template v-else-if="who === 'viking'">
            <path d="M34 35 C18 35 8 22 12 6 C17 19 25 24 37 25 Z" fill="#f3ead6" />
            <path d="M86 35 C102 35 112 22 108 6 C103 19 95 24 83 25 Z" fill="#f3ead6" />
            <path d="M34 44 H86 V64 C86 72 80 76 60 76 C40 76 34 72 34 64 Z" fill="#f0c8a0" />
            <path
              d="M31 56 C30 83 46 101 60 103 C74 101 90 83 89 56 L80 58 C78 67 70 69 66 64 L54 64 C50 69 42 67 40 58 Z"
              fill="#e07b2c"
            />
            <path d="M52 86 L50 98 M68 86 L70 98 M60 88 V101" fill="none" stroke="#a9551a" />
            <path d="M51 72 C56 76 64 76 69 72" fill="none" />
            <path d="M42 53.5 L53 56 M78 53.5 L67 56" fill="none" stroke-width="3.5" />
            <path d="M29 46 C29 25 43 13 60 13 C77 13 91 25 91 46 Z" :fill="STEEL" />
            <path d="M57 14 H63 V44 H57 Z" fill="#8492aa" stroke="none" />
            <rect x="27" y="40" width="66" height="9" rx="3" :fill="colour" />
            <g fill="#5c3b17" stroke="none">
              <circle v-for="x in [36, 47, 73, 84]" :key="x" :cx="x" cy="44.5" r="1.7" />
            </g>
            <path d="M55 48 L65 48 L63 65 L57 65 Z" :fill="colour" />
          </template>

          <!-- Knight: a great helm with a slit and a plume -->
          <template v-else>
            <path d="M60 16 C54 2 70 -6 90 3 C79 5 73 10 71 18 Z" :fill="PINK" />
            <path
              d="M31 30 C31 20 44 13 60 13 C76 13 89 20 89 30 L89 76 C81 86 39 86 31 76 Z"
              :fill="STEEL"
            />
            <path d="M56.5 14 H63.5 V83 H56.5 Z" :fill="BRASS" stroke="none" />
            <rect x="31" y="38" width="58" height="13" :fill="BRASS" />
            <rect x="36" y="42" width="48" height="5" rx="2" :fill="VISOR" stroke="none" />
            <g :fill="INK" stroke="none">
              <circle cx="70" cy="60" r="1.7" />
              <circle cx="77" cy="60" r="1.7" />
              <circle cx="73.5" cy="66" r="1.7" />
              <circle cx="80.5" cy="66" r="1.7" />
              <circle cx="70" cy="72" r="1.7" />
              <circle cx="77" cy="72" r="1.7" />
            </g>
          </template>
        </g>

        <!-- The thunderbolt, in front of everything -->
        <path
          v-if="who === 'god'"
          d="M108 52 L92 79 L102 79 L95 104 L115 72 L105 72 Z"
          :fill="BOLT"
        />
      </g>
    </g>
  </svg>
</template>

<style>
.nq-mascot {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.nq-mascot-away {
  opacity: 0.35;
  filter: grayscale(1);
}

.nq-m-bob,
.nq-m-jump,
.nq-m-head {
  transform-box: view-box;
}

/* Idle: the head tilts a little one way, then the other. */
.nq-m-head {
  transform-origin: 60px 88px;
}

.nq-mascot-idle .nq-m-head {
  animation: nq-m-tilt 3.4s ease-in-out infinite;
  animation-delay: var(--m-delay, 0s);
}

/* Cheering: the whole figure bounces, head rocking. */
.nq-mascot-cheer .nq-m-bob {
  animation: nq-m-hop 0.56s cubic-bezier(0.3, 0, 0.4, 1) infinite;
  animation-delay: var(--m-delay, 0s);
}

.nq-mascot-cheer .nq-m-head {
  animation: nq-m-tilt 0.56s ease-in-out infinite alternate;
  animation-delay: var(--m-delay, 0s);
}

.nq-m-jump {
  transform-origin: 60px 120px;
  animation: nq-m-jump 0.6s cubic-bezier(0.3, 0, 0.3, 1);
}

@keyframes nq-m-tilt {
  0%,
  100% {
    transform: rotate(-3deg);
  }
  50% {
    transform: rotate(3deg);
  }
}

@keyframes nq-m-hop {
  0%,
  100% {
    transform: translateY(0);
  }
  45% {
    transform: translateY(-9px);
  }
}

@keyframes nq-m-jump {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  15% {
    transform: translateY(3px) scale(1.04, 0.95);
  }
  45% {
    transform: translateY(-20px) scale(0.97, 1.04);
  }
  80% {
    transform: translateY(2px) scale(1.02, 0.98);
  }
}

@media (prefers-reduced-motion: reduce) {
  .nq-m-bob,
  .nq-m-jump,
  .nq-m-head {
    animation: none !important;
  }
}
</style>
