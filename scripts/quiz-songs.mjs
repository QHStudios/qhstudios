// Finds the Apple preview clip for every song in worker/songs/songs.csv and
// writes worker/songs/songs.json, which is what the quiz plays from.
//
//   node scripts/quiz-songs.mjs            look up songs that are new in the CSV
//   node scripts/quiz-songs.mjs --all      look every song up again
//
// The CSV is the source of truth: "Title","Artist","Year", one song a line.
// The year in the CSV is the answer in the game. Apple's own release date is
// often that of a remaster or a compilation, so it is only printed here as a
// warning when it differs, never used.
//
// Apple's search API allows about twenty requests a minute, so this takes
// three seconds a song.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const CSV = new URL('../worker/songs/songs.csv', import.meta.url)
const OUT = new URL('../worker/songs/songs.json', import.meta.url)
const all = process.argv.includes('--all')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const rows = readFileSync(CSV, 'utf8')
  .replace(/^\uFEFF/, '')
  .split(/\r?\n/)
  .slice(1)
  .filter((line) => line.trim())
  .map((line) => (line.match(/"((?:[^"]|"")*)"/g) ?? []).map((cell) => cell.slice(1, -1).replace(/""/g, '"')))
  .filter((cells) => cells.length >= 3)
  .map(([title, artist, year]) => ({ title, artist, year: Number(year) }))

const known = new Map()
if (!all && existsSync(OUT)) {
  for (const song of JSON.parse(readFileSync(OUT, 'utf8'))) known.set(key(song), song)
}

function key(song) {
  return plain(`${song.artist} ${song.title}`)
}

/** Lower case, no accents, no punctuation, no bracketed extras. */
function plain(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ø/g, 'o')
    .replace(/æ/g, 'ae')
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const UNWANTED = /\b(live|remix|karaoke|tribute|instrumental|acoustic|cover|demo|re-?recorded|mix|version|edit|mono|sped up|slowed)\b/i

function pick(song, results) {
  const title = plain(song.title)
  const artist = plain(song.artist)
  let best = null
  for (const track of results) {
    if (!track.previewUrl) continue
    const trackTitle = plain(track.trackName ?? '')
    const trackArtist = plain(track.artistName ?? '')
    let score = 0
    if (trackTitle === title) score += 6
    else if (trackTitle.startsWith(title) || title.startsWith(trackTitle)) score += 3
    else continue
    if (trackArtist === artist) score += 6
    else if (trackArtist.includes(artist) || artist.includes(trackArtist)) score += 4
    else if (artist.split(' ').some((word) => word.length > 3 && trackArtist.includes(word))) score += 2
    else continue
    if (UNWANTED.test(track.trackName ?? '')) score -= 4
    if (UNWANTED.test(track.collectionName ?? '')) score -= 1
    const appleYear = Number((track.releaseDate ?? '').slice(0, 4))
    if (appleYear === song.year) score += 2
    if (!best || score > best.score) best = { score, track, appleYear }
  }
  return best
}

async function search(song) {
  const url = `https://itunes.apple.com/search?${new URLSearchParams({
    term: `${song.artist} ${song.title}`,
    entity: 'song',
    limit: '25',
    country: 'dk',
  })}`
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(url)
    if (response.ok) return (await response.json()).results ?? []
    console.log(`  (Apple said ${response.status}, waiting a minute)`)
    await sleep(60_000)
  }
  return []
}

const out = []
const missing = []
let n = 0
for (const song of rows) {
  n++
  const cached = known.get(key(song))
  if (cached?.url) {
    out.push({ ...cached, title: song.title, artist: song.artist, year: song.year })
    continue
  }
  const best = pick(song, await search(song))
  if (best) {
    out.push({
      id: String(best.track.trackId),
      title: song.title,
      artist: song.artist,
      year: song.year,
      url: best.track.previewUrl,
    })
    const note = best.appleYear !== song.year ? `   (Apple says ${best.appleYear})` : ''
    console.log(`${n}/${rows.length} ok   ${song.artist} - ${song.title} [${song.year}] -> ${best.track.artistName} - ${best.track.trackName}${note}`)
  } else {
    missing.push(song)
    console.log(`${n}/${rows.length} MISS ${song.artist} - ${song.title}`)
  }
  writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n')
  await sleep(3100)
}

writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n')
console.log(`\n${out.length} songs written, ${missing.length} not found.`)
for (const song of missing) console.log(`  not found: ${song.artist} - ${song.title}`)
