<script setup lang="ts">
const { studio } = useAppConfig()

useHead({
  titleTemplate: (title?: string) => (title ? `${title} · ${studio.name}` : studio.name),
})

useSeoMeta({
  ogSiteName: studio.name,
  ogType: 'website',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <NuxtLoadingIndicator color="var(--qh-iris)" :height="3" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
