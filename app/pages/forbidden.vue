<template>
  <div class="max-w-lg mx-auto py-16 px-4">
    <div class="wf-card p-8 text-center space-y-4">
      <div class="text-5xl font-bold text-rose-400">403</div>
      <h1 class="text-xl font-bold">Нет доступа</h1>
      <p class="text-sm text-slate-400">
        У вашей роли нет прав для просмотра этой страницы или выполнения данного действия.
      </p>
      <div class="pt-2">
        <NuxtLink to="/requests" class="wf-btn-primary">К списку заявок</NuxtLink>
      </div>
    </div>
  </div>
</template>
