<script setup lang="ts">
const { studio } = useAppConfig()

const [{ data: projects }, { data: papers }, { data: people }] = await Promise.all([
  useAsyncData('home-projects', () =>
    queryCollection('projects')
      .where('draft', '=', false)
      .order('year', 'DESC')
      .order('weight', 'ASC')
      .all(),
  ),
  useAsyncData('home-papers', () =>
    queryCollection('papers').where('draft', '=', false).order('year', 'DESC').all(),
  ),
  useAsyncData('home-people', () => queryCollection('people').order('weight', 'ASC').all()),
])

const founderNames = computed(() => (people.value ?? []).map((p) => p.name))

const { splitLog } = useProject()
const upcoming = computed(() => splitLog(projects.value).upcoming)
const logEntries = computed(() => splitLog(projects.value).logEntries)

/**
 * "Magnus Quist and Rasmus Helleberg Eriksen", read from the people entries
 * rather than written into the hero, so the studio never introduces itself with
 * a name that is no longer on the site. Empty when there are no people yet, and
 * the sentence is skipped rather than rendered as "QH Studios is QH Studios."
 */
const founderLine = computed(() => {
  const names = founderNames.value
  if (!names.length) return ''
  if (names.length === 1) return names[0]
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
})

useSeoMeta({
  title: 'QH Studios',
  description: studio.description,
  ogTitle: `${studio.name}, ${studio.tagline}`,
  ogDescription: studio.description,
})

defineOgImage('Studio', {
  eyebrow: `${studio.location}, since ${studio.founded}`,
  title: 'Software that behaves. Games that won\'t.',
  description: studio.description,
})
</script>

