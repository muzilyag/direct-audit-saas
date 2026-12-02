<template>
  <div class="auth-page">
    <div class="auth-card relative">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <div class="brand-mark">
            <BarChart3 class="h-3.5 w-3.5" />
          </div>
          <div>
            <p class="text-[13px] font-semibold text-zinc-950">DirectAudit</p>
            <p class="text-[11px] text-zinc-500">Система аудита и оптимизации контекстной рекламы</p>
          </div>
        </div>

        <div ref="helpRef" class="relative">
          <button
            type="button"
            title="Справка и демо-учётные записи"
            class="btn btn-secondary btn-sm mono-code"
            @click="showHelp = !showHelp"
          >
            [?]
          </button>

          <Transition name="fade">
            <div
              v-if="showHelp"
              class="popover-panel absolute right-0 z-20 mt-1.5 w-72 p-3"
            >
              <div class="mb-2 flex items-center justify-between border-b border-zinc-200 pb-1.5">
                <span class="text-xs font-semibold text-zinc-900">Демо-учётные записи</span>
                <button type="button" class="btn-icon -mr-1" @click="showHelp = false">
                  <X class="h-3.5 w-3.5" />
                </button>
              </div>
              <div class="space-y-1.5 text-xs">
                <button
                  type="button"
                  class="w-full rounded border border-zinc-200 bg-zinc-50 p-2 text-left transition hover:border-zinc-400 hover:bg-zinc-100"
                  @click="fillCredentials('contextologist')"
                >
                  <p class="font-semibold text-zinc-900">Контекстолог (Тестов И.В.)</p>
                  <p class="mt-0.5 text-zinc-600">
                    Логин: <code class="mono-code font-semibold text-zinc-950">testov_iv</code> ·
                    Пароль: <code class="mono-code font-semibold text-zinc-950">1234</code>
                  </p>
                </button>
                <button
                  type="button"
                  class="w-full rounded border border-zinc-200 bg-zinc-50 p-2 text-left transition hover:border-zinc-400 hover:bg-zinc-100"
                  @click="fillCredentials('admin')"
                >
                  <p class="font-semibold text-zinc-900">Администратор (Соколов А.Н.)</p>
                  <p class="mt-0.5 text-zinc-600">
                    Логин: <code class="mono-code font-semibold text-zinc-950">sokolov_an</code> ·
                    Пароль: <code class="mono-code font-semibold text-zinc-950">admin</code>
                  </p>
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <div class="mt-5 border-t border-zinc-200 pt-4">
        <h1 class="text-[15px] font-semibold tracking-tight text-zinc-950">
          Авторизация в системе
        </h1>
      </div>

      <form class="mt-4 space-y-3.5" @submit.prevent="handleLogin">
        <div>
          <label for="login-input" class="field-label">Логин</label>
          <input
            id="login-input"
            v-model="login"
            type="text"
            autocomplete="username"
            placeholder="Введите логин"
            class="field-input field-input-lg"
            :class="{ 'field-input--error': Boolean(authError) }"
            @input="authError = ''"
          />
        </div>

        <div>
          <label for="password-input" class="field-label">Пароль</label>
          <SecretInput
            id="password-input"
            v-model="password"
            autocomplete="current-password"
            placeholder="Введите пароль"
            :input-class="['field-input field-input-lg', { 'field-input--error': Boolean(authError) }]"
            @input="authError = ''"
          />
        </div>

        <Transition name="fade">
          <div v-if="authError" role="alert" class="alert-box alert-box--err">
            <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
            <span>{{ authError }}</span>
          </div>
        </Transition>

        <button
          type="submit"
          :disabled="isSubmitting"
          class="btn btn-primary btn-lg w-full"
        >
          <RefreshCw v-if="isSubmitting" class="h-3.5 w-3.5 animate-spin" />
          <span>Войти</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { BarChart3, AlertCircle, RefreshCw, X } from 'lucide-vue-next'
import { useAppStore } from '@/stores/appStore'
import { useClickOutside } from '@/composables/useDismiss'
import SecretInput from '@/components/SecretInput.vue'
import type { UserRole } from '@/types/models'

const store = useAppStore()

const login = ref('testov_iv')
const password = ref('1234')
const showHelp = ref(false)
const authError = ref('')
const isSubmitting = ref(false)
const helpRef = ref<HTMLElement | null>(null)

useClickOutside(helpRef, showHelp, () => {
  showHelp.value = false
})

function fillCredentials(role: UserRole): void {
  authError.value = ''
  if (role === 'contextologist') {
    login.value = 'testov_iv'
    password.value = '1234'
  } else {
    login.value = 'sokolov_an'
    password.value = 'admin'
  }
  showHelp.value = false
}

async function handleLogin(): Promise<void> {
  authError.value = ''
  isSubmitting.value = true
  try {
    const res = await store.login(login.value, password.value)
    if (!res.ok) {
      authError.value = res.error
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>