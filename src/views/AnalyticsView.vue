<template>
  <div class="space-y-3.5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="page-title">Аналитика и выполнение медиаплана</h1>
      <div class="meta-chip tabular-nums">
        <Clock class="h-3.5 w-3.5 text-zinc-500" />
        <span>Актуальность данных: {{ store.currentProject.updatedAt }}</span>
      </div>
    </div>

    <section class="filter-bar">
      <div class="flex flex-wrap items-end gap-2.5">
        <div class="min-w-[145px] flex-1">
          <label class="field-label">Срез</label>
          <select v-model="draftFilters.slice" class="field-select">
            <option value="По кампаниям">По кампаниям</option>
            <option value="По группам">По группам</option>
            <option value="По дням">По дням</option>
          </select>
        </div>

        <div class="min-w-[120px] flex-1">
          <label class="field-label">Регион</label>
          <select v-model="draftFilters.region" class="field-select">
            <option value="Все">Все</option>
            <option value="Липецк">Липецк</option>
            <option value="Воронеж">Воронеж</option>
          </select>
        </div>

        <div class="min-w-[125px] flex-1">
          <label class="field-label">Устройства</label>
          <select v-model="draftFilters.device" class="field-select">
            <option value="Все">Все</option>
            <option value="ПК">ПК</option>
            <option value="Мобильные">Мобильные</option>
          </select>
        </div>

        <div class="min-w-[220px] flex-[1.3]">
          <label class="field-label">Период</label>
          <div class="flex items-center gap-1.5">
            <input v-model="draftFilters.dateFrom" type="text" class="field-input tabular-nums" />
            <span class="text-xs text-zinc-400">—</span>
            <input v-model="draftFilters.dateTo" type="text" class="field-input tabular-nums" />
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button type="button" class="btn btn-primary" @click="applyFilters">
            <Filter class="h-3.5 w-3.5" />
            <span>Применить</span>
          </button>
          <button type="button" class="btn btn-secondary" @click="resetFilters">
            <RotateCcw class="h-3.5 w-3.5" />
            <span>Сбросить</span>
          </button>
        </div>
      </div>
    </section>

    <section class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div class="kpi-card">
        <div class="flex items-center justify-between gap-2">
          <span class="kpi-label">Фактический расход</span>
          <span class="badge badge--ok">В НОРМЕ</span>
        </div>
        <p class="kpi-value tabular-nums">{{ formatMoney(computedKpi.spendFact) }}</p>
        <div class="kpi-meta tabular-nums">
          <span>План: {{ formatMoney(computedKpi.spendPlan) }}</span>
          <span class="font-medium text-emerald-700">{{ computedKpi.spendDelta }}</span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="flex items-center justify-between gap-2">
          <span class="kpi-label">Получено заявок (Конверсии)</span>
          <span class="badge badge--ok">В НОРМЕ</span>
        </div>
        <p class="kpi-value tabular-nums">{{ computedKpi.leadsFact }} шт.</p>
        <div class="kpi-meta tabular-nums">
          <span>План: {{ computedKpi.leadsPlan }} шт.</span>
          <span class="font-medium text-zinc-700">{{ computedKpi.leadsDelta }}</span>
        </div>
      </div>

      <div class="kpi-card" :class="{ 'kpi-card--error': isCpaExceeded }">
        <div class="flex items-center justify-between gap-2">
          <span class="kpi-label">Цена заявки (CPA)</span>
          <span class="badge" :class="isCpaExceeded ? 'badge--err' : 'badge--ok'">
            {{ isCpaExceeded ? 'ПРЕВЫШЕНИЕ' : 'В НОРМЕ' }}
          </span>
        </div>
        <p class="kpi-value tabular-nums" :class="{ 'kpi-value--error': isCpaExceeded }">
          {{ formatMoney(computedKpi.cpaFact) }}
        </p>
        <div class="kpi-meta tabular-nums">
          <span>План: {{ formatMoney(computedKpi.cpaPlan) }}</span>
          <span class="font-semibold" :class="isCpaExceeded ? 'text-red-700' : 'text-emerald-700'">
            {{ computedKpi.cpaDelta }}
          </span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="flex items-center justify-between gap-2">
          <span class="kpi-label">Позиции и CTR</span>
          <span class="badge badge--ok">В НОРМЕ</span>
        </div>
        <p class="kpi-value tabular-nums">CTR: {{ computedKpi.ctr.toFixed(1) }}%</p>
        <div class="kpi-meta tabular-nums">
          <span>СПП: {{ computedKpi.spp.toFixed(1) }} | СПК: {{ computedKpi.spk.toFixed(1) }}</span>
          <span class="font-medium text-zinc-700">Дельта позиций: {{ computedKpi.posDelta.toFixed(1) }}</span>
        </div>
      </div>
    </section>

    <section class="grid grid-cols-1 items-start gap-3.5 xl:grid-cols-12">
      <div class="surface-card p-4 xl:col-span-7">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="section-title">График: План / Факт конверсий по дням (шт.)</h2>
            <p class="text-[11px] text-zinc-500">
              Срез: {{ activeFilters.slice }} · Регион: {{ activeFilters.region }} · Устройства:
              {{ activeFilters.device }}
            </p>
          </div>
          <div class="flex items-center gap-3 text-[11px] font-medium text-zinc-600">
            <span class="flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-[2px] bg-zinc-300"></span>
              План конверсий (медиаплан)
            </span>
            <span class="flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-[2px] bg-zinc-900"></span>
              Факт конверсий (Яндекс.Директ)
            </span>
          </div>
        </div>

        <div class="h-[235px] w-full">
          <Bar :data="chartData" :options="chartOptions" />
        </div>
      </div>

      <div class="surface-card xl:col-span-5">
        <div class="surface-card-header">
          <h2 class="section-title">
            Требует внимания (Критические проблемы: {{ issues.length }})
          </h2>
          <span
            class="badge tabular-nums"
            :class="issues.length > 0 ? 'badge--err' : 'badge--ok'"
          >
            {{ issues.length > 0 ? `${issues.length} активн.` : 'Нет проблем' }}
          </span>
        </div>

        <div v-if="issues.length > 0" class="divide-y divide-zinc-100 px-4">
          <div
            v-for="(issue, idx) in issues"
            :key="issue.id"
            class="flex items-start justify-between gap-3 py-3"
          >
            <div class="flex items-start gap-2.5 min-w-0">
              <span
                class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-[11px] font-semibold tabular-nums"
                :class="
                  issue.severity === 'critical'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                "
              >
                {{ idx + 1 }}
              </span>
              <div class="min-w-0">
                <p class="text-xs font-semibold text-zinc-900">{{ issue.type }}</p>
                <p class="mt-0.5 text-[11.5px] text-zinc-500">{{ issue.target }}</p>
              </div>
            </div>

            <button
              type="button"
              class="btn btn-secondary btn-sm shrink-0"
              @click="store.openIssue(issue)"
            >
              Перейти
            </button>
          </div>
        </div>
        <div v-else class="px-4 py-6 text-xs text-emerald-700">
          Критических проблем по выбранному проекту не обнаружено.
        </div>

        <div class="border-t border-zinc-200 bg-zinc-50/70 px-4 py-2.5">
          <button
            type="button"
            class="btn btn-secondary w-full"
            @click="store.setRoute('audit')"
          >
            <span>Открыть журнал автоаудита</span>
            <ArrowUpRight class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  type ChartData,
  type ChartOptions
} from 'chart.js'
import { Clock, Filter, RotateCcw, ArrowUpRight } from 'lucide-vue-next'
import { useAppStore } from '@/stores/appStore'
import type {
  AnalyticsDevice,
  AnalyticsRegion,
  AnalyticsSlice,
  KpiMetrics
} from '@/types/models'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

