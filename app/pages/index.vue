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

const { orderForDisplay, isMoving, hasWideLead } = useProject()
const { announcement, statusLabel: paperStatus } = usePaper()

const founderNames = computed(() => (people.value ?? []).map((p) => p.name))
const ordered = computed(() => orderForDisplay(projects.value))
const leadWide = computed(() => hasWideLead(ordered.value.length))

/**
 * "Magnus Quist and Rasmus Helleberg Eriksen", read from the people entries
 * rather than written into the hero, so the studio never introduces itself
 * with a name that is no longer on the site.
 */
const founderLine = computed(() => {
  const names = founderNames.value
  if (!names.length) return ''
  if (names.length === 1) return names[0]
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
})

/**
 * The two things in the hero collage: a picture of the work, and a note about
 * the most recent paper. The picture is the cover of whatever leads the work
 * list, so open work wins and otherwise it is the latest write-up. Either
 * piece can be missing, and the collage shrinks to what there is.
 */
const heroProject = computed(() => ordered.value.find((p) => p.cover))

/** A long title does not fit a caption pill, so those fall back to the kind. */
const heroCaption = computed(() => {
  const project = heroProject.value
  if (!project) return ''
  const name = project.title.length <= 30 ? project.title : (project.kind ?? 'Latest work')
  return `${name}, ${project.year}`
})
const heroPaper = computed(() => papers.value?.[0])
const news = computed(() => announcement(heroPaper.value))

/** What each panel currently holds, counted from the content. */
function trackSummary(key: string) {
  const mine = (projects.value ?? []).filter((p) => (p.track ?? 'software') === key)
  const done = mine.filter((p) => !isMoving(p.status)).length
  const open = mine.length - done
  const parts: string[] = []
  if (done) parts.push(`${done} ${done === 1 ? 'write-up' : 'write-ups'}`)
  if (key === 'software' && papers.value?.length) {
    parts.push(`${papers.value.length} ${papers.value.length === 1 ? 'paper' : 'papers'}`)
  }
  if (open) parts.push(`${open} in development`)
  return parts.join(', ')
}

useSeoMeta({
  title: 'QH Studios',
  description: studio.description,
  ogTitle: `${studio.name}, ${studio.tagline}`,
  ogDescription: studio.description,
})

defineOgImage('Studio', {
  eyebrow: `${studio.location}, since ${studio.founded}`,
  title: 'Two engineers. One long argument.',
  description: studio.description,
})
</script>

