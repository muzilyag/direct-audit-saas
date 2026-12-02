<template>
  <div class="app-shell">
    <AuthView v-if="!store.currentUser" />

    <AdminView v-else-if="store.currentUser.role === 'admin'" />

    <div v-else class="app-frame">
      <TopBarPanel />
      <div class="flex flex-1 min-h-0">
        <SidebarPanel />
        <main class="main-canvas">
          <AnalyticsView v-if="store.activeRoute === 'analytics'" />
          <AuditView v-else-if="store.activeRoute === 'audit'" />
          <AdvisorView v-else-if="store.activeRoute === 'advisor'" />
          <SettingsView v-else-if="store.activeRoute === 'settings'" />
        </main>
      </div>
    </div>

    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      <TransitionGroup name="modal">
        <div
          v-for="toast in store.toasts"
          :key="toast.id"
          class="toast-item"
          :class="`toast-item--${toast.type}`"
        >
          <CheckCircle2
            v-if="toast.type === 'success'"
            class="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
          />
          <AlertTriangle
            v-else-if="toast.type === 'warning'"
            class="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
          />
          <AlertCircle
            v-else-if="toast.type === 'error'"
            class="mt-0.5 h-4 w-4 shrink-0 text-red-600"
          />
          <Info v-else class="mt-0.5 h-4 w-4 shrink-0 text-zinc-700" />

          <p class="text-xs font-medium leading-snug text-zinc-800">{{ toast.message }}</p>
          <button
            type="button"
            aria-label="Закрыть уведомление"
            class="btn-icon ml-auto -mr-1 -mt-1"
            @click="store.removeToast(toast.id)"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-vue-next'
import { useAppStore } from '@/stores/appStore'
import AuthView from '@/views/AuthView.vue'
import AdminView from '@/views/AdminView.vue'
import TopBarPanel from '@/layout/TopBarPanel.vue'
import SidebarPanel from '@/layout/SidebarPanel.vue'
import AnalyticsView from '@/views/AnalyticsView.vue'
import AuditView from '@/views/AuditView.vue'
import AdvisorView from '@/views/AdvisorView.vue'
import SettingsView from '@/views/SettingsView.vue'

const store = useAppStore()
</script>