interface AnalyticsFilters {
  slice: AnalyticsSlice
  region: AnalyticsRegion
  device: AnalyticsDevice
  dateFrom: string
  dateTo: string
}

const store = useAppStore()

const defaultFilters = (): AnalyticsFilters => ({
  slice: 'По кампаниям',
  region: 'Все',
  device: 'Все',
  dateFrom: '01.10.2026',
  dateTo: '25.10.2026'
})

const draftFilters = reactive<AnalyticsFilters>(defaultFilters())
const activeFilters = reactive<AnalyticsFilters>(defaultFilters())

function applyFilters(): void {
  Object.assign(activeFilters, { ...draftFilters })
  store.addToast('Фильтры аналитики применены', 'info')
}

function resetFilters(): void {
  Object.assign(draftFilters, defaultFilters())
  Object.assign(activeFilters, defaultFilters())
  store.addToast('Фильтры сброшены к значениям по умолчанию', 'info')
}

const filterMultiplier = computed(() => {
  let factor = 1
  if (activeFilters.region === 'Липецк') factor *= 0.64
  if (activeFilters.region === 'Воронеж') factor *= 0.36
  if (activeFilters.device === 'ПК') factor *= 0.45
  if (activeFilters.device === 'Мобильные') factor *= 0.55
  return factor
})

