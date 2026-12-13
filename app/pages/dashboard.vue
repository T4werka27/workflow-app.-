<script setup lang="ts">
const { requests, stats, pending, formattedError, refresh } = useRequests()
const recentRequests = computed(() => requests.value.slice(0, 4))
</script>

<template>
  <div class="space-y-8">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold">Обзор</h1>
        <p class="text-sm text-slate-400 mt-1">Сводка по текущим обращениям в службу поддержки</p>
      </div>
      <NuxtLink to="/requests" class="wf-btn-primary">
        Все заявки →
      </NuxtLink>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <StatCard title="Всего заявок" :value="stats.total" />
      <StatCard title="Новые" :value="stats.newCount" accent-class="text-blue-400" />
      <StatCard title="В работе" :value="stats.inProgressCount" accent-class="text-amber-400" />
      <StatCard title="Решены" :value="stats.resolvedCount" accent-class="text-emerald-400" />
    </div>

    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold">Последние заявки</h2>
        <NuxtLink to="/requests" class="text-sm text-indigo-300 hover:underline">
          Открыть весь список
        </NuxtLink>
      </div>

      <ListStateView v-if="pending" type="loading" />
      <ListStateView v-else-if="formattedError" type="error" :message="formattedError" @retry="refresh()" />
      <RequestList v-else :items="recentRequests" />
    </section>
  </div>
</template>
