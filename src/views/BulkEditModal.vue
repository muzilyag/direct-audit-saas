<template>
  <BaseModal
    title="Массовое редактирование объявлений"
    body-class="space-y-3.5"
    as-form
    @close="emit('close')"
    @submit="submitChanges"
  >
    <template #icon>
      <Edit3 class="h-4 w-4 text-zinc-700" />
    </template>

    <div>
      <label class="field-label">Выбранные объявления</label>
      <input
        type="text"
        readonly
        :value="formattedSelectedIds"
        class="field-input field-input--readonly font-semibold tabular-nums"
      />
    </div>

    <div>
      <label class="field-label">Поле для замены</label>
      <select v-model="form.field" class="field-select">
        <option value="Заголовок и текст объявления">Заголовок и текст объявления</option>
        <option value="Заголовок">Заголовок</option>
        <option value="Текст">Текст</option>
        <option value="Целевой URL">Целевой URL</option>
      </select>
    </div>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <label class="field-label">Найти подстроку</label>
        <input
          v-model="form.findText"
          type="text"
          placeholder="Москва"
          class="field-input"
        />
      </div>
      <div>
        <label class="field-label">Заменить на</label>
        <input
          v-model="form.replaceText"
          type="text"
          placeholder="Воронеж"
          class="field-input"
        />
      </div>
    </div>

    <div>
      <label class="field-label">Продлить дату окончания акции до</label>
      <div class="relative">
        <Calendar
          class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
        />
        <input
          v-model="form.extendDate"
          type="text"
          placeholder="31.10.2026"
          class="field-input pl-8 tabular-nums"
        />
      </div>
    </div>

    <template #footer>
      <button type="button" class="btn btn-secondary" @click="emit('close')">
        Отмена
      </button>
      <button type="submit" :disabled="isSubmitting" class="btn btn-primary">
        <RefreshCw v-if="isSubmitting" class="h-3.5 w-3.5 animate-spin" />
        <span>Отправить изменения в Яндекс.Директ</span>
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { reactive, computed, ref } from 'vue'
import { Edit3, Calendar, RefreshCw } from 'lucide-vue-next'
import { useAppStore } from '@/stores/appStore'
import BaseModal from '@/components/BaseModal.vue'
import type { BulkEditField } from '@/types/models'

const props = defineProps<{
  selectedIds: number[]
}>()

const emit = defineEmits<{
  close: []
  submitted: []
}>()

const store = useAppStore()
const isSubmitting = ref(false)

const form = reactive<{
  field: BulkEditField
  findText: string
  replaceText: string
  extendDate: string
}>({
  field: 'Заголовок и текст объявления',
  findText: 'Москва',
  replaceText: 'Воронеж',
  extendDate: '31.10.2026'
})

const formattedSelectedIds = computed(() =>
  props.selectedIds.map((id) => `№${id}`).join(', ')
)

async function submitChanges(): Promise<void> {
  isSubmitting.value = true
  try {
    await store.applyBulkEdit({
      adIds: props.selectedIds,
      field: form.field,
      findText: form.findText,
      replaceText: form.replaceText,
      extendDate: form.extendDate
    })
    emit('submitted')
  } finally {
    isSubmitting.value = false
  }
}
</script>