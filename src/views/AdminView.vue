<template>
  <div class="app-frame">
    <header class="topbar flex items-center justify-between gap-4">
      <div class="flex items-center gap-2.5">
        <div class="brand-mark">
          <ShieldCheck class="h-3.5 w-3.5" />
        </div>
        <span class="text-[13px] font-semibold tracking-tight text-zinc-950">
          Система аудита контекстной рекламы — Панель администратора
        </span>
      </div>

      <div class="flex items-center gap-3">
        <div class="flex items-center gap-2">
          <div class="user-avatar">{{ store.userInitials }}</div>
          <span class="text-xs font-semibold text-zinc-900 whitespace-nowrap">
            {{ store.currentUser?.fullName }} ({{ store.currentUser?.roleLabel }})
          </span>
        </div>

        <button type="button" class="btn btn-secondary" @click="store.logout()">
          <LogOut class="h-3.5 w-3.5" />
          <span>Выйти</span>
        </button>
      </div>
    </header>

    <main class="main-canvas">
      <div class="space-y-3.5">
        <h1 class="page-title">
          Управление учётными записями и мониторинг работоспособности узлов
        </h1>

        <section class="surface-card overflow-hidden">
          <div class="surface-card-header flex-wrap">
            <h2 class="section-title">
              Управление учётными записями пользователей и логинами клиентов
            </h2>

            <div class="relative w-60">
              <Search
                class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
              />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Логин или ФИО"
                class="field-input pl-8"
              />
            </div>
          </div>

          <div class="border-b border-zinc-200 bg-zinc-50/70 px-4 py-2.5">
            <div class="flex flex-wrap items-center gap-2.5">
              <label for="admin-client-login" class="text-[11.5px] font-semibold text-zinc-600 whitespace-nowrap">
                Логин клиента:
              </label>

              <input
                id="admin-client-login"
                v-model="clientLogin"
                type="text"
                placeholder="Например: lipetsk_okna_01"
                class="field-input mono-code w-64"
                :class="{ 'field-input--error': Boolean(clientLoginError) }"
                @keyup.enter="addAccount"
              />

              <button
                type="button"
                :disabled="Boolean(clientLoginError) || !clientLogin.trim()"
                class="btn btn-primary"
                @click="addAccount"
              >
                <UserPlus class="h-3.5 w-3.5" />
                <span>+ Добавить учётную запись</span>
              </button>

              <span v-if="clientLoginError" class="badge badge--err">
                <AlertCircle class="h-3 w-3" />
                {{ clientLoginError }}
              </span>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="data-table">
              <thead>
                <tr>
                  <th class="w-12">Ид</th>
                  <th>Логин</th>
                  <th>ФИО / Клиент</th>
                  <th>Роль</th>
                  <th>Назначенные проекты (Аккаунты Директ)</th>
                  <th class="w-32">Статус</th>
                  <th class="w-52 text-right">Действие</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in filteredUsers" :key="user.id">
                  <td class="font-semibold text-zinc-900 tabular-nums">{{ user.id }}</td>
                  <td class="mono-code font-semibold text-zinc-950">{{ user.login }}</td>
                  <td class="font-medium text-zinc-900">{{ user.fullName }}</td>
                  <td>{{ user.role }}</td>
                  <td class="mono-code text-zinc-600">{{ user.assignedProjects }}</td>
                  <td>
                    <span
                      class="badge"
                      :class="user.status === 'Активен' ? 'badge--ok' : 'badge--err'"
                    >
                      <span
                        class="status-dot"
                        :class="user.status === 'Активен' ? 'status-dot--ok' : 'status-dot--err'"
                      ></span>
                      {{ user.status }}
                    </span>
                  </td>
                  <td>
                    <div class="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        class="btn btn-secondary btn-sm"
                        @click="startEditUser(user)"
                      >
                        <Edit3 class="h-3 w-3" />
                        <span>Редактировать</span>
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm"
                        :class="user.status === 'Активен' ? 'btn-danger' : 'btn-secondary'"
                        @click="store.toggleAdminUserStatus(user.id)"
                      >
                        <Lock v-if="user.status === 'Активен'" class="h-3 w-3" />
                        <Unlock v-else class="h-3 w-3" />
                        <span>{{ user.status === 'Активен' ? 'Заблокировать' : 'Разблокировать' }}</span>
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
              <Server class="h-4 w-4 text-zinc-600" />
              <h2 class="section-title">Контроль работоспособности узлов системы</h2>
            </div>

            <button
              type="button"
              :disabled="isPinging"
              class="btn btn-secondary btn-sm"
              @click="refreshNodes"
            >
              <RefreshCw class="h-3 w-3" :class="{ 'animate-spin': isPinging }" />
              <span>Обновить статус узлов</span>
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Узел / Модуль системы</th>
                  <th class="w-48">Статус соединения</th>
                  <th class="w-32">Время отклика</th>
                  <th class="w-44 text-right">Последняя проверка</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="node in store.systemNodes" :key="node.id">
                  <td class="font-medium text-zinc-900">
                    <div class="flex items-center gap-2">
                      <span class="status-dot status-dot--ok"></span>
                      <span>{{ node.name }}</span>
                    </div>
                  </td>
                  <td>
                    <span class="badge badge--ok">
                      <CheckCircle2 class="h-3 w-3" />
                      {{ node.status }}
                    </span>
                  </td>
                  <td class="font-semibold text-zinc-900 tabular-nums">
                    {{ node.latencyMs }} мс
                  </td>
                  <td class="text-right text-zinc-500 tabular-nums">
                    {{ node.lastChecked }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>

    <BaseModal
      v-if="editingUser"
      :title="`Редактирование учётной записи (${editingUser.login})`"
      max-width-class="max-w-md"
      body-class="space-y-3"
      as-form
      @close="editingUser = null"
      @submit="saveEditUser"
    >
      <div>
        <label class="field-label">ФИО / Клиент</label>
        <input v-model="editingUser.fullName" type="text" required class="field-input" />
      </div>
      <div>
        <label class="field-label">Назначенные проекты (Аккаунты Директ)</label>
        <input
          v-model="editingUser.assignedProjects"
          type="text"
          required
          class="field-input mono-code"
        />
      </div>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="editingUser = null">
          Отмена
        </button>
        <button type="submit" class="btn btn-primary">
          Сохранить
        </button>
      </template>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  ShieldCheck,
  LogOut,
  Search,
  AlertCircle,
  UserPlus,
  Edit3,
  Lock,
  Unlock,
  Server,
  RefreshCw,
  CheckCircle2
} from 'lucide-vue-next'
import { useAppStore } from '@/stores/appStore'
import BaseModal from '@/components/BaseModal.vue'
import type { AdminUser } from '@/types/models'

