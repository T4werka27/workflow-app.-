<script setup lang="ts">
import { HELP_CATEGORIES, ARTICLES_DATA } from '../../shared/utils/knowledgeBase'

definePageMeta({ layout: 'public' })

useSeoMeta({
  title: 'Центр помощи — Инструкции и разделы WorkFlow',
  description: 'База знаний WorkFlow: руководство по началу работы, статусам заявок, приоритетам и срокам ответа.',
  ogTitle: 'Центр помощи WorkFlow',
  ogDescription: 'Инструкции, ответы и разделы базы знаний для клиентов и сотрудников.',
  ogType: 'website',
  ogUrl: 'http://localhost:3000/help'
})

useHead({
  link: [{ rel: 'canonical', href: 'http://localhost:3000/help' }]
})

const searchQuery = ref('')

const filteredArticles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return ARTICLES_DATA
  return ARTICLES_DATA.filter(
    a => a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)
  )
})
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold">Центр помощи</h1>
      <p class="text-sm text-slate-400 mt-1">Инструкции, ответы и разделы базы знаний</p>
    </div>

    <div class="wf-card p-4 space-y-2">
      <label for="help-search" class="block text-xs text-slate-300">Поиск</label>
      <input
        id="help-search"
        v-model="searchQuery"
        type="search"
        placeholder="Найти статью или тему..."
        class="wf-input"
      />
    </div>

    <!-- 3 карточки разделов -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div v-for="cat in HELP_CATEGORIES" :key="cat.id" class="wf-card p-5 flex flex-col justify-between space-y-4">
        <div class="space-y-1.5">
          <h2 class="text-base font-semibold text-white">{{ cat.title }}</h2>
          <p class="text-xs text-slate-400">{{ cat.description }}</p>
        </div>
        <div>
          <NuxtLink :to="`/articles?category=${cat.slug}`" class="wf-btn-secondary !py-1.5 !px-3 text-xs">
            Открыть
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Популярные инструкции -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold">Популярные инструкции</h2>
      <div class="space-y-3">
        <NuxtLink
          v-for="article in filteredArticles"
          :key="article.slug"
          :to="`/articles/${article.slug}`"
          class="wf-card block p-4 sm:p-5 hover:border-[#5668F7] transition-colors"
        >
          <div class="font-medium text-white text-sm sm:text-base">{{ article.title }}</div>
          <div class="text-xs text-slate-400 mt-1">{{ article.categoryName }} • {{ article.readTime }}</div>
        </NuxtLink>
      </div>
    </section>

    <div>
      <NuxtLink to="/login" class="wf-btn-primary">
        Создать заявку
      </NuxtLink>
    </div>
  </div>
</template>
