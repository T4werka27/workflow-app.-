<script setup lang="ts">
import { HELP_CATEGORIES, ARTICLES_DATA } from '../../../shared/utils/knowledgeBase'

definePageMeta({ layout: 'public' })

useSeoMeta({
  title: 'Статьи и инструкции — База знаний WorkFlow',
  description: 'Подробные руководства по созданию заявок, отслеживанию статусов и работе с поддержкой WorkFlow.',
  ogTitle: 'Статьи и инструкции WorkFlow',
  ogDescription: 'Пошаговые инструкции для пользователей и сотрудников службы поддержки.',
  ogType: 'website',
  ogUrl: 'http://localhost:3000/articles'
})

useHead({
  link: [{ rel: 'canonical', href: 'http://localhost:3000/articles' }]
})

const route = useRoute()
const searchQuery = ref('')
const selectedCategory = ref<string>(String(route.query.category || 'all'))

watch(() => route.query.category, (val) => {
  selectedCategory.value = val ? String(val) : 'all'
})

const filteredArticles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return ARTICLES_DATA.filter((article) => {
    const matchesCat = selectedCategory.value === 'all' || article.categorySlug === selectedCategory.value
    const matchesQuery =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.description.toLowerCase().includes(q)
    return matchesCat && matchesQuery
  })
})
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold">Статьи и инструкции</h1>
        <p class="text-sm text-slate-400 mt-1">Подробные руководства по работе в WorkFlow</p>
      </div>
      <button
        v-if="selectedCategory !== 'all' || searchQuery"
        type="button"
        class="text-xs text-indigo-300 hover:underline"
        @click="selectedCategory = 'all'; searchQuery = ''"
      >
        Показать все статьи
      </button>
    </div>

    <div class="wf-card p-4 space-y-2">
      <label for="articles-search" class="block text-xs text-slate-300">Поиск</label>
      <input
        id="articles-search"
        v-model="searchQuery"
        type="search"
        placeholder="Найти по названию статьи..."
        class="wf-input"
      />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div
        v-for="cat in HELP_CATEGORIES"
        :key="cat.id"
        class="wf-card p-5 flex flex-col justify-between space-y-4 transition-colors"
        :class="selectedCategory === cat.slug ? '!border-[#5668F7]' : ''"
      >
        <div class="space-y-1.5">
          <h2 class="text-base font-semibold text-white">{{ cat.title }}</h2>
          <p class="text-xs text-slate-400">{{ cat.description }}</p>
        </div>
        <div>
          <button
            type="button"
            class="wf-btn-secondary !py-1.5 !px-3 text-xs"
            @click="selectedCategory = selectedCategory === cat.slug ? 'all' : cat.slug"
          >
            {{ selectedCategory === cat.slug ? 'Выбрано' : 'Открыть' }}
          </button>
        </div>
      </div>
    </div>

    <section class="space-y-4">
      <h2 class="text-lg font-semibold">Все статьи</h2>

      <div v-if="filteredArticles.length === 0" class="wf-card p-8 text-center text-sm text-slate-400">
        По выбранным условиям статей не найдено.
      </div>

      <div v-else class="space-y-3">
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
  </div>
</template>
