<script setup lang="ts">
import { FAQ_ITEMS } from '../../shared/utils/knowledgeBase'

definePageMeta({ layout: 'public' })

useSeoMeta({
  title: 'Частые вопросы (FAQ) — WorkFlow',
  description: 'Ответы на популярные вопросы о создании заявок, статусах обращений, SLA и подтверждении решений.',
  ogTitle: 'Частые вопросы (FAQ) — WorkFlow',
  ogDescription: 'Краткие ответы по работе в системе поддержки WorkFlow.',
  ogType: 'website',
  ogUrl: 'http://localhost:3000/faq'
})

useHead({
  link: [{ rel: 'canonical', href: 'http://localhost:3000/faq' }]
})

const searchQuery = ref('')

const filteredFaq = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return FAQ_ITEMS
  return FAQ_ITEMS.filter(
    item => item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q)
  )
})
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold">Частые вопросы</h1>
      <p class="text-sm text-slate-400 mt-1">Краткие ответы по работе с заявками</p>
    </div>

    <div class="wf-card p-4 space-y-2">
      <label for="faq-search" class="block text-xs text-slate-300">Поиск по вопросам</label>
      <input
        id="faq-search"
        v-model="searchQuery"
        type="search"
        placeholder="Найти по вопросу..."
        class="wf-input"
      />
    </div>

    <div v-if="filteredFaq.length === 0" class="wf-card p-8 text-center text-sm text-slate-400">
      По вашему запросу вопросов не найдено.
    </div>

    <div v-else class="space-y-4">
      <article v-for="item in filteredFaq" :key="item.id" class="wf-card p-5 sm:p-6 space-y-2">
        <h2 class="text-base sm:text-lg font-semibold text-white">{{ item.question }}</h2>
        <p class="text-sm text-slate-300 leading-relaxed">{{ item.answer }}</p>
      </article>
    </div>
  </div>
</template>
