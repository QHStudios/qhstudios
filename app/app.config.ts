/**
 * Studio-wide facts and navigation. Edit here rather than hunting through
 * components — everything user-visible in the chrome reads from this file.
 */
export default defineAppConfig({
  studio: {
    name: 'QH Studios',
    shortName: 'QH',
    domain: 'qhstudios.dk',
    tagline: 'Software, research and systems design.',
    description:
      'QH Studios is a software and research studio founded by Magnus Quist and Rasmus Helleberg Eriksen.',
    location: 'Denmark',
    founded: '2024',
    email: 'hello@qhstudios.dk',
  },

  nav: [
    { label: 'Work', to: '/work' },
    { label: 'Papers', to: '/papers' },
    { label: 'CV', to: '/cv' },
    { label: 'Studio', to: '/about' },
  ],

  footerLinks: [
    { label: 'Acknowledgements', to: '/acknowledgements' },
    { label: 'Contact', to: '/contact' },
  ],

  socials: {
    github: 'https://github.com/qhstudios',
    linkedin: '',
    email: 'mailto:hello@qhstudios.dk',
  },
})