const store = useAppStore()

const searchQuery = ref('')
const clientLogin = ref('')
const isPinging = ref(false)
const editingUser = ref<AdminUser | null>(null)

const LOGIN_REGEX = /^[a-zA-Z0-9_-]+$/

const isClientLoginInvalid = computed(() => {
  const val = clientLogin.value.trim()
  if (!val) return false
  return !LOGIN_REGEX.test(val)
})

const isClientLoginDuplicate = computed(() => {
  const val = clientLogin.value.trim().toLowerCase()
  if (!val) return false
  return store.adminUsers.some((u) => u.login.toLowerCase() === val)
})

const clientLoginError = computed<string>(() => {
  if (isClientLoginInvalid.value) return 'Ошибка данных: некорректный логин'
  if (isClientLoginDuplicate.value) return 'Ошибка данных: логин уже существует'
  return ''
})

const filteredUsers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return store.adminUsers
  return store.adminUsers.filter(
    (u) =>
      u.login.toLowerCase().includes(q) ||
      u.fullName.toLowerCase().includes(q) ||
      u.assignedProjects.toLowerCase().includes(q)
  )
})

function addAccount(): void {
  const login = clientLogin.value.trim()
  if (!login || clientLoginError.value) return
  store.addAdminUser({
    login,
    fullName: `Клиент (${login})`,
    role: 'Контекстолог',
    assignedProjects: `${login}_direct`
  })
  clientLogin.value = ''
}

function startEditUser(user: AdminUser): void {
  editingUser.value = { ...user }
}

function saveEditUser(): void {
  if (!editingUser.value) return
  store.updateAdminUser(editingUser.value.id, {
    fullName: editingUser.value.fullName,
    assignedProjects: editingUser.value.assignedProjects
  })
  editingUser.value = null
}

async function refreshNodes(): Promise<void> {
  isPinging.value = true
  try {
    await store.refreshSystemNodes()
  } finally {
    isPinging.value = false
  }
}
</script>