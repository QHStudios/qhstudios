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

    <main class="qh-container flex flex-1 items-center py-20">
      <div class="w-full max-w-2xl">
        <p class="qh-pill qh-pill-accent">Error {{ error?.statusCode ?? 500 }}</p>

        <h1
          class="mt-7 text-[clamp(2.25rem,6vw,3.5rem)] leading-[1.03] font-extrabold tracking-[-0.03em]"
        >
          {{ is404 ? 'We cannot find that page.' : 'Something broke on our end.' }}
        </h1>

        <p class="mt-6 text-lg leading-relaxed text-muted">
          {{
            is404
              ? 'The link may be out of date, or the page may have moved. Try one of these instead.'
              : error?.statusMessage || 'An unexpected error occurred. Reloading may help.'
          }}
        </p>

        <div class="mt-9 flex flex-wrap gap-3">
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
