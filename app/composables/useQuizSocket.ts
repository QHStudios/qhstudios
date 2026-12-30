import {
  CLOSE_FATAL,
  PING,
  PONG,
  type ClientMessage,
  type QuizErrorCode,
  type RoomState,
  type ServerMessage,
} from '#shared/quiz'

/**
 * The live connection to a quiz room, for the host screen and the phones.
 *
 * The server sends the whole room on every change, so the page never patches
 * anything: `state` is simply the last thing it was told.
 *
 * Phones are the hard case. A locked screen or a walk to the kitchen drops the
 * socket without telling anyone, so the connection is treated as something
 * that will break: it pings, it notices silence, it redials with a backoff,
 * and it checks itself the moment the tab is looked at again. The one thing it
 * will not do is redial after the server has said something final: an `error`
 * message, or a close code of 4000 or more. The reason is left in `error`.
 */

export type QuizConnection = 'idle' | 'connecting' | 'open' | 'reconnecting' | 'closed'

const PING_EVERY_MS = 15_000
const SILENT_AFTER_MS = 40_000
const PROBE_WAIT_MS = 4_000

export function useQuizSocket() {
  const state = shallowRef<RoomState | null>(null)
  const connection = ref<QuizConnection>('idle')
  const error = ref<QuizErrorCode | null>(null)
  /** Set once a player has been let in. Stays null for the host. */
  const playerId = ref<string | null>(null)

  /** Called for confetti: something that happens, as opposed to state. */
  const confettiListeners = new Set<(playerId: string) => void>()

  let socket: WebSocket | null = null
  let target = ''
  let attempt = 0
  let everOpened = false
  let lastHeard = 0
  let retryTimer: ReturnType<typeof setTimeout> | undefined
  let probeTimer: ReturnType<typeof setTimeout> | undefined
  let pingTimer: ReturnType<typeof setInterval> | undefined

  function connect(code: string, query: Record<string, string>) {
    disconnect()
    error.value = null
    target = `${quizApiOrigin().replace(/^http/, 'ws')}/api/quiz/rooms/${encodeURIComponent(code)}/ws?${new URLSearchParams(query)}`
    dial()
  }

  function dial() {
    clearTimers()
    connection.value = everOpened ? 'reconnecting' : 'connecting'

    const ws = new WebSocket(target)
    socket = ws

    // Every handler first checks that it still belongs to the current socket.
    // An abandoned one can keep firing events long after it was replaced.
    ws.onopen = () => {
      if (socket !== ws) return
      attempt = 0
      everOpened = true
      lastHeard = Date.now()
      connection.value = 'open'
      pingTimer = setInterval(heartbeat, PING_EVERY_MS)
      // Say something straight away. It confirms the line works in both
      // directions before anyone is relying on it.
      ws.send(PING)
    }

    ws.onmessage = (event) => {
      if (socket !== ws) return
      lastHeard = Date.now()
      if (event.data === PONG || typeof event.data !== 'string') return

      let message: ServerMessage
      try {
        message = JSON.parse(event.data)
      } catch {
        return
      }

      if (message.type === 'state') state.value = message.state
      else if (message.type === 'confetti') {
        for (const listener of confettiListeners) listener(message.playerId)
      } else if (message.type === 'welcome' && message.role === 'player') {
        playerId.value = message.playerId
      } else if (message.type === 'error') {
        // An error is the last thing the server says on a socket. Act on the
        // message and hang up from this end; do not wait for the close that
        // follows it, which is not guaranteed to arrive.
        hangUp()
        error.value = message.code
        reset('closed')
      }
    }

    ws.onclose = (event) => {
      if (socket !== ws) return
      hangUp()

      if (event.code >= CLOSE_FATAL) {
        error.value ??= (event.reason as QuizErrorCode) || 'bad_request'
        reset('closed')
        return
      }

      scheduleRetry()
    }
  }

  function scheduleRetry() {
    connection.value = everOpened ? 'reconnecting' : 'connecting'
    const delay = Math.min(500 * 2 ** attempt, 5_000) + Math.random() * 250
    attempt++
    retryTimer = setTimeout(dial, delay)
  }

  /**
   * Let go of the current socket, if there is one. Its handlers stop counting
   * the moment `socket` no longer points at it, so this never waits for the
   * other end.
   */
  function hangUp() {
    const ws = socket
    socket = null
    clearTimers()
    try {
      ws?.close(1000)
    } catch {
      // Already gone.
    }
  }

  /** Drop the current socket without waiting for it to admit it is dead. */
  function redialNow() {
    hangUp()
    attempt = 0
    dial()
  }

  function heartbeat() {
    if (!socket || socket.readyState !== WebSocket.OPEN) return
    if (Date.now() - lastHeard > SILENT_AFTER_MS) return redialNow()
    socket.send(PING)
  }

  /**
   * The tab is being looked at again, or the network came back. A socket that
   * was open before the phone slept often still claims to be, so ask it, and
   * if nothing at all comes back, replace it.
   */
  function probe() {
    if (!target || document.visibilityState !== 'visible') return

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      if (!socket) redialNow()
      return
    }

    const askedAt = Date.now()
    socket.send(PING)
    clearTimeout(probeTimer)
    probeTimer = setTimeout(() => {
      if (lastHeard < askedAt) redialNow()
    }, PROBE_WAIT_MS)
  }

  function send(message: ClientMessage) {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
  }

  /** Hang up on purpose. Leaves `error` alone so a page can still show it. */
  function disconnect() {
    hangUp()
    reset('idle')
  }

  function reset(to: QuizConnection) {
    // No target means nothing will redial, which is the point of both callers.
    target = ''
    attempt = 0
    everOpened = false
    state.value = null
    playerId.value = null
    connection.value = to
  }

  function clearTimers() {
    clearTimeout(retryTimer)
    clearTimeout(probeTimer)
    clearInterval(pingTimer)
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', probe)
    window.addEventListener('online', probe)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', probe)
    window.removeEventListener('online', probe)
    disconnect()
  })

  /** Run `listener` whenever someone else in the room fires confetti. */
  function onConfetti(listener: (playerId: string) => void) {
    confettiListeners.add(listener)
  }

  return { state, connection, error, playerId, connect, send, disconnect, onConfetti }
}
