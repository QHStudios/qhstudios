<script setup lang="ts">
/**
 * Confetti, on one canvas laid over the whole screen.
 *
 * It is fired, not placed: `burst(x, y)` shoots a fan of paper and streamers
 * up from a point (a mascot's hat, a cannon at the edge of the stage) and
 * gravity does the rest. The loop only runs while something is in the air, so
 * an idle lobby costs nothing.
 *
 * Paper is small rectangles and dots that tumble. Streamers are ribbons: each
 * remembers where it has been and is drawn as that trail, which is what makes
 * them curl on the way down.
 *
 * A burst can be given its own `colours`, and `glyphs`: a few emoji that fly
 * among the paper. That is how each mascot gets to throw something of its
 * own (see `mascotThrow`).
 *
 * An emoji is never drawn as text in the loop. Colour emoji are slow to
 * draw, and at a new size and angle every frame they cannot be cached by
 * the browser: a room of people tapping at once brought the TV down to a
 * frame a second. Each emoji is drawn once, onto a small canvas of its own,
 * and that picture is what flies. There is also a limit to how many may be
 * in the air at once; past it a burst is all paper.
 */
export interface BurstOptions {
  /** How many pieces. */
  count?: number
  /** Direction in degrees. -90 is straight up. */
  angle?: number
  /** How wide the fan is, in degrees. */
  spread?: number
  /** Launch speed, as a fraction of the screen height per second. */
  power?: number
  /** The paper's colours, in place of the quiz's own. */
  colours?: string[]
  /** Emoji to throw in among the paper. */
  glyphs?: string[]
}

/** The quiz's palette: pink, cyan, violet, white and a little champagne. */
const COLOURS = ['#f72b6f', '#f72b6f', '#3de0ff', '#7a5cff', '#f5f7ff', '#f1dcae']

interface Piece {
  kind: 'paper' | 'dot' | 'streamer' | 'spark' | 'glyph'
  glyph?: string
  x: number
  y: number
  vx: number
  vy: number
  size: number
  colour: string
  spin: number
  turn: number
  wobble: number
  life: number
  trail: { x: number; y: number }[]
}

/** How many emoji may be in the air at once, and how many one burst may add. */
const GLYPHS_MOST = 48
const GLYPHS_A_BURST = 7
/** The side of an emoji's picture, in pixels, and the size it is drawn in on it. */
const SPRITE = 128
const SPRITE_FONT = 96

const sprites = new Map<string, HTMLCanvasElement>()

/** The picture of an emoji: drawn the first time it is asked for, then kept. */
function sprite(glyph: string): HTMLCanvasElement {
  let picture = sprites.get(glyph)
  if (!picture) {
    picture = document.createElement('canvas')
    picture.width = picture.height = SPRITE
    const pen = picture.getContext('2d')
    if (pen) {
      pen.font = `${SPRITE_FONT}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`
      pen.textAlign = 'center'
      pen.textBaseline = 'middle'
      pen.fillText(glyph, SPRITE / 2, SPRITE / 2 + SPRITE_FONT * 0.06)
    }
    sprites.set(glyph, picture)
  }
  return picture
}

const canvas = ref<HTMLCanvasElement | null>(null)
let context: CanvasRenderingContext2D | null = null
let pieces: Piece[] = []
let frame = 0
let last = 0
let width = 0
let height = 0
let calm = false

function resize() {
  const el = canvas.value
  if (!el) return
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  width = window.innerWidth
  height = window.innerHeight
  el.width = width * ratio
  el.height = height * ratio
  context = el.getContext('2d')
  context?.setTransform(ratio, 0, 0, ratio, 0, 0)
}

