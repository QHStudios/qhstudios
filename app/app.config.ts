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
     * Both of these state a practice, not an inventory, so they do not go
     * stale when a second game or a third paper appears. Counts live in the
     * content files.
     */
    tagline: 'Two engineers. One long argument.',
    description:
      'QH Studios is a two-person software studio run by Magnus Quist and Rasmus Helleberg Eriksen, working across distributed systems, machine learning and connected devices.',
    location: 'Denmark',
    founded: '2024',
    email: 'hi@qhstudios.dk',

    /**
     * The two panels under the hero: what we work on, and what comes next.
     * Stated as practice rather than as services on offer. We are not taking
     * client projects, so nothing here should read as a menu.
     *
     * `key` matches the `track` field on a project and picks the colour: iris
     * for `software`, ember for `games`. The second panel is labelled "Next"
     * while nothing is announced; relabel it when there is something to name.
     */
    tracks: [
      {
        key: 'software',
        label: 'Software',
        body: 'Backend services, the architecture underneath them, and machine learning that runs on hardware someone owns rather than rents.',
        items: ['Distributed systems', 'Applied machine learning', 'Connected devices'],
      },
      {
        key: 'games',
        label: 'Next',
        body: 'Nothing to show yet. What comes next is not decided, but we will come up with something, on our own time and our own scope.',
        items: ['Nothing announced'],
      },
    ],

    /**
     * The story so far, oldest first. Shown as a timeline on the home page and
     * on /about. `to` is optional and links the entry to a page on this site.
     *
     * Keep each body to one or two sentences. This is the thread between the
     * projects, not a second copy of them.
     */
    story: [
      {
        when: '2017',
        title: 'We meet in high school',
        body: 'At gymnasium, the Danish upper secondary school. University is still four years away.',
      },
      {
        when: '2021',
        title: 'We start software engineering together',
        body: 'Both of us begin at the University of Southern Denmark in Odense, and end up on the same projects from then on.',
      },
      {
        when: '2024',
        title: 'A fleet manager that needs no cloud',
        body: "Our bachelor project: on-premise management for ESP32 devices, built because the vendor's own tool required a cloud we were not allowed to use.",
        to: '/work/toit-fleet-management',
      },
      {
        when: '2026',
        title: 'A recommender that learns on the device',
        body: 'Our master\'s thesis: a grocery recommender that personalises without the raw data ever leaving the client, and a week-long field study to find out what that costs.',
        to: '/work/federated-recommendation',
      },
      {
        when: '2027',
        title: 'The research is accepted at ICSE',
        body: 'The thesis work grows into a paper with our supervisors and colleagues, accepted in the Software Engineering in Society track.',
        to: '/papers/karlskrona-manifesto-by-design',
      },
      {
        // Ember rather than iris: it marks what is still open.
        when: 'Next',
        title: 'Not decided yet',
        body: 'What comes next is unknown for now. We will come up with something.',
        track: 'games',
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
