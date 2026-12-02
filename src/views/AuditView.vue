<template>
  <div class="space-y-3.5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="page-title">Журнал автоаудита и управление объявлениями</h1>
      <div class="meta-chip tabular-nums">
        <span>Всего: <strong class="text-zinc-950">{{ ads.length }}</strong></span>
        <span class="text-zinc-300">|</span>
        <span>С ошибками: <strong class="text-red-700">{{ store.errorAdsCount }}</strong></span>
      </div>
    </div>

    <section class="filter-bar">
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          :disabled="isAuditing"
          class="btn btn-primary"
          @click="runAudit"
        >
          <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': isAuditing }" />
          <span>{{ isAuditing ? 'Проверка...' : 'Запустить автоаудит' }}</span>
        </button>

        <button
          type="button"
          :disabled="selectedAdIds.length === 0"
          class="btn btn-secondary"
          @click="bulkModalOpen = true"
        >
          <Edit3 class="h-3.5 w-3.5" />
          <span>Найти и заменить / Продлить акции</span>
          <span v-if="selectedAdIds.length > 0" class="badge badge--inline badge--neutral tabular-nums">
            {{ selectedAdIds.length }}
          </span>
        </button>

        <div class="ml-auto flex flex-wrap items-center gap-2">
          <div class="relative w-56">
            <Search
              class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
            />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Поиск по тексту"
              class="field-input pl-8"
            />
          </div>

          <select v-model="selectedErrorType" class="field-select w-48">
            <option value="Все ошибки">Тип ошибки: Все ошибки</option>
            <option value="Битая ссылка">Битая ссылка</option>
            <option value="Просроченная акция">Просроченная акция</option>
            <option value="Несоответствие региона">Несоответствие региона</option>
            <option value="Орфография">Орфография</option>
          </select>
        </div>
      </div>
    </section>

    <section class="surface-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="data-table">
          <thead>
            <tr>
              <th class="w-9">
                <input
                  type="checkbox"
                  :checked="allFilteredSelected"
                  aria-label="Выбрать все"
                  class="checkbox-input"
                  @change="toggleSelectAll"
                />
              </th>
              <th class="w-14">Ид</th>
              <th>Группа объявлений</th>
              <th>Заголовок и текст</th>
              <th>Целевой URL</th>
              <th>Регион группы</th>
              <th class="text-right">Статус аудита</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="ad in filteredAds"
              :key="ad.id"
              class="cursor-pointer"
              :class="{ 'row-selected': activeDetailAd?.id === ad.id }"
              @click="store.selectAdForDetails(ad.id)"
            >
              <td @click.stop>
                <input
                  type="checkbox"
                  :checked="selectedAdIds.includes(ad.id)"
                  class="checkbox-input"
                  @change="toggleAdSelection(ad.id)"
                />
              </td>
              <td class="font-semibold text-zinc-900 tabular-nums">{{ ad.id }}</td>
              <td class="font-medium text-zinc-900">{{ ad.group }}</td>
              <td>
                <span class="font-semibold text-zinc-950">{{ ad.title }}.</span>
                <span class="text-zinc-600"> {{ ad.text }}</span>
              </td>
              <td>
                <span
                  class="mono-code inline-flex items-center gap-1"
                  :class="hasBrokenLink(ad) ? 'font-semibold text-red-700 underline' : 'text-zinc-600'"
                >
                  <Link2 class="h-3 w-3 shrink-0" />
                  {{ ad.url }}
                </span>
              </td>
              <td class="text-zinc-800">{{ ad.region }}</td>
              <td class="text-right">
                <span v-if="ad.errors.length === 0" class="badge badge--ok">
                  <CheckCircle2 class="h-3 w-3" />
                  Ошибок нет
                </span>
                <span
                  v-else-if="ad.errors.length === 1 && ad.errors[0].category === 'Орфография'"
                  class="badge badge--warn"
                >
                  <AlertTriangle class="h-3 w-3" />
                  Ошибок: 1 (Орфография)
                </span>
                <span v-else class="badge badge--err tabular-nums">
                  <AlertCircle class="h-3 w-3" />
                  Ошибок: {{ ad.errors.length }}
                </span>
              </td>
            </tr>
            <tr v-if="filteredAds.length === 0">
              <td colspan="7" class="py-8 text-center text-xs text-zinc-500">
                По заданным критериям объявления не найдены.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section
      v-if="activeDetailAd"
      class="surface-card"
      :class="activeDetailAd.errors.length > 0 ? 'surface-card--error' : 'surface-card--ok'"
    >
      <div class="surface-card-header">
        <div class="flex items-center gap-2">
          <AlertCircle v-if="activeDetailAd.errors.length > 0" class="h-4 w-4 text-red-600" />
          <CheckCircle2 v-else class="h-4 w-4 text-emerald-700" />
          <h2 class="section-title">
            Детализация ошибок объявления №{{ activeDetailAd.id }}
          </h2>
          <span class="text-xs text-zinc-500">— {{ activeDetailAd.group }}</span>
        </div>

        <button
          v-if="activeDetailAd.errors.length > 0"
          type="button"
          class="btn btn-secondary btn-sm"
          @click="openBulkForSingle(activeDetailAd.id)"
        >
          <Edit3 class="h-3 w-3" />
          <span>Исправить объявление №{{ activeDetailAd.id }}</span>
        </button>
      </div>

      <div class="p-3">
        <div v-if="activeDetailAd.errors.length > 0" class="space-y-1.5">
          <div
            v-for="(err, index) in activeDetailAd.errors"
            :key="index"
            class="flex items-start gap-2 rounded border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-800"
          >
            <span class="font-semibold text-zinc-500 tabular-nums">{{ index + 1 }}.</span>
            <p class="leading-snug">
              <span class="font-semibold text-red-700">[{{ err.category }}]:</span>
              {{ err.message }}
            </p>
          </div>
        </div>

        <p v-else class="text-xs text-emerald-700">
          Объявление №{{ activeDetailAd.id }} прошло все автоматические проверки. Целевая страница
          возвращает HTTP 200 OK и присутствует в sitemap.xml.
        </p>
      </div>
    </section>

    <BulkEditModal
      v-if="bulkModalOpen"
      :selected-ids="selectedAdIds"
      @close="bulkModalOpen = false"
      @submitted="bulkModalOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  RefreshCw,
  Edit3,
  Search,
  Link2,
  CheckCircle2,
  AlertTriangle,
  AlertCircle
} from 'lucide-vue-next'
import { useAppStore } from '@/stores/appStore'
import { api } from '@/services/api'
import BulkEditModal from '@/views/BulkEditModal.vue'
import type { AdErrorCategory, AdItem } from '@/types/models'

