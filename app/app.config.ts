/**
 * Studio-wide facts and navigation. Edit here rather than hunting through
 * components: everything user-visible in the chrome reads from this file.
 */
export default defineAppConfig({
  studio: {
    name: 'QH Studios',
    shortName: 'QH',
    domain: 'qhstudios.dk',
    tagline: 'Two software engineers building and publishing.',
    description:
      'QH Studios is a software studio founded by Magnus Quist and Rasmus Helleberg Eriksen, working across distributed systems, machine learning and connected devices.',
    location: 'Denmark',
    founded: '2024',
    email: 'hello@qhstudios.dk',

    /**
     * The three things the work keeps circling back to, stated as engineering
     * positions rather than as services on offer. The studio is not taking
     * client projects, so nothing here should read as a menu.
     *
     * No counters and no benchmark figures live on the home page either:
     * numbers pulled out of the papers made it read like every other agency
     * site, and the work is more interesting than its statistics.
     */
    practice: [
      {
        title: 'Distributed systems',
        body: 'Services that stay correct when the network does not cooperate.',
      },
      {
        title: 'Machine learning, deployed',
        body: 'Models that have to run on hardware someone owns, not hardware someone rents.',
      },
      {
        title: 'Connected devices',
        body: 'Fleets that update and secure themselves, with no vendor cloud in the middle.',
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
    email: 'mailto:hello@qhstudios.dk',
  },
})
