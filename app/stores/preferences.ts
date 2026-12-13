import { defineStore } from 'pinia'

export type ListDensity = 'normal' | 'compact'

export const usePreferencesStore = defineStore('preferences', () => {
  const listDensity = ref<ListDensity>('normal')
  const isHydrated = ref(false)

  // Восстановление настроек из localStorage на клиенте
  const initPreferences = () => {
    if (import.meta.client && !isHydrated.value) {
      const saved = localStorage.getItem('wf_list_density')
      if (saved === 'compact' || saved === 'normal') {
        listDensity.value = saved
      }
      isHydrated.value = true
    }
  }

  const setListDensity = (density: ListDensity) => {
    listDensity.value = density
    if (import.meta.client) {
      localStorage.setItem('wf_list_density', density)
    }
  }

  const isCompact = computed(() => listDensity.value === 'compact')

  return {
    listDensity,
    isCompact,
    initPreferences,
    setListDensity
  }
})