const store = useAppStore()

const isAuditing = ref(false)
const searchQuery = ref('')
const selectedErrorType = ref<'Все ошибки' | AdErrorCategory>('Все ошибки')
const selectedAdIds = ref<number[]>([])
const bulkModalOpen = ref(false)

const ads = computed(() => store.currentProject.ads)

watch(
  () => store.activeProjectId,
  () => {
    const preferredErr =
      store.currentProject.ads.find(
        (a) => a.id === store.selectedAdIdForDetails && a.errors.length > 0
      ) ?? store.currentProject.ads.find((a) => a.errors.length > 0)
    selectedAdIds.value = preferredErr ? [preferredErr.id] : []
    searchQuery.value = ''
    selectedErrorType.value = 'Все ошибки'
  },
  { immediate: true }
)

const filteredAds = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return ads.value.filter((ad) => {
    const matchesQuery =
      !q ||
      String(ad.id).includes(q) ||
      ad.group.toLowerCase().includes(q) ||
      ad.title.toLowerCase().includes(q) ||
      ad.text.toLowerCase().includes(q) ||
      ad.url.toLowerCase().includes(q)

    const matchesError =
      selectedErrorType.value === 'Все ошибки' ||
      ad.errors.some((err) => err.category === selectedErrorType.value)

    return matchesQuery && matchesError
  })
})

const allFilteredSelected = computed(
  () =>
    filteredAds.value.length > 0 &&
    filteredAds.value.every((ad) => selectedAdIds.value.includes(ad.id))
)

const activeDetailAd = computed<AdItem | null>(() => {
  return (
    ads.value.find((ad) => ad.id === store.selectedAdIdForDetails) ??
    ads.value.find((ad) => ad.errors.length > 0) ??
    ads.value[0] ??
    null
  )
})

function hasBrokenLink(ad: AdItem): boolean {
  return ad.errors.some((e) => e.category === 'Битая ссылка')
}

function toggleSelectAll(): void {
  selectedAdIds.value = allFilteredSelected.value ? [] : filteredAds.value.map((ad) => ad.id)
}

function toggleAdSelection(id: number): void {
  if (selectedAdIds.value.includes(id)) {
    selectedAdIds.value = selectedAdIds.value.filter((item) => item !== id)
  } else {
    selectedAdIds.value.push(id)
  }
}

function openBulkForSingle(adId: number): void {
  selectedAdIds.value = [adId]
  bulkModalOpen.value = true
}

async function runAudit(): Promise<void> {
  isAuditing.value = true
  try {
    await api.runAutoAudit(store.activeProjectId)
    store.addToast(
      `Автоаудит завершён. Проверено объявлений: ${ads.value.length}, выявлено проблемных: ${store.errorAdsCount}`,
      'success'
    )
  } finally {
    isAuditing.value = false
  }
}
</script>