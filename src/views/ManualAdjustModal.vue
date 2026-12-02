<template>
  <BaseModal
    title="Ручная корректировка параметров"
    :subtitle="`Кампания: ${recommendation.campaignName} | Группа: ${recommendation.groupName}`"
    body-class="space-y-3.5"
    as-form
    @close="emit('close')"
    @submit="handleSave"
  >
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <label class="field-label">Текущая ставка клика (руб.)</label>
        <input
          type="text"
          readonly
          :value="recommendation.currentBid.toFixed(2)"
          class="field-input field-input--readonly font-semibold tabular-nums"
        />
      </div>

      <div>
        <label class="field-label">Рекомендованная ставка (руб.)</label>
        <input
          type="text"
          readonly
          :value="recommendation.recommendedBid.toFixed(2)"
          class="field-input field-input--readonly font-semibold text-zinc-950 tabular-nums"
        />
      </div>
    </div>

    <div>
      <label class="field-label">Новое значение ставки вручную (руб.)</label>
      <input
        v-model="manualBid"
        type="number"
        step="0.50"
        min="1"
        required
        class="field-input font-semibold tabular-nums"
      />
    </div>

    <div>
      <label class="field-label">Список минус-слов группы</label>
      <textarea
        v-model="negativeKeywords"
        rows="3"
        class="field-textarea mono-code"
      ></textarea>
      <p class="mt-1 text-[11px] text-zinc-400">
        Укажите минус-слова через запятую с префиксом «-».
      </p>
    </div>

    <template #footer>
      <button type="button" class="btn btn-secondary" @click="emit('close')">
        Отмена
      </button>
      <button type="submit" class="btn btn-primary">
        Применить изменения
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '@/stores/appStore'
import BaseModal from '@/components/BaseModal.vue'
import type { RecommendationItem } from '@/types/models'

const props = defineProps<{
  recommendation: RecommendationItem
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const store = useAppStore()

const manualBid = ref(props.recommendation.manualBid.toFixed(2))
const negativeKeywords = ref(props.recommendation.negativeKeywords)

function handleSave(): void {
  store.applyManualAdjustment(props.recommendation.id, {
    manualBid: manualBid.value,
    negativeKeywords: negativeKeywords.value
  })
  emit('saved')
}
</script>