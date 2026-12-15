<script setup lang="ts">
definePageMeta({ layout: 'public' })

useSeoMeta({
  title: 'WorkFlow — Система управления заявками и поддержкой клиентов',
  description: 'Единое рабочее пространство службы поддержки: приём обращений, SLA, контроль статусов и база знаний.',
  ogTitle: 'WorkFlow — Поддержка, в которой ничего не теряется',
  ogDescription: 'Принимайте обращения, распределяйте приоритеты и решайте задачи команды быстрее.',
  ogType: 'website',
  ogUrl: 'http://localhost:3000/'
})

useHead({
  link: [{ rel: 'canonical', href: 'http://localhost:3000/' }]
})

// Безопасная клиентская инициализация без hydration mismatch
const clientStatusLabel = ref('Система активна')
onMounted(() => {
  clientStatusLabel.value = `Сервис онлайн • ${new Date().toLocaleDateString('ru-RU')}`
})
</script>

<template>
  <div>
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center space-y-6">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1C1A3E] border border-[#2E2B5F] text-xs text-indigo-300">
        <span>✨</span>
        <span>{{ clientStatusLabel }}</span>
      </div>

      <h1 class="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl mx-auto leading-tight">
        Поддержка, в которой <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#5668F7] to-[#D946EF]">ничего не теряется</span>
      </h1>

      <p class="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto">
        Принимайте обращения, распределяйте приоритеты, отслеживайте историю изменений и решайте задачи команды быстрее.
      </p>

      <div class="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <NuxtLink to="/login" class="wf-btn-primary w-full sm:w-auto px-6 py-3 text-base">
          Начать работу
        </NuxtLink>
        <NuxtLink to="/help" class="wf-btn-secondary w-full sm:w-auto px-6 py-3 text-base">
          Центр помощи
        </NuxtLink>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#2E2B5F]">
      <h2 class="text-2xl sm:text-3xl font-bold text-center mb-10">Как устроен процесс</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="wf-card p-6 space-y-3">
          <span class="text-sm font-mono font-bold text-indigo-400">01</span>
          <h3 class="text-lg font-semibold">Фиксация заявки</h3>
          <p class="text-sm text-slate-400">Все обращения попадают в единый реестр с автоматическим присвоением номера и приоритета.</p>
        </div>
        <div class="wf-card p-6 space-y-3">
          <span class="text-sm font-mono font-bold text-fuchsia-400">02</span>
          <h3 class="text-lg font-semibold">Прозрачная работа</h3>
          <p class="text-sm text-slate-400">Каждый шаг фиксируется в timeline, а команда общается с клиентом прямо в карточке задачи.</p>
        </div>
        <div class="wf-card p-6 space-y-3">
          <span class="text-sm font-mono font-bold text-emerald-400">03</span>
          <h3 class="text-lg font-semibold">Контроль сроков</h3>
          <p class="text-sm text-slate-400">Фильтры по статусам, SLA и база знаний помогают решать задачи быстрее.</p>
        </div>
      </div>
    </section>
  </div>
</template>
