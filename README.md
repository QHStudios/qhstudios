# qhstudios.dk

Site for QH Studios: Magnus Quist and Rasmus Helleberg Eriksen.

Nuxt 4 (Vue 3 + Vite + TypeScript), Tailwind CSS v4, `@nuxt/content` for
markdown, statically generated and deployed to Cloudflare.

> The projects, the paper and the education entries are real, and so is the
> studio copy on `/about` and `/contact`. Still outstanding: Rasmus's earlier
> employment history, the start date of his current role, and the social URLs
> in `app/app.config.ts`.

---

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

| Script                 | What it does                                        |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`            | Dev server with HMR                                     |
| `npm run dev:worker`     | The quiz Worker on :8787, to run beside `npm run dev`   |
| `npm run generate`       | Static build to `.output/public`                        |
| `npm run preview`        | Serve the built output locally (no Worker, so no quiz)  |
| `npm run preview:worker` | Built site and Worker together on :8787, as deployed    |
| `npm run typecheck`      | `vue-tsc` over the app, then `tsc` over `worker/`       |
| `npm run deploy`         | Build, then `wrangler deploy` from your machine         |
| `npm run deploy:check`   | Validate the Cloudflare config without deploying        |

## Deploying to Cloudflare

The site is fully prerendered and deploys as **static assets plus one small
Worker**. Cloudflare serves the pages straight from the assets without running
any code. The Worker in [`worker/`](worker/) only runs for a URL that matches
no asset: the quiz API under `/api/quiz`, and unknown paths, which it passes
back to the asset server for the 404 page.

[`wrangler.jsonc`](wrangler.jsonc) declares all of it: the assets, the Worker's
entry point, and the Durable Object that holds a quiz room. Wrangler bundles
`worker/index.ts` itself at deploy time, so the build and deploy commands are
unchanged. The Durable Object is SQLite-backed, which is the kind the free plan
allows; its migration is applied by the first deploy that includes it.

| Setting        | Value                                  |
| -------------- | -------------------------------------- |
| Build command  | `npm run generate`                     |
| Deploy command | `npx wrangler deploy`                  |
| Node version   | `20` or newer (`NODE_VERSION` env var) |

Leave the output directory blank; `wrangler.jsonc` points at `.output/public`.

> **`name` in `wrangler.jsonc` must match the Cloudflare project connected to
> this repo.** It is currently `qhstudios`. If the project is named anything
> else, the deploy silently creates a second Worker and the domain keeps serving
> the old one.

### Do not remove `nitro.preset: 'static'`

Nitro auto-detects its host from the environment. Cloudflare's builder sets
`WORKERS_CI`, which flips the preset to `cloudflare-module`. That preset
rewrites `wrangler.jsonc` into `.output/server/wrangler.json` and adds
`"main": "index.mjs"`, replacing ours. A prerendered site never produces that
file, so the deploy fails with:

```
Using redirected Wrangler configuration.
[ERROR] The entry-point file at "index.mjs" was not found.
```

Pinning the preset in [`nuxt.config.ts`](nuxt.config.ts) stops the inference.
Reproduce a Cloudflare build locally with:

```bash
WORKERS_CI=1 npm run generate
# Should print "Nitro preset: static" and create no .output/server/
```

`npm run generate` also runs a `pregenerate` step that clears any stale
`.wrangler/deploy/config.json`, which a cached CI workspace can otherwise carry
between builds.

---

## Routes

| Route                  | Source                                       |
| ---------------------- | -------------------------------------------- |
| `/`                    | `app/pages/index.vue`                        |
| `/work`                | project cards plus a publications section    |
| `/work/:slug`          | `content/projects/*.md`                      |
| `/papers/:slug`        | `content/papers/*.md` (no index page)        |
| `/:person`             | `content/people/*.md`, bio plus CV           |
| `/about`, `/contact`   | `content/pages/*.md`                         |
| `/quiz`                | the phone side of the quiz: join a room      |
| `/quiz/host`           | the TV side: create a room, show the lobby   |

Founder pages sit at the site root (`/magnus`). Static routes like `/about` and
`/work` win over the `[person].vue` dynamic segment, so there is no conflict.

Papers have no index of their own. They are listed on `/work` and keep
individual pages so citation URLs and Google Scholar `citation_*` meta tags stay
stable.

## Project layout

```
app/
  assets/css/main.css      Design tokens, base, components, prose, motion, print
  assets/css/quiz.css      The quiz's own design language (`nq-` classes)
  components/              Shared UI (auto-imported)
    OgImage/               Social card template, rendered to PNG at build
    quiz/                  The quiz's mascots, confetti, intro scene, QR code,
                           and each game's TV and phone screens
  composables/             useFormat (dates), useProject and usePaper (labels
                           and rules), useTheme (the light/dark override)
  layouts/default.vue
  layouts/quiz.vue         The quiz's stage: no site header or footer
  pages/                   File-based routing
  app.config.ts            Studio name, nav, email, tracks, story. Edit this first
content/                   All site copy, as markdown. See CONTENT.md
content.config.ts          Typed schemas for every collection
nuxt.config.ts             Modules, site metadata, prerender config
public/quiz/audio/         The quiz's music
scripts/quiz-songs.mjs     Finds the Apple clip for each song in the song list
shared/quiz.ts             The quiz protocol, imported by the app and the Worker
shared/match.ts            Whether a typed artist or title is the right one
worker/                    The Cloudflare Worker: quiz API and room logic
worker/songs/              The song list (CSV) and what the script makes of it
worker/hits/               The hits game's twelve questions
worker/recap/              The year in review's fifty questions
wrangler.jsonc             Cloudflare config: assets, Worker, Durable Object
```

---

## The quiz

A party quiz at `/quiz`: one screen on the TV, everyone else on their phones.
It is not linked from the site, is marked `noindex` and is left out of the
sitemap. Everything it says on screen is in Danish.

1. Open `/quiz/host` on the screen everyone can see and create a room. It
   shows a four-letter code and a QR code.
2. Guests scan the QR code, or go to `/quiz` and type the code, and pick a
   name. Up to ten can play. Each is dealt a mascot nobody else in the room
   has (a racing driver, an astronaut, a viking and so on, all with their
   face behind their gear), its colour, and a contestant number. Tapping your
   own card throws confetti on your phone and on the TV, in your colour and
   with a few things only your mascot would carry. Under the card is the
   whole cast: tap another to be that one instead. One that somebody has is
   greyed out with their name on it, and the room refuses it whatever a phone
   sends. Swapping is open in the lobby and at the game selector, not during
   the intro or a game.
3. Whoever is running the night joins on their phone like everyone else. On
   the host screen, hovering their card shows a crown; clicking it makes
   them the host. Their phone gets the controls, so nobody has to walk to the
   PC, and they stop being a player. The host is not on the scoreboard and
   does not take one of the ten seats. The host does not look like a
   contestant either: every host is a Greek god (`HOST_MASCOT`), which
   nobody can pick. The character they had goes back to the others, and a
   host who returns to playing gets it back if it is still free.
4. The host starts the show, from the screen or from that phone. The TV plays
   the intro (the announcer's words landing one by one, a roll call that gives
   every contestant the whole screen, the studio doors and a drum roll, then
   the host dropped onto the stage at a lectern) and then lands on the game
   selector.
5. The host picks a game there on the phone, and types how many songs to
   play. (With no host on a phone, the TV has start buttons of its own.) There
   are four; **Gæt sangen**, **Årets hits** and **Året der gik** are
   described below. The first is **Hvilket år?**: the TV plays a 30-second clip, everyone
   types the year the song is from. Points are for being right and for being
   quick: up to 1000 for the exact year, a tenth less for each year off, and
   that figure shrinks to half as the clock runs down (the rule is at the top
   of the year game's section in `shared/quiz.ts`). Every fourth song is
   instead "before or after the previous one?", worth up to 500. The host
   types how many songs the game is. It is also a drinking game: hitting the
   year exactly lets a player hand out 3 sips and taking the lead lets them
   hand out 2. Ten years or more off costs 2 sips, the wrong
   side of a "before or after" costs 1, the slowest answer of a round costs 1,
   and last place after every fifth song costs 3. After every 3 to 6 songs,
   at random, the TV calls a toast for everyone ("Fælles skål!"). The rules
   and the numbers are in `shared/quiz.ts`. The answer is shown
   when everyone has answered, when the TV's clock runs out, or when the host
   says so. Points carry over from game to game until the host resets them.

#### Gæt sangen

A clip plays and everyone names the artist and the song. Before starting it
the host chooses, on the phone, how it is answered:

- **Fritekst**: two fields, artist and title. Each is worth up to 500, so
  one of them alone is worth half. The room decides whether what was typed is
  the answer, and it is forgiving on purpose
  ([`shared/match.ts`](shared/match.ts)): case, accents, punctuation, Danish
  letters typed as plain ones, a leading "the", "(Remastered)" and the like,
  one artist of several, the two fields swapped, and a few wrong letters (how
  many depends on the length of the answer) all pass. When it still turns
  down an answer that was right, the host has the last word: under the
  buttons on the host's phone is a list of the answers that were turned
  down, each with a **Godkend** button, and the points and drinks follow.
  A minute a song.
- **Fire valg**: four songs to tap, the right one and three by other artists
  from about the same years. Worth up to 1000. Half a minute a song.

After the first song, about three songs in five come with a twist: played
**backwards** (worth double), in **slow motion**, or **sped up** (speed and
pitch together, like a record). When the answer is shown the clip starts
again the right way round. Speed counts as in the year game. Drinks: both
right (or the right pick) hands out 2 sips, an answer with nothing right in it costs
1; the lead, the slowest answer, last place and the toasts are as above.

#### Årets hits

Twelve rounds, January to December of the year that is ending. Each shows
four songs: which of them was number one for the most weeks that month?
The TV shows the four as cards side by side, each with its cover, and plays
seven seconds of each in turn; the card whose song is playing steps forward
and the others dim. The clock is 40 seconds (the four clips and a little
more). The winner's clip plays under the answer, beside how each of the four
did. Worth up to 1000, and it is answered, marked and drunk to like Gæt
sangen with four choices. It runs on the same two screens (`QuizSongTv`,
`QuizSongPhone`); the turn-taking is `playReel` in `useQuizRound`.

The questions are in [`worker/hits/hits.json`](worker/hits/hits.json), made
from Hitlisten's weekly Track Top-40 (hitlisten.nu, the official Danish
chart), weeks 1 to 51 of 2026. How it was made, so it can be made again for
another year:

- A chart week runs Friday to Thursday; week 1 of 2026 began on 2 January. A
  week belongs to the month most of its seven days fall in.
- The first song of each month in the file is the answer: it has more weeks
  at number one in that month than any of the other three. `ones` is those
  weeks and `best` the song's highest place that month.
- The other three are songs from that month's chart, picked by hand to be
  tempting: one that was number one for a week or two if there is one that
  is not another month's answer, and songs that sat just under the top.
- No song is in two months, so the game plays 47 different songs. The one
  exception is the answer to both August and September. That rules out the
  number one of the month before or after, which is the obvious wrong
  choice, on purpose: with those in, the same few songs came round again
  and again.
- Three months needed a choice. In July two songs had two weeks each, and
  only one of them is among the four. In November "Last Christmas" already
  had as many weeks at number one as the month's real hit, so it is left out
  of November and kept for December. In October four songs had a week each;
  the answer is the one that stayed highest over the month, and none of the
  other three is among the four.
- Every song has a clip and a cover (`id`, `url` and `art`, from Apple's
  search and lookup; `art` is the cover's address at 600 pixels). Both are
  fetched from Apple by the TV and the phones, like the other games' clips.

#### Året der gik

No music: questions about the year that is ending, four answers each. The
host types how many (there are 50, and a room is not asked the same one
twice in a night until it has had them all). Thirty seconds a question, up
to 1000 for the right answer, and drinks as in Årets hits. The answer comes
with a line more about it. The lobby's music plays under the whole game.
Screens: `QuizRecapTv` and `QuizRecapPhone`.

The questions are in [`worker/recap/recap.json`](worker/recap/recap.json):
`topic`, `question`, four `options` of which the first is the right one
(the room shuffles them), a `note` shown with the answer, and `source`, the
page the fact was read on. `source` is for whoever edits the file and is
never sent to a browser. A question is skipped if it does not have four
different answers. The 2026 set was researched in December 2026 from the
pages named in `source` (encyclopedias, press releases, news reports);
anything that could not be confirmed on a page was left out.

### How it looks

The quiz does not use the site's design system. It has its own, in
[`app/assets/css/quiz.css`](app/assets/css/quiz.css), and the top of that file
states the rules: a game show cut like a sports broadcast, on New Year's Eve.
A midnight-blue ground; pink, cyan and violet, white slabs for what must be
read at a glance, a little champagne for New Year's, plus one colour per
player; leaning slabs and cut corners. No yellow slabs: they read as roadworks. Barlow Condensed, heavy and italic, is for the
few words that shout (titles, numbers, buttons). Anything that has to be read
(a name, a question, an instruction) is Barlow, upright, big and white on
dark, and is never skewed. Every class is prefixed `nq-` and only works inside
the quiz layout.

- **The line across the top** is in the layout
  ([`app/layouts/quiz.vue`](app/layouts/quiz.vue)): the name, a LIVE light and
  a countdown to midnight, and nothing that moves but the seconds. On the
  first of January it says "Godt nytår!" instead.
- **Mascots** are drawn in code by
  [`QuizMascot.vue`](app/components/quiz/QuizMascot.vue): shared shoulders, and
  twelve heads drawn one by one, plus the host's god. The list is `MASCOTS`
  in `shared/quiz.ts`, the room deals them and settles who has which
  (`dealMascot`, `pickMascot`), and each one's colour, Danish name and
  confetti are in [`app/utils/quizMascots.ts`](app/utils/quizMascots.ts).
- **Confetti and fireworks** are one canvas over the whole screen
  ([`QuizConfetti.vue`](app/components/quiz/QuizConfetti.vue)): `burst` fires
  confetti from a point, `burstFrom` from an element, and `firework` bursts a
  rocket. The TV sends one up every few seconds. A burst can carry its own
  colours and a few emoji; `mascotThrow` in `quizMascots.ts` says what each
  mascot throws.
- **The intro** is [`QuizIntro.vue`](app/components/quiz/QuizIntro.vue), a
  list of beats on a timer. It only announces each act, each hard landing
  and each contestant's card; the host page answers with the sound and the
  confetti.
  Everything that lands, lands on a beat at 120 BPM, and the soundtrack
  (`public/quiz/audio/intro.mp3`) is cut to it. Every contestant has the
  screen for two seconds, one bar (`QUIZ_INTRO_CARD_SECONDS`), so the roll
  call is as long as the room is big. The soundtrack has four bars for it,
  and the table below is the scene with four contestants, 28.5 seconds. Each
  contestant more or fewer moves everything after the roll call two seconds
  later or sooner: ten make it 40.5 seconds. The music is made to fit
  (`quizIntroParts`, `playIntro`): a small room leaves the end of those four
  bars out, a big one goes round them again, which is not heard because they
  are the same two-bar groove twice:

  | Time | Bar.beat | What lands |
  | --- | --- | --- |
  | 0:00.5, 0:01.5 | 1.2, 1.4 | "Mine damer", "og herrer" |
  | 0:02.5 | 2.2 | "Velkommen til" |
  | 0:03.5, 0:03.75, 0:04.0 | 2.4, 2.4&, 3.1 | "Nytårs", "quiz", the year |
  | 0:06.0 | 4.1 | "Aftenens deltagere" |
  | 0:08.0 to 0:16.0 | bars 5 to 8 | The roll call, a bar for each contestant (here four) |
  | 0:16.0 | 9.1 | The doors slam shut, the drum roll starts |
  | 0:16.5 to 0:18.0 | 9.2 to 10.1 | "Og aftenens vært er", a word a beat |
  | 0:20.0, 0:20.5 | 11.1, 11.2 | The doors open; the host lands |
  | 0:22.0, 0:23.5, 0:25.0 | 12.1, 12.4, 13.3 | The three hype lines |
  | 0:26.5, 0:27.0 | 14.2, 14.3 | "Lad os", "komme i gang!" |
  | 0:28.5 | | Cut to the game selector |
- **Between screens** the content slides out and in (the `nq-page`
  transition) and three slabs of colour cross the screen
  ([`QuizWipe.vue`](app/components/quiz/QuizWipe.vue)).
- **The TV scales as one piece.** Everything on the host page is sized in
  `em`, and one `em` is a fixed fraction of the screen, so the layout that
  fits a 1080p TV fits a laptop and a 4K TV the same way.

### Songs

The games play 30-second previews straight from Apple (the iTunes Search
API), so there are no audio files in the repository.

- [`worker/songs/songs.csv`](worker/songs/songs.csv) is the song list:
  `"Title","Artist","Year"`, one song a line. The year there is the answer in
  the game.
- `npm run quiz:songs` looks every new song up at Apple and writes
  `worker/songs/songs.json`, which is what the room deals from. It takes about
  three seconds a song, prints any it could not find, and notes where Apple's
  release year differs from yours (Apple's is often a remaster's, so yours
  wins). Run it after editing the CSV, then restart or redeploy the Worker.
- The list lives in `worker/` and not in `public/` on purpose: it holds the
  answers, and the phones are only ever sent a song's name once its round is
  over.
- If Apple's address for a clip stops working, the TV asks Apple for a fresh
  one by track id. Failing that, it plays
  `public/quiz/audio/songs/<track id>.mp3` if you have put a file there.

### Sound

Only the TV makes a sound ([`useQuizAudio`](app/composables/useQuizAudio.ts)).
The music is `public/quiz/audio/gameshow_background.mp3`, looped: quiet under
the lobby, the game selector and Året der gik, and off while a game plays
songs. The intro has a soundtrack of its own, `public/quiz/audio/intro.mp3`
(30 seconds, 120 BPM, made to the cue sheet above); a replacement has to
keep its hits on the same beats, and its bars 5 to 8 have to bear being
repeated or cut short at a bar line, since that is how it is fitted to the
room. If the file is missing, the intro makes its own drum roll and fanfare
and turns the lobby music up for the reveal.
The effects (pop, drum roll, fanfare, the kick of something landing) are
synthesised with Web Audio, so there are no files for them. The kick is a
sine that falls to about 40 Hz through an overdrive, which is what makes it
carry on small speakers; while it sounds, the intro's soundtrack steps back
a little to make room for it (`slam`). The one
exception is `public/quiz/audio/scratch.mp3`, the record scratch that cuts
each new song in: the song fades in under the end of it. It is only heard in
the games that play songs, not between the questions of Året der gik.

The volume belongs to the room, not to the TV, so there is a slider in two
places: in the corner of the host screen, and among the host's controls on
their phone. The speaker button beside the slider on the TV mutes that screen
only.

A browser plays nothing until someone has clicked the page. Creating a room is
that click. After a reload nobody has clicked yet, so the host screen shows a
"Slå lyden til" button instead.

### How it works

Each room is one **Durable Object** ([`worker/quiz-room.ts`](worker/quiz-room.ts)),
addressed by its room code. It holds the WebSockets of the host and every
player, and it is the only place the room's state lives. On any change it sends
the whole state to everyone, so the pages never patch anything: they render the
last thing they were told.

- **The host** is whoever holds the room's secret, which `/quiz/host` keeps in
  `localStorage`. Reloading the page resumes the same room.
- **A player** is a random token their phone keeps in `localStorage`. The same
  token gets the same seat back, so a reload, a locked screen or a dropped
  connection does not create a second player.
- **A controller** (the host, on screen) is someone the host screen has moved
  out of the players to run the quiz from their phone. It is a flag on their
  seat, so it survives reconnects, and it can only be set from the screen.
  That is deliberate: the screen is on the TV, so a host code or host QR shown
  there would be shown to every guest. The room sends controllers and players
  as two separate lists, so a game mode that scores `players` cannot score the
  host by accident. A controller can start the show, skip the intro, return
  to the lobby, set the volume and remove players. Closing the room and
  choosing controllers stay with the screen. The room checks this itself; the phone page hiding the buttons is
  not the lock.
- **Sockets hibernate.** An idle lobby is evicted from memory with its
  connections left open, so the room writes itself to storage on every change
  and reads it back when it wakes.
- **Rooms clean up after themselves.** The host can close one, and a room with
  nobody connected is deleted six hours after it was last used.

The room moves through phases: `lobby`, then `intro` while the TV plays the
opening, then `select`, the game selector. Confetti is the one thing that is
not state: it is relayed to everyone else in the room and forgotten.

The messages both sides exchange are typed once, in
[`shared/quiz.ts`](shared/quiz.ts). A new game mode starts there: add its
kind of `game` and its messages, mark its answers in the room
(`markYear`, `markSong` and `markPick` are the three there are), and give it a TV screen
and a phone screen. What every game shares on the TV, the clip and the clock,
is `useQuizRound`.

Nothing that would give a song away is sent before its round is over: while
a clip plays, the state holds the clip's address, who has answered (not
what), and, with choices, the four songs to pick from.

### Running it locally

The quiz needs the Worker, which `nuxt dev` does not run. Use two terminals:

```bash
npm run dev            # the site, http://localhost:3000
npm run dev:worker     # the quiz API, http://localhost:8787
```

Under `nuxt dev` the pages talk to port 8787 on the same hostname; in the built
site they talk to their own origin (see `quizApiOrigin` in
[`app/utils/quiz.ts`](app/utils/quiz.ts)).

#### Phones against the dev server

With the host screen open on `localhost`, the QR code would send phones to
`localhost` as well. To test from a phone while keeping hot reload, forward
the ports (the Ports panel in VS Code) and tell the QR code where to point:

1. Forward **3000** and **8787**, and set both to **Public**. A private
   forward asks for a sign-in, which a guest's phone does not have and which
   the quiz's WebSocket cannot answer.
2. Put the forwarded address of port 3000 in `.env` (see `.env.example`):
   `QUIZ_JOIN_ORIGIN=https://abc123-3000.euw.devtunnels.ms`
3. Open the host screen on `localhost:3000` as usual. The QR code and the
   address printed beside it now use the forwarded one.

A phone that arrives through the forward finds the Worker by swapping the port
in the hostname (`abc123-3000...` becomes `abc123-8787...`), which is why 8787
has to be forwarded under the same tunnel. `QUIZ_JOIN_ORIGIN` is only read by
`nuxt dev`; a production build ignores it.

#### The built site

To try the real thing, with the built pages and the Worker on one port:

```bash
npm run generate
npm run preview:worker                    # http://localhost:8787/quiz/host
npm run preview:worker -- --ip 0.0.0.0    # and reachable from phones on your wifi
```

With `--ip 0.0.0.0`, open the host screen by the machine's network address
(`http://192.168.x.x:8787/quiz/host`), not `localhost`: the QR code points at
whatever address the host screen was opened with.

> **Stop `preview:worker` before running `npm run generate` again.** It serves
> `.output/public`, and on Windows that keeps the folder locked, so the build
> fails with `EBUSY`. `dev:worker` does not have the problem: it serves
> `public/` instead.

---

## Design system

**Two voices, two colours.** The studio is two engineers and one long argument,
and the design carries that as two signal colours on a quiet neutral ground.

- **Iris** is the settled voice. It marks the work that exists, the research,
  and everything navigational: links, focus rings, the reading-progress bar.
- **Ember** is the unsettled one. It marks what is still open or in motion, the
  line in the headline that will not sit straight, and any project filed under
  `track: games`.

Everything else is neutral. The two colours never blend into a gradient and are
never used for decoration: if something is iris or ember, it is telling you
whether it is settled or still open.

Tokens live in `:root` in [`app/assets/css/main.css`](app/assets/css/main.css)
and reach Tailwind through `@theme inline`. Every colour is a
`light-dark(LIGHT, DARK)` pair, so a theme switch flips exactly one property,
`color-scheme`, and every token follows. There is no second palette block to
keep in sync.

| Token           | Light     | Dark      | Contrast    | Used for                             |
| --------------- | --------- | --------- | ----------- | ------------------------------------ |
| `bg`            | `#f5f5f2` | `#0c0d10` |             | Page ground (`bg-canvas`)            |
| `surface`       | `#ffffff` | `#15171c` |             | Cards, the header bar                |
| `sunk`          | `#ecece7` | `#1d2027` |             | Chips, code, image placeholders      |
| `ink`           | `#0f1115` | `#f2f3f5` | 17.3 / 17.5 | Headings and primary text            |
| `body`          | `#3a3f4a` | `#c3c7d0` | 9.7 / 11.5  | Body copy                            |
| `soft`          | `#5c626e` | `#969ca8` | 5.6 / 7.0   | Metadata, captions, kickers          |
| `line`          | `#e2e2dc` | `#252830` |             | Card borders and rules               |
| `iris`          | `#3d35f5` | `#a09bff` | 6.4 / 8.0   | Finished work, research, links       |
| `ember`         | `#c2410c` | `#ff8a5c` | 4.7 / 8.4   | Open work, what is next (text-safe)  |
| `ember-display` | `#e8480f` | `#ff7a45` | 3.6 / 7.5   | Display-size type and fills only     |

Contrast is measured against `bg`. `iris-soft` and `ember-soft` are the tinted
backgrounds for badges and panels.

> **If you change a colour, re-check the ratio.** `ember-display` only clears
> the 3:1 bar for large text, which is why body-size ember text uses `ember`.

### Tone

Components never ask which colour they are. They paint with
`--qh-tone` and `--qh-tone-soft` (`text-tone`, `bg-tone-soft`), which default
to iris. A `.qh-track-software` or `.qh-track-games` class on any ancestor
switches them, so a card, a page or a timeline entry changes colour by setting
one class. A project picks its class from the `track` field in its frontmatter
(see `trackClass` in `useProject`).

### Themes

`prefers-color-scheme` decides by default, and light wins when nothing is
stated. A reader can override it with the control in the header; the choice is
written to `<html data-theme>` and to localStorage, and replayed by a one-line
script in the document head before the first paint, so an override never
flashes the other theme.

The dark feature panel (`.qh-inverse`, used for publications) reuses the same
mechanism: it sets `color-scheme: dark` on itself, so every token inside it
resolves to its dark value in either theme. It needs no colours of its own.

> **The token block is declared on `:root, .qh-inverse`, and that is load
> bearing.** The production build rewrites `light-dark()` into a fallback that
> resolves where a token is declared, so a token only inherited from `:root`
> arrives already resolved to the page's theme. Without `.qh-inverse` in that
> selector the panel is dark in `nuxt dev` and light in the built site. Check
> theme changes against `npm run generate`, not only the dev server.

### Typography

Three faces, self-hosted at build time by `@nuxt/fonts`:

- **Bricolage Grotesque** for display: headlines and key figures only.
- **Geist** for everything you read, at 17px with a 1.65 line height. Long-form
  prose is 18px on a 68-character measure.
- **Geist Mono** for small technical metadata: years, kickers, code.

Uppercase is reserved for `.qh-kicker` and `.qh-side-title`, labels of one to
three words. Anything longer is sentence case.

### Shape and depth

Cards have a 1.5rem radius, a hairline border and a faint shadow; controls and
chips are full pills. A card that is a link lifts under the pointer. In the dark
theme shadows disappear into the ground, so the border does the separating.

### Imagery

Covers and portraits are shown as pictures: full colour, in a rounded frame,
cropped with `object-fit: cover`. A project with no `cover`, or a person with no
`avatar`, gets `MediaFallback`: two large discs in the current tone. It is a
designed stand-in, not a generated initials badge.

### The hero

"Two engineers." sits square on a faint dot grid. "One long argument." hangs
from its left end at a couple of degrees, in ember, and swings into that
position on load (`.qh-misbehave`). The 404 page uses the same device ("This
page lost the argument."). Under `prefers-reduced-motion` the line stays tilted
and does not swing.

The headline lives in `app/pages/index.vue`, and the same words are the
`tagline` in `app/app.config.ts`, which feeds the footer and the social cards.
Change both together.

Beside it, the collage holds a picture of the work and a note about the most
recent paper. The picture is the cover of whatever leads the work list: open
work first, otherwise the latest write-up. Both are links, and both are read
from content.

Nothing is announced at the moment, so the second panel under the hero is
labelled "Next", and it and the last timeline entry say that what comes next is
undecided. `track: games` is still available on a project and marks it in
ember.

### Motion

Three things move, and none of them needs JavaScript:

1. `.qh-enter` staggers a masthead in on page load. A plain CSS animation, so
   nothing is hidden waiting for a script.
2. `.qh-reveal` lets a block rise into place as it scrolls into view, using a
   scroll-driven animation (`animation-timeline: view()`). It lives inside
   `@supports`: a browser without it simply shows the content, so it cannot
   strand anything. It never runs under `prefers-reduced-motion` or in print.
3. `.qh-progress` is the reading-progress bar on project and paper pages,
   driven by the document scroll position the same way.

The one scripted nicety is the "On this page" list (`PageToc`), which marks the
section being read with an `IntersectionObserver`. Without JavaScript it is
still a working list of anchors.

### Classes worth knowing

All in `main.css`:

- `.qh-shell` the page gutter, `.qh-section` / `.qh-section-tight` vertical rhythm
- `.qh-display`, `.qh-h1`, `.qh-h2`, `.qh-h3`, `.qh-lede` the type scale
- `.qh-kicker` a section label with a tone dot, `.qh-meta` / `.qh-data` secondary text
- `.qh-btn`, `.qh-btn-primary`, `.qh-btn-quiet`, `.qh-link`, `.qh-back`
- `.qh-chip` a neutral pill, `.qh-badge` a pill in the current tone
- `.qh-card`, `.qh-card-link`, `.qh-panel`, `.qh-inverse` the surfaces
- `.qh-media` a picture frame, `.qh-stat-value` / `.qh-stat-label` a key figure
- `.qh-prose` long-form markdown body

### House style

**No em-dashes anywhere on the site.** Use commas, colons or full stops. This
includes UI strings, not just content: CV date ranges render as `2023 - 2025`
and page titles join with a middle dot.

## Storytelling

The home page is ordered as a story rather than as a list: what the studio is
(hero), what it works on and what is next, what was built, the research that came out of it, how
it got here, who is behind it, and how to ask about it.

Three pieces of content drive that, and all three are edited as data:

- **Key figures.** `highlights` in a project's or paper's frontmatter, up to
  four `{ value, label }` pairs. They appear on the card, as the "at a glance"
  strip on the page, and on the publication panel. Every figure must also be
  stated, with its context, in the body.
- **The story so far.** `studio.story` in `app/app.config.ts`, oldest first.
  Rendered by `StoryTimeline` on `/` and `/about`.
- **The two panels under the hero.** `studio.tracks` in `app/app.config.ts`.

Project pages end with a "Next" card that walks the same order as the work
index and wraps, so a write-up never ends on a dead end.

On `/` and `/work` the first project gets a wide card only when the number of
projects is odd, so no card is ever left alone beside an empty column.

## CVs and printing

Each founder page carries its CV in frontmatter and its bio in the markdown
body. **Download PDF** calls `window.print()`, so the PDF cannot drift from the
page. Site chrome, the portrait and the sidebar drop out, cards lose their
borders, and `.qh-print-keep` stops an entry breaking across pages.

## Known gaps

- Contact is a `mailto:` link. No form, because the site is fully static.
- The covers for the two software projects are stand-in photographs, not our
  own work. They hold the layout until there are real screenshots or renders.
  Free under the [Unsplash licence](https://unsplash.com/license); attribution
  is not required but is owed:
  - `federated-recommendation.jpg`: [Jakub Kapusnak](https://unsplash.com/photos/vnNFWKY7Tj4),
    a fruit stand at a market in Copenhagen
  - `toit-fleet-management.jpg`: [Vishnu Mohanan](https://unsplash.com/photos/r98pDCvbcfM),
    an ESP32 development board on a breadboard
  - `untitled-game.jpg` (no longer used): [Hermes Rivera](https://unsplash.com/photos/vwnjyKznYC0)
- Rasmus has no `avatar` yet. Drop a photo at `public/people/rasmus.jpg` and add
  `avatar: /people/rasmus.jpg` to his frontmatter; until then his card shows the
  disc stand-in.
- Rasmus's Gibotech entry has no `start` date, so its date column reads
  "Present". His roles before it are not listed.
- The ICSE 2027 paper has no `pdf:` or `doi:` link yet. Add them when the
  proceedings are out and change `status` to `published`.
- Social links in `app/app.config.ts` are placeholder.
- `public/_redirects` sends the retired `/papers/nudging-at-the-edge` URL to the
  ICSE paper, and the removed `/work/untitled-game` to `/work`.
