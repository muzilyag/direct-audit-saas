<template>
  <header class="topbar flex items-center justify-between gap-4">
    <div class="flex items-center gap-3.5 min-w-0">
      <div class="flex items-center gap-2 shrink-0">
        <div class="brand-mark">
          <BarChart3 class="h-3.5 w-3.5" />
        </div>
        <span class="text-[13px] font-semibold tracking-tight text-zinc-950">
          DirectAudit
        </span>
      </div>

      <div class="topbar-divider" />

      <div class="flex items-center gap-2 min-w-0">
        <label for="client-project-select" class="text-[11.5px] font-medium text-zinc-500 whitespace-nowrap">
          Проект клиента:
        </label>
        <select
          id="client-project-select"
          :value="store.activeProjectId"
          class="field-select w-auto min-w-[270px] font-medium"
          @change="onProjectChange"
        >
          <option v-for="proj in store.projectList" :key="proj.id" :value="proj.id">
            {{ proj.name }}
          </option>
        </select>
      </div>
    </div>

    <div class="flex items-center gap-2.5 shrink-0">
      <div ref="notifRef" class="relative">
        <button
          type="button"
          class="btn btn-secondary"
          @click="notificationsOpen = !notificationsOpen"
        >
          <Bell class="h-3.5 w-3.5 text-zinc-600" />
          <span>Уведомления</span>
          <span
            class="badge badge--inline tabular-nums"
            :class="store.criticalIssuesCount > 0 ? 'badge--err' : 'badge--ok'"
          >
            [{{ store.criticalIssuesCount }}]
          </span>
        </button>

        <Transition name="fade">
          <div
            v-if="notificationsOpen"
            class="popover-panel absolute right-0 mt-1.5 w-96 p-3 z-40"
          >
            <div class="mb-2 flex items-center justify-between border-b border-zinc-200 pb-2">
              <span class="text-xs font-semibold text-zinc-900">
                Критические проблемы ({{ store.criticalIssuesCount }})
              </span>
              <button
                type="button"
                class="text-[11.5px] font-medium text-zinc-600 underline underline-offset-2 hover:text-zinc-950"
                @click="goToAudit"
              >
                Открыть автоаудит
              </button>
            </div>
            <ul v-if="store.currentProject.analytics.criticalIssues.length > 0" class="space-y-1">
              <li
                v-for="issue in store.currentProject.analytics.criticalIssues"
                :key="issue.id"
              >
                <button
                  type="button"
                  class="flex w-full items-start gap-2 rounded p-2 text-left transition hover:bg-zinc-100"
                  @click="handleOpenIssue(issue)"
                >
                  <AlertCircle
                    class="mt-0.5 h-3.5 w-3.5 shrink-0"
                    :class="issue.severity === 'critical' ? 'text-red-600' : 'text-amber-600'"
                  />
                  <div class="min-w-0">
                    <p class="text-xs font-semibold text-zinc-900">{{ issue.type }}</p>
                    <p class="truncate text-[11px] text-zinc-500">{{ issue.target }}</p>
                  </div>
                </button>
              </li>
            </ul>
            <p v-else class="py-2 text-xs text-emerald-700">
              Критических проблем по проекту не обнаружено.
            </p>
          </div>
        </Transition>
      </div>

      <div class="topbar-divider" />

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
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { BarChart3, Bell, LogOut, AlertCircle } from 'lucide-vue-next'
import { useAppStore } from '@/stores/appStore'
import { useClickOutside } from '@/composables/useDismiss'
import type { CriticalIssue } from '@/types/models'

const store = useAppStore()
const notificationsOpen = ref(false)
const notifRef = ref<HTMLElement | null>(null)

const closeNotifications = (): void => {
  notificationsOpen.value = false
}

useClickOutside(notifRef, notificationsOpen, closeNotifications)

function onProjectChange(event: Event): void {
  const target = event.target as HTMLSelectElement
  store.setProject(target.value)
  closeNotifications()
}

function goToAudit(): void {
  closeNotifications()
  store.setRoute('audit')
}

function handleOpenIssue(issue: CriticalIssue): void {
  closeNotifications()
  store.openIssue(issue)
}
</script>