function burst(x: number, y: number, options: BurstOptions = {}) {
  if (!context) return
  const { angle = -90, spread = 55, power = 1 } = options
  // A phone is a small sky, and someone who asked for less motion gets less.
  const count = Math.round((options.count ?? 46) * (calm ? 0.3 : 1))
  const speed = Math.max(height, 480) * power
  const colours = options.colours?.length ? options.colours : COLOURS
  const glyphs = options.glyphs ?? []
  // A few pieces are the mascot's own things, as long as the air is not
  // already full of them.
  const flying = pieces.reduce((n, p) => n + (p.kind === 'glyph' ? 1 : 0), 0)
  const things = glyphs.length
    ? Math.max(0, Math.min(GLYPHS_A_BURST, Math.round(count * 0.2), GLYPHS_MOST - flying))
    : 0
  const pick = <T,>(from: T[]): T => from[Math.floor(Math.random() * from.length)]!

  for (let i = 0; i < count; i++) {
    const direction = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180
    const velocity = speed * (0.55 + Math.random() * 0.75)
    const roll = Math.random()
    const kind = i < things ? 'glyph' : roll < 0.18 ? 'streamer' : roll < 0.4 ? 'dot' : 'paper'

    pieces.push({
      kind,
      glyph: kind === 'glyph' ? pick(glyphs) : undefined,
      x,
      y,
      vx: Math.cos(direction) * velocity,
      vy: Math.sin(direction) * velocity,
      size:
        kind === 'glyph'
          ? Math.max(height, 480) * (0.03 + Math.random() * 0.022)
          : kind === 'streamer'
            ? 3 + Math.random() * 2
            : 6 + Math.random() * 8,
      colour: pick(colours),
      spin: kind === 'glyph' ? (Math.random() - 0.5) * 0.8 : Math.random() * Math.PI * 2,
      turn: (Math.random() - 0.5) * (kind === 'glyph' ? 5 : 14),
      wobble: Math.random() * Math.PI * 2,
      life: 0,
      trail: [],
    })
  }

  // Never let a room of button-mashers bring the TV to its knees.
  if (pieces.length > 600) pieces = pieces.slice(-600)

  if (!frame) {
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
}

function tick(now: number) {
  const ctx = context
  if (!ctx) return
  const dt = Math.min((now - last) / 1000, 0.05)
  last = now

  ctx.clearRect(0, 0, width, height)

  const gravity = Math.max(height, 480) * 1.5

  pieces = pieces.filter((p) => {
    p.life += dt

    // A spark is not paper: it flies straight, slows, sinks a little, and is
    // drawn as the streak it left in the last few hundredths of a second.
    if (p.kind === 'spark') {
      p.vx -= p.vx * 2.4 * dt
      p.vy -= p.vy * 2.4 * dt
      p.vy += gravity * 0.06 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      const glow = Math.max(0, 1 - p.life / 1.3)
      if (glow <= 0) return false
      ctx.globalAlpha = glow
      ctx.strokeStyle = p.colour
      ctx.lineWidth = p.size
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(p.x, p.y)
      ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05)
      ctx.stroke()
      return true
    }
    // Paper has a lot of air resistance: it leaves fast and comes down slow.
    const drag = p.kind === 'streamer' ? 1.6 : 2.6
    p.vx -= p.vx * drag * dt
    p.vy -= p.vy * drag * dt
    p.vy += gravity * (p.kind === 'streamer' ? 0.42 : 0.3) * dt
    p.wobble += dt * 6
    p.x += (p.vx + Math.sin(p.wobble) * 46) * dt
    p.y += p.vy * dt
    p.spin += p.turn * dt

    const fade = p.life > 2.6 ? Math.max(0, 1 - (p.life - 2.6) / 0.9) : 1
    if (fade <= 0 || p.y > height + 40) return false

    ctx.globalAlpha = fade

    if (p.kind === 'streamer') {
      p.trail.push({ x: p.x, y: p.y })
      if (p.trail.length > 16) p.trail.shift()
      ctx.strokeStyle = p.colour
      ctx.lineWidth = p.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      p.trail.forEach((point, i) => {
        // The older the point, the more it has curled away from the path.
        const curl = Math.sin(p.wobble + i * 0.7) * (p.trail.length - i) * 0.9
        if (i === 0) ctx.moveTo(point.x + curl, point.y)
        else ctx.lineTo(point.x + curl, point.y)
      })
      ctx.stroke()
    } else {
      ctx.fillStyle = p.colour
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.spin)
      if (p.kind === 'glyph') {
        const side = (p.size * SPRITE) / SPRITE_FONT
        ctx.drawImage(sprite(p.glyph ?? ''), -side / 2, -side / 2, side, side)
      } else if (p.kind === 'dot') {
        ctx.beginPath()
        ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2)
        ctx.fill()
      } else {
        // Scaling one axis by a cosine is a flat sheet tumbling in 3D.
        ctx.scale(1, Math.cos(p.wobble * 1.3))
        ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64)
      }
      ctx.restore()
    }

    return true
  })

  ctx.globalAlpha = 1
  frame = pieces.length > 0 ? requestAnimationFrame(tick) : 0
}

/**
 * A firework: one shell bursting at a point, every spark the same colour,
 * flying out in a ring and fading as it falls. `size` is the radius as a
 * fraction of the screen's shorter side.
 */
function firework(x: number, y: number, size = 0.22, colour?: string) {
  if (!context) return
  const shade = colour ?? COLOURS[Math.floor(Math.random() * COLOURS.length)]!
  const count = calm ? 24 : 70
  const reach = Math.min(width, height) * size * 2.4

  for (let i = 0; i < count; i++) {
    const direction = (i / count) * Math.PI * 2 + Math.random() * 0.2
    const velocity = reach * (0.45 + Math.random() * 0.75)
    pieces.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(direction) * velocity,
      vy: Math.sin(direction) * velocity,
      size: 2 + Math.random() * 1.5,
      colour: shade,
      spin: 0,
      turn: 0,
      wobble: 0,
      life: 0,
      trail: [],
    })
  }

  if (pieces.length > 900) pieces = pieces.slice(-900)
  if (!frame) {
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
}

/** Fire from the top of an element, wherever it happens to be on screen. */
function burstFrom(element: Element | null | undefined, options?: BurstOptions) {
  if (!element) return
  const box = element.getBoundingClientRect()
  burst(box.left + box.width / 2, box.top + box.height * 0.18, options)
}

onMounted(() => {
  calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  resize()
  window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  cancelAnimationFrame(frame)
  frame = 0
})

defineExpose({ burst, burstFrom, firework })
</script>

<template>
  <canvas ref="canvas" class="nq-confetti" aria-hidden="true" />
</template>

<style>
.nq-confetti {
  position: fixed;
  inset: 0;
  z-index: 90;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
