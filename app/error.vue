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

    <main class="qh-container flex flex-1 items-center py-24">
      <div class="w-full">
        <p class="qh-label text-accent">Error {{ error?.statusCode ?? 500 }}</p>

        <h1
          class="mt-8 max-w-3xl text-[clamp(2.5rem,7vw,4rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance"
        >
          {{ is404 ? 'This page does not exist.' : 'Something broke on our end.' }}
        </h1>

        <p class="mt-6 max-w-xl leading-relaxed text-muted">
          {{
            is404
              ? 'The link may be out of date, or the page may have moved. Try one of the sections below.'
              : error?.statusMessage || 'An unexpected error occurred. Reloading may help.'
          }}
        </p>

        <nav class="mt-12 max-w-lg" aria-label="Recovery">
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="group flex items-baseline justify-between border-t border-line py-4 transition-colors hover:border-accent"
            @click="clearError()"
          >
            <span class="text-lg tracking-tight transition-transform group-hover:translate-x-1">
              {{ item.label }}
            </span>
            <span class="qh-label transition-colors group-hover:text-accent">→</span>
          </NuxtLink>
          <div class="border-t border-line" />
        </nav>

        <button type="button" class="qh-btn mt-10" @click="clearError({ redirect: '/' })">
          Back to home
        </button>
      </div>
    </main>
  </div>
</template>
