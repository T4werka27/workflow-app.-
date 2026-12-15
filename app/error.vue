<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

useSeoMeta({
  title: `${props.error?.statusCode || 404} — Страница не найдена | WorkFlow`,
  robots: 'noindex'
})

const handleGoHome = () => clearError({ redirect: '/articles' })
</script>

<template>
  <NuxtLayout name="public">
    <div class="max-w-lg mx-auto py-20 px-4 text-center space-y-4">
      <div class="text-5xl font-bold text-indigo-400">
        {{ error?.statusCode || 404 }}
      </div>
      <h1 class="text-2xl font-bold text-white">
        {{ error?.statusMessage || 'Статья не найдена' }}
      </h1>
      <p class="text-sm text-slate-400">
        Возможно, ссылка устарела или раздел был перенесён.
      </p>
      <div class="pt-3">
        <button type="button" class="wf-btn-primary" @click="handleGoHome">
          К списку статей
        </button>
      </div>
    </div>
  </NuxtLayout>
</template>
