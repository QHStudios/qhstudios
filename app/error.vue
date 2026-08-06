<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const { nav } = useAppConfig()

const is404 = computed(() => props.error?.statusCode === 404)

useSeoMeta({
  title: () => (is404.value ? 'Not found' : 'Something went wrong'),
  robots: 'noindex, nofollow',
})
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="qh-shell flex flex-1 items-center py-20">
      <div class="w-full max-w-2xl">
        <div class="flex items-center gap-4">
          <span aria-hidden="true" class="h-px w-10 bg-accent" />
          <p class="qh-mono">Error {{ error?.statusCode ?? 500 }}</p>
        </div>

        <h1 class="qh-display mt-8 text-[clamp(2.25rem,5.6vw,3.75rem)]">
          {{ is404 ? 'We cannot find that page.' : 'Something broke on our end.' }}
        </h1>

        <p class="qh-lede mt-7 text-muted">
          {{
            is404
              ? 'The link may be out of date, or the page may have moved. Try one of these instead.'
              : error?.statusMessage || 'An unexpected error occurred. Reloading may help.'
          }}
        </p>

        <div class="mt-11 flex flex-wrap gap-3">
          <button type="button" class="qh-btn qh-btn-primary" @click="clearError({ redirect: '/' })">
            Back to home
          </button>
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="qh-btn"
            @click="clearError()"
          >
            {{ item.label }}
          </NuxtLink>
        </div>
      </div>
    </main>
  </div>
</template>
