/**
 * Is what someone typed on a phone the artist, or the title, that was asked
 * for? Typed with thumbs, at a party, so this is forgiving on purpose: if it
 * is close to the answer, it was meant as the answer.
 *
 * What is forgiven:
 * - Case, accents, punctuation and spacing ("ac dc", "AC/DC", "acdc").
 * - Danish letters typed without a Danish keyboard ("rod" for "rød").
 * - "&", "and" and "og", and a leading "the".
 * - Anything in brackets, and a subtitle after a dash: "(Remastered)",
 *   "(feat. Someone)", "- Radio Edit". What is in the brackets also counts
 *   as the title on its own.
 * - Naming one of several artists: "Kim Larsen" for "Kim Larsen & Kjukken".
 * - Typing more than was asked for, as long as the answer is in there as
 *   whole words ("gasolin kvinde min" in the title field).
 * - A few wrong, missing, extra or swapped letters. How many depends on how
 *   long the answer is: none for two letters, one from four, up to four for
 *   the longest.
 *
 * It is only ever asked "is this the right answer", never "which song is
 * this", so being this loose cannot mistake one song for another.
 */

/** Lower case, plain letters and digits, single spaces. */
export function fold(text: string): string {
  const plain = text
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'o')
    .replace(/å/g, 'a')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`´]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

  // "and" and "og" are noise between names, and nobody remembers "the".
  const words = plain.split(' ').filter((word, i) => !(word === 'and' || word === 'og' || (i === 0 && word === 'the')))
  return words.length ? words.join(' ') : plain
}

/** How many letters may be wrong in an answer this long. */
export function tolerance(length: number): number {
  if (length < 4) return 0
  if (length < 7) return 1
  if (length < 11) return 2
  if (length < 16) return 3
  return 4
}

/**
 * How many single-letter changes turn `a` into `b`: a letter added, dropped
 * or replaced, or two neighbours swapped. Gives up early past `most`.
 */
export function distance(a: string, b: string, most = Infinity): number {
  if (Math.abs(a.length - b.length) > most) return most + 1
  let before: number[] = []
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)

  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]
      let cost = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (same ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        cost = Math.min(cost, before[j - 2]! + 1)
      }
      next[j] = cost
      best = Math.min(best, cost)
    }
    if (best > most) return most + 1
    before = row
    row = next
  }
  return row[b.length]!
}

/** Everything that counts as the answer, folded. */
function accepted(answer: string, kind: 'artist' | 'title'): string[] {
  const forms = [answer]

  // Without what is in brackets, and what is in them on its own.
  const bare = answer.replace(/[([{][^)\]}]*[)\]}]/g, ' ')
  forms.push(bare)
  for (const inside of answer.matchAll(/[([{]([^)\]}]*)[)\]}]/g)) {
    if (kind === 'title' && !/\b(feat|ft|remaster|version|edit|mix|live)\b/i.test(inside[1]!)) {
      forms.push(inside[1]!)
    }
  }

  if (kind === 'title') {
    // "Song - Radio Edit": the part before the dash is the song.
    forms.push(bare.split(/\s[-–—]\s/)[0]!)
  } else {
    // One of several artists will do.
    forms.push(...bare.split(/\s*(?:,|&|\+|\bfeat\.?|\bft\.?|\bfeaturing\b|\bog\b|\band\b|\bmed\b|\bvs\.?|\bx\b)\s*/i))
  }

  return [...new Set(forms.map(fold).filter((form) => form.length > 1))]
}

/** Whether `guess` was meant as `answer`. */
export function matches(guess: string, answer: string, kind: 'artist' | 'title'): boolean {
  const typed = [...new Set([fold(guess), fold(guess.replace(/[([{][^)\]}]*[)\]}]/g, ' '))])].filter(Boolean)
  if (typed.length === 0) return false

  for (const form of accepted(answer, kind)) {
    const target = form.replace(/ /g, '')
    const most = tolerance(target.length)
    for (const text of typed) {
      if (distance(text.replace(/ /g, ''), target, most) <= most) return true
      // The answer is in there, as whole words, with more around it.
      if (target.length >= 4 && ` ${text} `.includes(` ${form} `)) return true
    }
  }
  return false
}
