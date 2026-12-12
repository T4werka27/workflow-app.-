<script setup lang="ts">
defineProps<{
  title: string
  value: number | string
  accentClass?: string
}>()
</script>

<template>
  <div class="wf-card p-4 sm:p-5 flex flex-col justify-between">
    <span class="text-xs sm:text-sm text-slate-400">{{ title }}</span>
    <span class="text-2xl sm:text-3xl font-bold mt-2" :class="accentClass || 'text-white'">
      {{ value }}
    </span>
  </div>
</template>
