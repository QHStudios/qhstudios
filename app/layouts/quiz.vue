<script setup lang="ts">
/**
 * The quiz's stage. It replaces the site's header and footer with a midnight
 * studio, and everything inside it is drawn in the quiz's own design language
 * (see `app/assets/css/quiz.css`), not the site's.
 *
 * Across the top is one quiet line, like the corner graphics of a broadcast:
 * the show's name on the left, a LIVE light and a clock counting down to
 * midnight on the right. Nothing in it moves except the seconds.
 *
 * The quiz speaks Danish, so the document says so while it is on screen.
 */
useHead({ htmlAttrs: { lang: 'da' } })

const year = quizYear()

/** Time left of the old year, as HH:MM:SS. Only known in a browser. */
const clock = ref('')
/** It is the first of January: there is nothing left to count. */
const arrived = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

function tick() {
  const now = new Date()
  if (now.getMonth() === 0 && now.getDate() === 1) {
    arrived.value = true
    clock.value = ''
    return
  }
  arrived.value = false
  const left = Math.max(
    0,
    Math.floor((new Date(now.getFullYear() + 1, 0, 1).getTime() - now.getTime()) / 1000),
  )
  const hours = Math.floor(left / 3600)
  const two = (n: number) => String(n).padStart(2, '0')
  // Further off than a clock face can show: count days instead.
  clock.value =
    hours >= 100
      ? `${Math.floor(hours / 24)} dage`
      : `${two(hours)}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`
}

onMounted(() => {
  tick()
  timer = setInterval(tick, 1000)
})

onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="nq">
    <header class="nq-bar">
      <p class="nq-bar-logo">
        Nytårsquiz <span>{{ year }}</span>
      </p>

      <p class="nq-bar-live"><i aria-hidden="true" />Live</p>

      <p v-if="arrived" class="nq-bar-clock"><b>Godt nytår!</b></p>
      <p v-else-if="clock" class="nq-bar-clock" role="timer">
        <span>Nytår om</span>
        <b>{{ clock }}</b>
      </p>
    </header>

    <main id="main" class="flex flex-1 flex-col">
      <slot />
    </main>
  </div>
</template>

<style>
/* The line across the top. No fill and no motion: it sits on whatever is
   behind it, the intro included. */
.nq-bar {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 1.6em;
  width: 100%;
  height: var(--nq-bar);
  padding-inline: 1.4em;
  color: var(--nq-white);
  font-family: var(--font-nq-display);
  font-style: italic;
  font-weight: 800;
  font-size: calc(var(--nq-bar) * 0.42);
  line-height: 1;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
  border-bottom: 1px solid rgb(255 255 255 / 0.1);
}

.nq-bar > * {
  display: flex;
  flex: none;
  align-items: center;
}

.nq-bar-logo {
  gap: 0.35em;
  margin-right: auto;
  font-weight: 900;
}

.nq-bar-logo span {
  color: var(--nq-champagne);
}

.nq-bar-live {
  gap: 0.45em;
  color: rgb(245 247 255 / 0.7);
  font-weight: 700;
  font-size: 0.82em;
  letter-spacing: 0.12em;
}

/* The light breathes; it does not blink. */
.nq-bar-live i {
  width: 0.55em;
  height: 0.55em;
  border-radius: 50%;
  background-color: var(--nq-pink);
  animation: nq-breathe 2.4s ease-in-out infinite;
}

@keyframes nq-breathe {
  50% {
    opacity: 0.45;
  }
}

.nq-bar-clock {
  gap: 0.6em;
}

.nq-bar-clock span {
  color: rgb(245 247 255 / 0.7);
  font-weight: 700;
  font-size: 0.82em;
  letter-spacing: 0.12em;
}

.nq-bar-clock b {
  color: var(--nq-champagne);
  font-weight: 800;
  font-size: 1.1em;
  font-variant-numeric: tabular-nums;
}

/* A phone has room for the name, the light and the clock, and that is all. */
@media (max-width: 34rem) {
  .nq-bar {
    gap: 1em;
    padding-inline: 1.25rem;
  }

  .nq-bar-clock span {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nq-bar-live i {
    animation: none;
  }
}
</style>
