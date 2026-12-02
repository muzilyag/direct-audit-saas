<template>
  <div class="space-y-3.5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="page-title">Советник по оптимизации кампаний и семантики</h1>

      <button
        type="button"
        :disabled="isAnalyzing"
        class="btn btn-primary"
        @click="runAnalysis"
      >
        <Sparkles v-if="!isAnalyzing" class="h-3.5 w-3.5" />
        <RefreshCw v-else class="h-3.5 w-3.5 animate-spin" />
        <span>{{ isAnalyzing ? 'Расчёт кластеров...' : 'Запустить анализ семантики' }}</span>
      </button>
    </div>

    <section class="surface-card overflow-hidden">
      <div class="surface-card-header">
        <h2 class="section-title">Таблица рекомендаций модуля оптимизации</h2>
        <span class="text-xs text-zinc-500 tabular-nums">
          Рекомендаций: {{ recommendations.length }}
        </span>
      </div>

      <div class="overflow-x-auto">
        <table class="data-table">
          <thead>
            <tr>
              <th class="w-12">Ид</th>
              <th class="w-56">Кампания / Группа</th>
              <th>Описание проблемы (Почему)</th>
              <th>Предлагаемое действие (Что сделать)</th>
              <th class="w-28">Статус</th>
              <th class="w-60 text-right">Решение оператора</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="rec in recommendations" :key="rec.id">
              <td class="font-semibold text-zinc-900 tabular-nums">{{ rec.id }}</td>
              <td class="font-semibold text-zinc-900">{{ rec.campaignGroup }}</td>
              <td class="leading-snug text-zinc-600">{{ rec.problem }}</td>
              <td class="font-medium leading-snug text-zinc-900">{{ rec.action }}</td>
              <td>
                <span class="badge" :class="statusBadgeClass(rec.status)">
                  {{ rec.status }}
                </span>
              </td>
              <td>
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    :disabled="rec.status === 'Одобрена'"
                    class="btn btn-sm"
                    :class="rec.status === 'Одобрена' ? 'btn-muted-active' : 'btn-secondary'"
                    @click="store.updateRecommendationStatus(rec.id, 'Одобрена')"
                  >
                    <Check class="h-3 w-3 text-emerald-700" />
                    <span>Принять</span>
                  </button>
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    @click="openManualAdjust(rec)"
                  >
                    <span>Изменить</span>
                  </button>
                  <button
                    type="button"
                    :disabled="rec.status === 'Отклонена'"
                    class="btn btn-sm"
                    :class="rec.status === 'Отклонена' ? 'btn-muted-active' : 'btn-ghost'"
                    @click="store.updateRecommendationStatus(rec.id, 'Отклонена')"
                  >
                    <span>Отклонить</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="surface-card overflow-hidden">
      <div class="surface-card-header">
        <div class="flex items-center gap-2">
          <Layers class="h-4 w-4 text-zinc-600" />
          <h2 class="section-title">
            Группировка ключевых слов и контроль минус-слов ({{ store.currentProject.keywordsGroupLabel }})
          </h2>
        </div>
        <span class="text-xs text-zinc-500 tabular-nums">
          Кластеров: {{ clustersCount }}
        </span>
      </div>

      <div class="overflow-x-auto">
        <table class="data-table">
          <thead>
            <tr>
              <th class="w-24">Ид ключа</th>
              <th>Исходная фраза</th>
              <th>Нормализованная лемма</th>
              <th class="w-32">Номер кластера</th>
              <th class="w-60 text-right">Признак</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="kw in keywords"
              :key="kw.id"
              :class="{ 'row-conflict': kw.type === 'conflict' }"
            >
              <td class="font-semibold text-zinc-900 tabular-nums">{{ kw.id }}</td>
              <td class="font-medium text-zinc-950">{{ kw.phrase }}</td>
              <td class="mono-code text-zinc-600">{{ kw.lemma }}</td>
              <td>
                <span v-if="kw.cluster !== '—'" class="badge badge--neutral">
                  {{ kw.cluster }}
                </span>
                <span v-else class="text-zinc-400">—</span>
              </td>
              <td class="text-right">
                <span v-if="kw.type === 'conflict'" class="badge badge--err">
                  <AlertCircle class="h-3 w-3" />
                  {{ kw.label }}
                </span>
                <span v-else-if="kw.type === 'resolved'" class="badge badge--ok">
                  <CheckCircle2 class="h-3 w-3" />
                  {{ kw.label }}
                </span>
                <span v-else class="badge badge--neutral">
                  {{ kw.label }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <ManualAdjustModal
      v-if="editingRecommendation"
      :recommendation="editingRecommendation"
      @close="editingRecommendation = null"
      @saved="editingRecommendation = null"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Sparkles,
  RefreshCw,
  Check,
  Layers,
  AlertCircle,
  CheckCircle2
} from 'lucide-vue-next'
import { useAppStore } from '@/stores/appStore'
import { api } from '@/services/api'
import ManualAdjustModal from '@/views/ManualAdjustModal.vue'
import type { RecommendationItem, RecommendationStatus } from '@/types/models'

const store = useAppStore()
const isAnalyzing = ref(false)
const editingRecommendation = ref<RecommendationItem | null>(null)

const recommendations = computed(() => store.currentProject.recommendations)
const keywords = computed(() => store.currentProject.keywords)
const clustersCount = computed(
  () => new Set(keywords.value.map((kw) => kw.cluster).filter((c) => c !== '—')).size
)

function statusBadgeClass(status: RecommendationStatus): string {
  if (status === 'Одобрена') return 'badge--ok'
  if (status === 'Отклонена') return 'badge--neutral'
  return 'badge--warn'
}

function openManualAdjust(rec: RecommendationItem): void {
  editingRecommendation.value = rec
}

async function runAnalysis(): Promise<void> {
  isAnalyzing.value = true
  try {
    await api.runSemanticAnalysis(store.activeProjectId)
    store.addToast('Анализ семантики завершён: кластеры и конфликты минус-слов актуализированы', 'success')
  } finally {
    isAnalyzing.value = false
  }
}
</script>