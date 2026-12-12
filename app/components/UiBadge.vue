<script setup lang="ts">
import type { RequestStatus, RequestPriority } from '~/types/request'
import { STATUS_LABELS, PRIORITY_LABELS } from '~/utils/mockRequests'

const props = defineProps<{
  type: 'status' | 'priority'
  value: RequestStatus | RequestPriority
}>()

const badgeClasses = computed(() => {
  if (props.type === 'status') {
    const map: Record<RequestStatus, string> = {
      new: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
      in_progress: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      waiting: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
      resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    }
    return map[props.value as RequestStatus]
  } else {
    const map: Record<RequestPriority, string> = {
      low: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
      normal: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
      high: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
      critical: 'bg-rose-500/15 text-rose-300 border-rose-500/30'
    }
    return map[props.value as RequestPriority]
  }
})

const label = computed(() => {
  return props.type === 'status'
    ? STATUS_LABELS[props.value as RequestStatus]
    : PRIORITY_LABELS[props.value as RequestPriority]
})
</script>

<template>
  <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap" :class="badgeClasses">
    <span v-if="type === 'priority' && value === 'critical'">▲</span>
    {{ label }}
  </span>
</template>
