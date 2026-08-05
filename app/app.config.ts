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