<template>
  <div>
    <!--
      The hero. Two lines: who we are, and how we work. The second one will
      not sit straight: see `.qh-misbehave`. Under it, the two names in one
      line, and a collage holding a picture of the work and the latest paper.
    -->
    <section class="qh-hero">
      <div class="qh-shell pt-12 pb-10 md:pt-20 md:pb-16">
        <div class="qh-enter">
          <div>
            <NuxtLink v-if="news && heroPaper" :to="heroPaper.path" class="qh-announce group">
              <span class="qh-badge qh-track-software">New</span>
              <span class="truncate">{{ news }}</span>
              <span aria-hidden="true" class="qh-arrow">&rarr;</span>
            </NuxtLink>
            <p v-else class="qh-kicker">
              {{ studio.name }}, {{ studio.location }}, since {{ studio.founded }}
            </p>
          </div>

          <h1 class="qh-display mt-8">
            <span class="block">Two engineers.</span>
            <span class="qh-misbehave">One long argument.</span>
          </h1>
        </div>

        <div class="mt-12 grid items-start gap-x-16 gap-y-14 md:mt-16 lg:grid-cols-12">
          <div class="qh-enter lg:col-span-5 lg:pt-6">
            <p class="qh-lede">
              <span v-if="founderLine" class="font-medium text-ink">
                {{ studio.name }} is {{ founderLine }}.
              </span>
              Everything here is ours, built on our own time, and written up in full once it works.
            </p>

            <div class="mt-9 flex flex-wrap gap-3">
              <NuxtLink to="/work" class="qh-btn qh-btn-primary group">
                See the work
                <span aria-hidden="true" class="qh-arrow">&rarr;</span>
              </NuxtLink>
              <NuxtLink to="/about" class="qh-btn">About us</NuxtLink>
            </div>
          </div>

          <div v-if="heroProject" class="lg:col-span-7">
            <div class="qh-collage" :class="!heroPaper && 'pb-0'">
              <!-- Decorative picture, real link: the label names where it goes. -->
              <NuxtLink
                :to="heroProject.path"
                class="qh-collage-art"
                :aria-label="heroProject.title"
              >
                <img :src="heroProject.cover" :alt="heroProject.coverAlt ?? ''" decoding="async">
                <span
                  class="qh-collage-caption"
                  :class="heroProject.track === 'games' && 'qh-collage-caption-games'"
                >
                  {{ heroCaption }}
                </span>
              </NuxtLink>

              <NuxtLink v-if="heroPaper" :to="heroPaper.path" class="qh-collage-note group">
                <span class="qh-badge qh-track-software">
                  {{ paperStatus[heroPaper.status ?? 'published'] }},
                  {{ heroPaper.venueShort ?? heroPaper.year }}
                </span>
                <span class="mt-3 block font-display text-lg leading-snug font-bold tracking-[-0.02em] text-ink">
                  {{ heroPaper.title.split(':')[0] }}
                </span>
                <span class="qh-meta mt-2 inline-flex items-center gap-1.5">
                  Read about the paper
                  <span aria-hidden="true" class="qh-arrow">&rarr;</span>
                </span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!--
      What is settled and what is open, side by side and in their own
      colours: iris for the work that exists, ember for whatever comes next.
    -->
    <section class="qh-shell qh-section-tight">
      <div class="grid gap-5 md:grid-cols-2">
        <div
          v-for="track in studio.tracks"
          :key="track.key"
          class="qh-panel qh-reveal flex flex-col p-7 md:p-10"
          :class="track.key === 'games' ? 'qh-track-games' : 'qh-track-software'"
        >
          <p class="qh-kicker">{{ track.label }}</p>

          <p class="mt-6 font-display text-[clamp(1.375rem,2.2vw,1.75rem)] leading-[1.25] font-semibold tracking-[-0.02em] text-ink text-pretty">
            {{ track.body }}
          </p>

          <div class="mt-auto flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pt-9">
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="item in track.items"
                :key="item"
                class="qh-chip bg-surface"
              >
                {{ item }}
              </span>
            </div>
            <p v-if="trackSummary(track.key)" class="qh-meta font-medium text-tone">
              {{ trackSummary(track.key) }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- The work -->
    <section class="qh-shell qh-section">
      <SectionIntro kicker="Work" title="What we have built, and what we found out." to="/work" to-label="All work" />

      <div v-if="ordered.length" class="mt-12 grid gap-6 md:grid-cols-2">
        <ProjectCard
          v-for="(project, i) in ordered"
          :key="project.id"
          :project="project"
          :wide="leadWide && i === 0"
          class="qh-reveal"
          :class="leadWide && i === 0 && 'md:col-span-2'"
        />
      </div>

      <EmptyState
        v-else
        class="mt-12"
        message="No projects yet."
        hint="Add a markdown file under content/projects/"
      />
    </section>

    <!-- The research that came out of it -->
    <section v-if="papers?.length" class="qh-shell pb-4">
      <SectionIntro kicker="Research" title="Written up, limitations included.">
        The projects do not end at a demo. What we measured, and what we could not claim, goes on
        the record.
      </SectionIntro>

      <div class="mt-12 grid gap-6">
        <PaperCard
          v-for="paper in papers"
          :key="paper.id"
          :paper="paper"
          :highlight-authors="founderNames"
          class="qh-reveal"
        />
      </div>
    </section>

    <!-- How we got here -->
    <section class="qh-shell qh-section">
      <div class="grid gap-x-16 gap-y-12 lg:grid-cols-12">
        <div class="lg:col-span-4">
          <div class="lg:sticky lg:top-28">
            <SectionIntro kicker="The story so far" title="How the argument started." />
            <p class="qh-reveal mt-5 max-w-md text-body text-pretty">
              Every project has been the two of us, and each one picked up where the last one left
              a question open.
            </p>
            <NuxtLink to="/about" class="qh-btn qh-reveal group mt-8">
              More about the studio
              <span aria-hidden="true" class="qh-arrow">&rarr;</span>
            </NuxtLink>
          </div>
        </div>

        <div class="lg:col-span-8">
          <StoryTimeline />
        </div>
      </div>
    </section>

    <!-- The people -->
    <section v-if="people?.length" class="qh-shell pb-4">
      <SectionIntro kicker="People" title="The two of us." />

      <div class="mt-12 grid gap-6 lg:grid-cols-2">
        <PersonCard
          v-for="person in people"
          :key="person.id"
          :person="person"
          class="qh-reveal"
        />
      </div>
    </section>

    <ContactPanel />
  </div>
</template>
