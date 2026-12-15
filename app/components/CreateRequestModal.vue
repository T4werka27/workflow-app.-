<script setup lang="ts">
import type { CategoryItem, RequestPriority } from '~/types/request'
import { PRIORITY_LABELS } from '~/utils/mockRequests'
import { parseApiError } from '~/utils/apiErrorHandler'
import { useAuth } from '~/composables/useAuth'

const props = defineProps<{
  isOpen: boolean
  categories: CategoryItem[]
}>()

const emit = defineEmits<{
  close: []
  created: []
}>()

const { logout } = useAuth()

const title = ref('')
const categoryId = ref('cat1')
const description = ref('')
const priority = ref<RequestPriority>('normal')

const fieldErrors = ref<{ title?: string; description?: string }>({})
const serverError = ref('')
const isSubmitting = ref(false)

watch(() => props.categories, (cats) => {
  if (cats.length > 0 && !categoryId.value) {
    categoryId.value = cats[0]!.id
  }
}, { immediate: true })

const handleSubmit = async () => {
  if (isSubmitting.value) return
  fieldErrors.value = {}
  serverError.value = ''

  if (!title.value.trim()) {
    fieldErrors.value.title = 'Укажите название темы'
  }
  if (!description.value.trim()) {
    fieldErrors.value.description = 'Опишите проблему'
  }
  if (fieldErrors.value.title || fieldErrors.value.description) {
    return
  }

  isSubmitting.value = true
  try {
    await $fetch('/api/requests', {
      method: 'POST',
      body: {
        title: title.value.trim(),
        categoryId: categoryId.value || 'cat1',
        description: description.value.trim(),
        priority: priority.value
      }
    })
    title.value = ''
    description.value = ''
    priority.value = 'normal'
    emit('created')
    emit('close')
  } catch (err: unknown) {
    const parsed = parseApiError(err)
    if (parsed.isAuthExpired) {
      await logout(true)
      return
    }
    serverError.value = 'Не удалось сохранить изменения. Данные не потеряны. Попробуйте ещё раз.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      @click.self="!isSubmitting && $emit('close')"
    >
      <div role="dialog" aria-modal="true" class="wf-card w-full max-w-lg p-6 space-y-5 shadow-2xl">
        <div class="flex items-center justify-between border-b border-[#2E2B5F] pb-3">
          <div>
            <h2 class="text-lg font-bold">Новая заявка</h2>
            <p class="text-xs text-slate-400 mt-0.5">Опишите проблему — команда примет её в работу</p>
          </div>
          <button type="button" class="text-slate-400 hover:text-white px-2 py-1" :disabled="isSubmitting" @click="$emit('close')">✕</button>
        </div>

        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div>
            <label for="req-title" class="block text-xs text-slate-300 mb-1.5">Название *</label>
            <input
              id="req-title"
              v-model="title"
              type="text"
              :disabled="isSubmitting"
              placeholder="Коротко опишите тему"
              class="wf-input"
              :class="fieldErrors.title ? '!border-rose-500' : ''"
            />
            <p v-if="fieldErrors.title" class="text-xs text-rose-400 mt-1">{{ fieldErrors.title }}</p>
          </div>

          <div>
            <label for="req-cat" class="block text-xs text-slate-300 mb-1.5">Категория *</label>
            <select id="req-cat" v-model="categoryId" :disabled="isSubmitting" class="wf-input">
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
            </select>
          </div>

          <div>
            <label for="req-desc" class="block text-xs text-slate-300 mb-1.5">Описание *</label>
            <textarea
              id="req-desc"
              v-model="description"
              rows="3"
              :disabled="isSubmitting"
              placeholder="Опишите проблему подробно..."
              class="wf-input"
              :class="fieldErrors.description ? '!border-rose-500' : ''"
            ></textarea>
            <p v-if="fieldErrors.description" class="text-xs text-rose-400 mt-1">{{ fieldErrors.description }}</p>
          </div>

          <div>
            <label for="req-prio" class="block text-xs text-slate-300 mb-1.5">Приоритет</label>
            <select id="req-prio" v-model="priority" :disabled="isSubmitting" class="wf-input">
              <option v-for="(label, key) in PRIORITY_LABELS" :key="key" :value="key">{{ label }}</option>
            </select>
          </div>

          <div v-if="serverError" role="alert" class="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300">
            {{ serverError }}
          </div>

          <div class="flex justify-end gap-3 pt-2">
            <button type="button" class="wf-btn-secondary" :disabled="isSubmitting" @click="$emit('close')">Отмена</button>
            <button type="submit" class="wf-btn-primary" :disabled="isSubmitting">
              {{ isSubmitting ? 'Отправка...' : serverError ? 'Повторить' : 'Создать заявку' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