const computedKpi = computed<KpiMetrics>(() => {
  const base = store.currentProject.analytics.baseKpi
  const m = filterMultiplier.value
  if (m === 1) return base

  const spendFact = Math.round(base.spendFact * m)
  const spendPlan = Math.round(base.spendPlan * m)
  const leadsFact = Math.max(1, Math.round(base.leadsFact * m))
  const leadsPlan = Math.max(1, Math.round(base.leadsPlan * m))
  const cpaFact = Math.round(spendFact / leadsFact)
  const cpaDiffPct = Math.round(((cpaFact - base.cpaPlan) / base.cpaPlan) * 100)
  const ctrAdjust =
    activeFilters.device === 'Мобильные' ? 0.4 : activeFilters.device === 'ПК' ? -0.3 : 0

  return {
    spendFact,
    spendPlan,
    spendDelta: base.spendDelta,
    leadsFact,
    leadsPlan,
    leadsDelta: base.leadsDelta,
    cpaFact,
    cpaPlan: base.cpaPlan,
    cpaDelta: `${cpaDiffPct >= 0 ? '▲ +' : '▼ '}${cpaDiffPct}% к плану`,
    ctr: Math.max(1, base.ctr + ctrAdjust),
    spp: base.spp,
    spk: base.spk,
    posDelta: base.posDelta
  }
})

const isCpaExceeded = computed(() => computedKpi.value.cpaFact > computedKpi.value.cpaPlan)
const issues = computed(() => store.currentProject.analytics.criticalIssues)

const chartData = computed<ChartData<'bar'>>(() => {
  const m = filterMultiplier.value
  const analytics = store.currentProject.analytics
  const sliceShift =
    activeFilters.slice === 'По группам'
      ? [0, 1, -1, 1, 0, -1]
      : activeFilters.slice === 'По дням'
        ? [1, 0, -1, 0, 1, 0]
        : [0, 0, 0, 0, 0, 0]

  return {
    labels: analytics.chartLabels,
    datasets: [
      {
        label: 'План конверсий (медиаплан)',
        backgroundColor: '#D4D4D8',
        hoverBackgroundColor: '#A1A1AA',
        borderRadius: 3,
        barPercentage: 0.72,
        categoryPercentage: 0.62,
        data: analytics.chartPlan.map((v) => Math.max(1, Math.round(v * m)))
      },
      {
        label: 'Факт конверсий (Яндекс.Директ)',
        backgroundColor: '#18181B',
        hoverBackgroundColor: '#27272A',
        borderRadius: 3,
        barPercentage: 0.72,
        categoryPercentage: 0.62,
        data: analytics.chartFact.map((v, idx) =>
          Math.max(1, Math.round((v + (sliceShift[idx] ?? 0)) * m))
        )
      }
    ]
  }
})

const chartOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#09090B',
      titleColor: '#FAFAFA',
      bodyColor: '#E4E4E7',
      padding: 9,
      cornerRadius: 6,
      displayColors: true,
      callbacks: {
        label(ctx) {
          return ` ${ctx.dataset.label ?? ''}: ${ctx.parsed.y ?? 0} шт.`
        }
      }
    }
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: {
        color: '#71717A',
        font: { size: 11, family: 'Inter, sans-serif' }
      }
    },
    y: {
      beginAtZero: true,
      grid: { color: '#F4F4F5' },
      border: { display: false },
      ticks: {
        stepSize: 2,
        color: '#71717A',
        font: { size: 11, family: 'Inter, sans-serif' }
      }
    }
  }
}

function formatMoney(val: number): string {
  return `${val.toLocaleString('ru-RU')} руб.`
}
</script>