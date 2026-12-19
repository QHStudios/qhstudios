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

    <main class="qh-hero flex flex-1 items-center">
      <div class="qh-shell w-full py-20">
        <div class="max-w-3xl">
          <p class="qh-kicker qh-track-games">Error {{ error?.statusCode ?? 500 }}</p>

          <!-- The home page's device, the line that will not sit straight,
               told about the page itself. -->
          <h1 class="qh-h1 mt-6">
            <template v-if="is404">
              <span class="block">This page</span>
              <span class="qh-misbehave">lost the argument.</span>
            </template>
            <template v-else>Something broke on our end.</template>
          </h1>

          <p class="qh-lede mt-9">
            {{
              is404
                ? 'The link may be out of date, or the page may have moved. Try one of these instead.'
                : error?.statusMessage || 'An unexpected error occurred. Reloading may help.'
            }}
          </p>

          <div class="mt-10 flex flex-wrap gap-3">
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
      </div>
    </main>
  </div>
</template>
