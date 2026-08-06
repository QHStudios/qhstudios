/**
 * Studio-wide facts and navigation. Edit here rather than hunting through
 * components: everything user-visible in the chrome reads from this file.
 */
export default defineAppConfig({
  studio: {
    name: 'QH Studios',
    shortName: 'QH',
    domain: 'qhstudios.dk',
    /*
     * Both of these state a practice, not an inventory. They used to end "and
     * a game", which pins the studio's own description to a count it will
     * outgrow — and a meta description sits in search results for years after
     * the fact it encoded stopped being true. The specific number of games in
     * development lives in `tracks` below, which is the one place on the site
     * that is meant to change.
     */
    tagline: 'Two engineers. Software, and games.',
    description:
      'QH Studios is a two-person software studio run by Magnus Quist and Rasmus Helleberg Eriksen, working across distributed systems, machine learning and connected devices, and now making games.',
    location: 'Denmark',
    founded: '2024',
    email: 'hi@qhstudios.dk',

    /**
     * The two halves of the studio, stated as what we work on rather than as
     * services on offer. We are not taking client projects, so nothing here
     * should read as a menu.
     *
     * They sit in a ruled band under the live log, not in the hero. Pulling
     * them into the hero was tried and reverted: it made the first screen four
     * dense blocks and buried the headline in its own supporting evidence.
     * Naming both halves of the studio is the headline's job, and one sentence
     * does it; these columns are the detail underneath, read by someone who
     * has already been told what this is.
     *
     * Each body is one sentence regardless. Two paragraphs side by side turn a
     * band into an essay, and the tag list under each one carries the specifics
     * that the prose would otherwise have to list.
     *
     * No counters and no benchmark figures live on the home page: numbers
     * pulled out of the papers made it read like every other agency site, and
     * the work is more interesting than its statistics.
     */
    tracks: [
      {
        label: 'Software',
        body: 'Backend services, the architecture underneath them, and machine learning that runs on hardware someone owns rather than rents.',
        items: ['Distributed systems', 'Applied machine learning', 'Connected devices'],
      },
      {
        label: 'Games',
        body: 'One title in early development, on our own time and our own scope. When there is something to play, it shows up here.',
        items: ['Unannounced'],
      },
    ],
  },

  nav: [
    { label: 'Work', to: '/work' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],

  socials: {
    github: 'https://github.com/qhstudios',
    linkedin: '',
    email: 'mailto:hi@qhstudios.dk',
  },
})
