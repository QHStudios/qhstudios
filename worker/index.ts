import { CODE_ALPHABET, CODE_LENGTH, isRoomCode, type CreateRoomResponse } from '../shared/quiz'
import { QuizRoom } from './quiz-room'

/**
 * The only server-side code on the site.
 *
 * The site itself is prerendered and served as static assets without ever
 * reaching this file: Cloudflare only runs the Worker for a URL that matches
 * no asset. That leaves it two jobs, the quiz API under /api/quiz and passing
 * everything else back to the asset server so unknown paths still get the
 * prerendered 404 page.
 *
 *   POST /api/quiz/rooms            create a room, returns { code, hostKey }
 *   GET  /api/quiz/rooms/:code/ws   WebSocket into that room (host or player)
 */

export { QuizRoom }

export interface Env {
  ASSETS: Fetcher
  QUIZ_ROOM: DurableObjectNamespace<QuizRoom>
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/quiz/rooms') {
      if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)
      return createRoom(env)
    }

    const socket = url.pathname.match(/^\/api\/quiz\/rooms\/([^/]+)\/ws$/)
    if (socket) {
      const code = socket[1]!.toUpperCase()
      if (!isRoomCode(code)) return json({ error: 'room_not_found' }, 404)
      // The same code always reaches the same room, wherever it is running.
      return env.QUIZ_ROOM.get(env.QUIZ_ROOM.idFromName(code)).fetch(request)
    }

    if (url.pathname.startsWith('/api/')) return json({ error: 'not_found' }, 404)

    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<Env>

async function createRoom(env: Env): Promise<Response> {
  const hostKey = crypto.randomUUID()

  // A random code can land on a room that is in use. Ask the room itself, and
  // draw again if it says no.
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = randomCode()
    const room = env.QUIZ_ROOM.get(env.QUIZ_ROOM.idFromName(code))
    if (await room.create(code, hostKey)) {
      return json({ code, hostKey } satisfies CreateRoomResponse, 201)
    }
  }

  return json({ error: 'no_free_code' }, 503)
}

function randomCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH))
  return [...bytes].map((byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join('')
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      // Lets `nuxt dev` on :3000 call `wrangler dev` on :8787. In production
      // the page and the API share an origin and this is never consulted.
      // Nothing here is tied to a cookie or a session, so it gives nothing away.
      'access-control-allow-origin': '*',
    },
  })
}
