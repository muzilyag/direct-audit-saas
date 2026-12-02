<template>
  <div class="space-y-3.5">
    <h1 class="page-title">Привязка рекламного аккаунта и загрузка медиаплана</h1>

    <div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <section class="surface-card">
        <div class="surface-card-header">
          <div class="flex items-center gap-2">
            <KeyRound class="h-4 w-4 text-zinc-600" />
            <h2 class="section-title">Параметры подключения аккаунта Яндекс.Директ и сайта</h2>
          </div>
        </div>

        <form class="space-y-3.5 p-4" @submit.prevent="verifyAccount">
          <div>
            <label class="field-label">Логин рекламного кабинета</label>
            <input v-model="form.directLogin" type="text" class="field-input mono-code" />
          </div>

          <div>
            <label class="field-label">Токен авторизации API (OAuth)</label>
            <SecretInput
              v-model="form.oauthToken"
              placeholder="Вставьте OAuth-токен Яндекс.Директ"
              input-class="field-input mono-code"
            />
          </div>

          <div>
            <label class="field-label">Домен продвигаемого сайта</label>
            <div class="relative">
              <Globe
                class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
              />
              <input v-model="form.siteDomain" type="text" class="field-input pl-8" />
            </div>
          </div>

          <div>
            <label class="field-label">Адрес файла карты сайта (Sitemap)</label>
            <input v-model="form.sitemapUrl" type="text" class="field-input mono-code" />
          </div>

          <Transition name="fade">
            <div v-if="connectionSuccess" class="alert-box alert-box--ok">
              <CheckCircle2 class="mt-0.5 h-4 w-4 shrink-0" />
              <span>Аккаунт Яндекс.Директ и карта сайта успешно проверены и привязаны.</span>
            </div>
          </Transition>

          <div class="pt-1">
            <button
              type="submit"
              :disabled="isVerifying"
              class="btn btn-primary btn-lg w-full"
            >
              <RefreshCw v-if="isVerifying" class="h-3.5 w-3.5 animate-spin" />
              <ShieldCheck v-else class="h-4 w-4" />
              <span>Проверить и привязать аккаунт</span>
            </button>
          </div>
        </form>
      </section>

      <section class="surface-card">
        <div class="surface-card-header">
          <div class="flex items-center gap-2">
            <FileSpreadsheet class="h-4 w-4 text-zinc-600" />
            <h2 class="section-title">Плановые показатели (Медиаплан)</h2>
          </div>
        </div>

        <div class="p-4">
          <div class="dropzone-box flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2.5 min-w-0">
              <FileSpreadsheet class="h-4 w-4 shrink-0 text-zinc-600" />
              <div class="min-w-0">
                <p class="mono-code truncate font-semibold text-zinc-900">{{ selectedFileName }}</p>
                <p class="text-[11px] text-zinc-500">Форматы: .xlsx, .csv</p>
              </div>
            </div>

            <div>
              <input
                ref="fileInputRef"
                type="file"
                accept=".xlsx,.csv"
                class="hidden"
                @change="onFileSelected"
              />
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                @click="fileInputRef?.click()"
              >
                <Upload class="h-3 w-3" />
                <span>Выбрать файл...</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            :disabled="isUploading"
            class="btn btn-secondary mt-3 w-full"
            @click="uploadMediaplan"
          >
            <RefreshCw v-if="isUploading" class="h-3.5 w-3.5 animate-spin" />
            <span>Загрузить данные из файла</span>
          </button>

          <div class="mt-4">
            <h3 class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              Таблица текущих значений медиаплана
            </h3>
            <div class="overflow-hidden rounded border border-zinc-200">
              <table class="data-table">
                <tbody>
                  <tr>
                    <td class="bg-zinc-50 font-medium text-zinc-600">Период</td>
                    <td class="text-right font-semibold text-zinc-950 tabular-nums">
                      {{ mediaplan.period }}
                    </td>
                  </tr>
                  <tr>
                    <td class="bg-zinc-50 font-medium text-zinc-600">Плановый бюджет</td>
                    <td class="text-right font-semibold text-zinc-950 tabular-nums">
                      {{ mediaplan.budget }}
                    </td>
                  </tr>
                  <tr>
                    <td class="bg-zinc-50 font-medium text-zinc-600">Плановые показы</td>
                    <td class="text-right font-semibold text-zinc-950 tabular-nums">
                      {{ mediaplan.impressions }}
                    </td>
                  </tr>
                  <tr>
                    <td class="bg-zinc-50 font-medium text-zinc-600">Плановые клики</td>
                    <td class="text-right font-semibold text-zinc-950 tabular-nums">
                      {{ mediaplan.clicks }}
                    </td>
                  </tr>
                  <tr>
                    <td class="bg-zinc-50 font-medium text-zinc-600">Плановые заказы (конверсии)</td>
                    <td class="text-right font-semibold text-zinc-950 tabular-nums">
                      {{ mediaplan.conversions }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>

    <ErrorModal
      v-if="errorModalMessage"
      :message="errorModalMessage"
      @close="errorModalMessage = ''"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue'
import {
  KeyRound,
  Globe,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  FileSpreadsheet,
  Upload
} from 'lucide-vue-next'
import { useAppStore } from '@/stores/appStore'
import { api } from '@/services/api'
import ErrorModal from '@/views/ErrorModal.vue'
import SecretInput from '@/components/SecretInput.vue'
import type { DirectAccountPayload } from '@/types/models'

const store = useAppStore()

const isVerifying = ref(false)
const isUploading = ref(false)
const connectionSuccess = ref(false)
const errorModalMessage = ref('')
const fileInputRef = ref<HTMLInputElement | null>(null)
const selectedFileName = ref('')

const form = reactive<DirectAccountPayload>({
  directLogin: '',
  oauthToken: '',
  siteDomain: '',
  sitemapUrl: ''
})

const mediaplan = computed(() => store.currentProject.settings.mediaplan)

function syncFromProject(): void {
  const { directLogin, oauthToken, siteDomain, sitemapUrl, mediaplanFile } =
    store.currentProject.settings
  Object.assign(form, { directLogin, oauthToken, siteDomain, sitemapUrl })
  selectedFileName.value = mediaplanFile
  connectionSuccess.value = false
}

watch(() => store.activeProjectId, syncFromProject, { immediate: true })

async function verifyAccount(): Promise<void> {
  connectionSuccess.value = false
  isVerifying.value = true
  try {
    const res = await api.verifyDirectAccount({ ...form })
    if (!res.ok) {
      errorModalMessage.value = res.message
      return
    }
    Object.assign(store.currentProject.settings, { ...form })
    connectionSuccess.value = true
    store.addToast('Рекламный аккаунт Яндекс.Директ успешно привязан', 'success')
  } finally {
    isVerifying.value = false
  }
}

function onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    selectedFileName.value = file.name
  }
}

async function uploadMediaplan(): Promise<void> {
  isUploading.value = true
  try {
    await api.uploadMediaplan(store.activeProjectId, selectedFileName.value)
    store.currentProject.settings.mediaplanFile = selectedFileName.value
    store.addToast(`Медиаплан «${selectedFileName.value}» успешно загружен`, 'success')
  } finally {
    isUploading.value = false
  }
}
</script>