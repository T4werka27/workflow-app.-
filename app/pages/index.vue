<script setup lang="ts">
definePageMeta({
  layout: 'public'
})
</script>

<template>
  <div>
    <!-- Hero блок -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center space-y-6">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1C1A3E] border border-[#2E2B5F] text-xs text-indigo-300">
        <span>✨</span>
        <span>Единое рабочее пространство службы поддержки</span>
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
        <NuxtLink to="/dashboard" class="wf-btn-secondary w-full sm:w-auto px-6 py-3 text-base">
          Открыть демо-кабинет
        </NuxtLink>
      </div>
    </section>

    <!-- Блок 3 шага -->
    <section id="how-it-works" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#2E2B5F]">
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
          <p class="text-sm text-slate-400">Фильтры по статусам и критичности помогают фокусироваться на самом важном.</p>
        </div>
      </div>
    </section>

    <!-- Блок преимуществ -->
    <section id="features" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 mb-12">
      <div class="wf-card p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 bg-gradient-to-r from-[#1C1A3E] to-[#231F4D]">
        <div class="space-y-2 text-center lg:text-left">
          <h2 class="text-2xl font-bold">Одна система для всей команды</h2>
          <p class="text-slate-300 text-sm sm:text-base">Попробуйте интерфейс прямо сейчас без регистрации и настройки сервера.</p>
        </div>
        <NuxtLink to="/login" class="wf-btn-primary whitespace-nowrap px-6 py-3">
          Перейти ко входу →
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
