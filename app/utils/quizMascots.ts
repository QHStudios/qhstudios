import type { MascotId } from '#shared/quiz'

/**
 * Every mascot has a colour of its own, and that is the player's colour for
 * the night: the stripe on their card, the light on their lectern. The
 * drawings in `QuizMascot.vue` use the same table.
 */
export const MASCOT_COLOURS: Record<MascotId, string> = {
  racer: '#ff4338',
  rider: '#ff8a1f',
  pilot: '#7bd84a',
  astronaut: '#9db8ff',
  diver: '#19d3da',
  skier: '#ff4fa3',
  linebacker: '#14b887',
  goalie: '#3d82ff',
  fencer: '#e9edf5',
  luchador: '#b455ff',
  viking: '#d08a45',
  knight: '#93a1b8',
  god: '#f0c75e',
}

/** What each mascot is called, for the picker on the phone. */
export const MASCOT_NAMES: Record<MascotId, string> = {
  racer: 'Racerkører',
  rider: 'Motorcyklist',
  pilot: 'Pilot',
  astronaut: 'Astronaut',
  diver: 'Dykker',
  skier: 'Skiløber',
  linebacker: 'Linebacker',
  goalie: 'Målmand',
  fencer: 'Fægter',
  luchador: 'Wrestler',
  viking: 'Viking',
  knight: 'Ridder',
  god: 'Græsk gud',
}

/**
 * What each mascot throws when its player taps it. Everyone's confetti is in
 * their own colour, and in among the paper are a few things only they would
 * have on them.
 */
export const MASCOT_THROWS: Record<MascotId, string[]> = {
  racer: ['🏁', '🏎️', '🏆'],
  rider: ['🏍️', '🔥', '💨'],
  pilot: ['✈️', '☁️', '🪂'],
  astronaut: ['🚀', '⭐', '🪐'],
  diver: ['🐠', '🐙', '🦈'],
  skier: ['❄️', '⛷️', '🏔️'],
  linebacker: ['🏈', '💪', '🏆'],
  goalie: ['🏒', '🥅', '🧊'],
  fencer: ['🤺', '⚔️', '✨'],
  luchador: ['🌮', '⚡', '💪'],
  viking: ['🍺', '🪓', '⚓'],
  knight: ['🛡️', '👑', '🏰'],
  god: ['⚡', '🏛️', '🍇'],
}

/** The burst options that make a mascot's confetti its own. */
export function mascotThrow(kind: string): { colours: string[]; glyphs: string[] } {
  const colour = mascotColour(kind)
  return {
    colours: [colour, colour, colour, '#f5f7ff'],
    glyphs: MASCOT_THROWS[kind as MascotId] ?? MASCOT_THROWS.racer,
  }
}

/** The colour for a mascot, or the first one for a mascot this build does not know. */
export function mascotColour(kind: string): string {
  return MASCOT_COLOURS[kind as MascotId] ?? MASCOT_COLOURS.racer
}

/**
 * The year being rung in. From July on that is next year; before July it is
 * the one that has just begun, so the quiz still says the right thing in the
 * small hours of the first of January.
 */
export function quizYear(now = new Date()): number {
  return now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear()
}