<template>
  <div>
    <!--
      Four things, in one left-aligned column, and nothing else.

      The headline is what makes the studio legible, not a layout. An earlier
      pass opened "We build systems. Now we are building a game.", which never
      says "software" and describes half the industry with "systems"; the fix
      for that was the sentence, and the sentence alone. The attempt to also
      pull the Software and Games columns up here put four dense blocks above
      the fold and buried the headline in its own supporting evidence. The
      columns are back below the log band, where they can breathe and where
      they are read by someone who has already been told what this is.

      The rule this hero is held to: a reader should be able to take the whole
      first screen in without moving their eyes across it twice.
    -->
    <section class="qh-shell qh-enter pt-14 pb-16 md:pt-24 md:pb-20">
      <div class="flex items-center gap-4">
        <span aria-hidden="true" class="h-px w-10 bg-accent" />
        <p class="qh-mono">{{ studio.name }} / {{ studio.location }} / Est. {{ studio.founded }}</p>
      </div>

      <!--
        Two clauses, two lines, sized so the break falls where the sentence
        already breaks. The cap is 4.25rem rather than the 5.25rem it was: past
        that the tracking has to close up far enough that the headline turns
        into a texture you decode instead of a sentence you read.

        The joke carries the information: the two halves of the studio are
        named, and the difference between them is the punchline rather than a
        second bullet. Software is judged on doing exactly what it is told; a
        game that did exactly what it was told would not be worth playing.

        Both halves are deliberately uncounted. The version before this read
        "A game that won't", which is an inventory rather than a practice — it
        committed the masthead to exactly one game, so it would have gone
        stale the moment there were two, and it framed games as a one-off
        detour rather than as something the studio does. A headline states
        what kind of work happens here; the count belongs further down the
        page, where it can be accurate. The Games column below still says
        "One title in early development", because that is true today and the
        headline is not the place that has to track it.

        It survives being read flatly, which is the test for this kind of
        line. "Software that behaves" is what the papers below are about.
      -->
      <h1 class="qh-display mt-8 max-w-4xl text-[clamp(2.375rem,5.6vw,4.25rem)]">
        Software that behaves.<br class="hidden sm:block" />
        Games that won't.
      </h1>

      <p class="qh-lede mt-7 text-muted">
        <span v-if="founderLine" class="text-ink">{{ studio.name }} is {{ founderLine }}.</span>
        Everything here is ours, built on our own time, and written up in full once it works.
      </p>

      <div class="mt-10 flex flex-wrap gap-3">
        <NuxtLink to="/work" class="qh-btn qh-btn-primary">Read the work</NuxtLink>
        <NuxtLink to="/about" class="qh-btn">About us</NuxtLink>
      </div>
    </section>

    <!--
      The live band. Ruled top and bottom so it reads as a strip cut into the
      page rather than as a widget dropped onto it, and aligned to the same
      gutter as the log below, so the two are visibly the same list.
    -->
    <hr class="qh-rule qh-rule-strong" />

    <HeroLog v-if="projects?.length" :projects="projects" />

    <hr class="qh-rule qh-rule-strong" />

    <!--
      The two halves of the studio: not the vital statistics, but the two
      spaces the work lives in. Two columns, no boxes and no icons, divided by
      the same hairline the rest of the page is built from, and the accent
      block beside each label is the same mark as the wordmark and the row
      wipe.

      The labels are set in ink rather than in the signal colour they used to
      carry. The accent means active, current, or where you are, and the live
      dot in the band above is spending it correctly; two vermilion labels
      immediately under that would have been the site's one colour arguing
      with itself.
    -->
    <section class="qh-shell">
      <div class="grid md:grid-cols-2">
        <div
          v-for="track in studio.tracks"
          :key="track.label"
          class="border-t border-line py-9 first:border-t-0 md:border-t-0 md:border-l md:py-12 md:pr-10 md:pl-10 md:first:border-l-0 md:first:pl-0"
        >
          <div class="flex items-center gap-3">
            <span aria-hidden="true" class="h-3.5 w-[3px] shrink-0 bg-accent" />
            <h2 class="qh-mono text-ink">{{ track.label }}</h2>
          </div>

          <p class="mt-5 max-w-md text-muted text-pretty">{{ track.body }}</p>

          <div class="qh-tags qh-mono mt-6">
            <span v-for="item in track.items" :key="item">{{ item }}</span>
          </div>
        </div>
      </div>
    </section>

    <hr class="qh-rule qh-rule-strong" />

    <!-- The log itself, with research folded underneath it -->
    <section class="qh-shell">
      <SectionHead title="Build log" to="/work" to-label="All work" />

      <div v-if="projects?.length">
        <!-- Announced work first, unnumbered. See `logEntries` for why the
             counter only runs over the finished entries. -->
        <ProjectCard v-for="project in upcoming" :key="project.id" :project="project" />

        <ProjectCard
          v-for="(project, i) in logEntries"
          :key="project.id"
          :project="project"
          :index="i + 1"
        />
      </div>

      <EmptyState
        v-else
        message="No projects yet."
        hint="Add a markdown file under content/projects/"
      />

      <!--
        Research is a subsection of the work now rather than a peer of it: the
        papers came out of the projects above, and giving them their own
        top-level section framed the studio as a lab.
      -->
      <div v-if="papers?.length" class="qh-grid pt-14 pb-8">
        <p class="qh-mono">Also</p>
        <div>
          <h3 class="text-lg font-medium tracking-[-0.02em]">Papers</h3>
          <p class="mt-2 max-w-2xl text-muted text-pretty">
            The write-ups came out of the projects above, limitations included.
          </p>
        </div>
      </div>

      <div v-if="papers?.length">
        <PaperCard
          v-for="paper in papers"
          :key="paper.id"
          :paper="paper"
          :highlight-authors="founderNames"
        />
      </div>
    </section>

    <!-- The people -->
    <section v-if="people?.length" class="qh-shell">
      <SectionHead title="The two of us" />

      <PersonCard
        v-for="(person, i) in people"
        :key="person.id"
        :person="person"
        :index="i + 1"
      />
    </section>

    <!--
      The stage turned inside out, and the last thing on the page. An invitation
      to ask, not a pitch: the studio is not taking client work, so this exists
      to answer curiosity about what is above it.

      It was a field of the accent colour. At this size that stopped reading as
      a signal and started reading as a wall of accent, which is the fastest way
      to spend a one-colour palette on nothing. Inverting the ground instead is
      the louder move and costs no colour.
    -->
    <section class="qh-shell pt-20 pb-4 md:pt-28">
      <div class="qh-plate p-9 md:p-14">
        <p class="qh-mono">Contact</p>

        <h2 class="qh-display mt-6 max-w-2xl text-[clamp(1.875rem,4.5vw,3rem)]">
          Ask us how any of it works.
        </h2>

        <!-- 78%, not 100%: the plate ink is 17:1 against this surface, so the
             secondary copy still measures around 8:1 while staying visibly
             below the heading. -->
        <p class="qh-lede mt-6 text-plate-ink/78">
          We are not taking on client work, but we are always happy to talk about what we built,
          why we built it that way, and what we would do differently.
        </p>

        <a
          :href="`mailto:${studio.email}`"
          class="qh-link mt-9 inline-block font-mono text-lg font-medium tracking-tight break-all md:text-2xl"
        >
          {{ studio.email }}
        </a>
      </div>
    </section>
  </div>
</template>
