<script setup lang="ts">
import { ARTICLES_DATA } from '../../../shared/utils/knowledgeBase'

definePageMeta({ layout: 'public' })

const route = useRoute()
const slug = String(route.params.slug || '')

const article = ARTICLES_DATA.find(a => a.slug === slug)

// Корректный HTTP 404 на сервере и клиенте для несуществующей статьи (экран 6.05)
if (!article) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Статья не найдена',
    fatal: true
  })
}

const canonicalUrl = `http://localhost:3000/articles/${article.slug}`

useSeoMeta({
  title: `${article.title} — WorkFlow`,
  description: article.description,
  ogTitle: article.title,
  ogDescription: article.description,
  ogType: 'article',
  ogUrl: canonicalUrl
})

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }]
})

const helpfulChoice = ref<'yes' | 'no' | null>(null)
</script>

<template>
  <article v-if="article" class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
    <div>
      <NuxtLink to="/articles" class="text-xs sm:text-sm text-indigo-300 hover:underline">
        ← Все статьи
      </NuxtLink>
      <h1 class="text-2xl sm:text-3xl font-bold text-white mt-3">{{ article.title }}</h1>
      <p class="text-xs sm:text-sm text-slate-400 mt-1.5">
        {{ article.categoryName }} • {{ article.updatedAt }}
      </p>
    </div>

    <div class="wf-card p-6 sm:p-8 space-y-6">
      <section v-for="(sec, idx) in article.sections" :key="idx" class="space-y-2">
        <h2 class="text-base sm:text-lg font-semibold text-white">{{ sec.heading }}</h2>
        <p class="text-sm text-slate-300 leading-relaxed">{{ sec.body }}</p>
      </section>

      <div class="pt-5 border-t border-[#2E2B5F] space-y-3">
        <div class="text-xs sm:text-sm font-medium text-slate-200">Была ли статья полезной?</div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="wf-btn-secondary !py-1.5 !px-4 text-xs"
            :class="helpfulChoice === 'yes' ? '!border-emerald-500 !text-emerald-300' : ''"
            @click="helpfulChoice = 'yes'"
          >
            Да
          </button>
          <button
            type="button"
            class="wf-btn-secondary !py-1.5 !px-4 text-xs"
            :class="helpfulChoice === 'no' ? '!border-rose-500 !text-rose-300' : ''"
            @click="helpfulChoice = 'no'"
          >
            Нет
          </button>
          <span v-if="helpfulChoice" class="text-xs text-slate-400 ml-2">
            Спасибо за ваш отзыв!
          </span>
        </div>
      </div>
    </div>
  </article>
</template>
