<template>
  <aside class="sidebar flex flex-col">
    <p class="sidebar-section-label">Навигация</p>

    <nav class="space-y-0.5">
      <button
        v-for="item in navItems"
        :key="item.id"
        type="button"
        class="sidebar-link"
        :class="{ 'is-active': store.activeRoute === item.id }"
        @click="store.setRoute(item.id)"
      >
        <span class="flex items-center gap-2.5 min-w-0">
          <component :is="item.icon" class="sidebar-icon h-4 w-4 shrink-0" />
          <span class="truncate">{{ item.label }}</span>
        </span>

        <span
          v-if="item.badgeCount && item.badgeCount > 0"
          class="badge badge--inline tabular-nums"
          :class="item.badgeTone === 'err' ? 'badge--err' : 'badge--warn'"
        >
          {{ item.badgeCount }}
        </span>
      </button>
    </nav>

    <div class="sidebar-footer">
      <div class="flex items-center gap-2">
        <span class="status-dot status-dot--ok"></span>
        <span class="text-[11.5px] font-semibold text-zinc-900">API Яндекс.Директ</span>
      </div>
      <p class="mt-1 truncate text-[11px] text-zinc-500">
        Аккаунт: <span class="mono-code text-zinc-800">{{ store.currentProject.settings.directLogin }}</span>
      </p>
      <p class="mt-0.5 text-[10.5px] text-zinc-400 tabular-nums">
        {{ store.currentProject.updatedAt }}
      </p>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import { BarChart3, ShieldAlert, Sparkles, Settings } from 'lucide-vue-next'
import { useAppStore } from '@/stores/appStore'
import type { ContextologistRoute } from '@/types/models'

interface NavItem {
  id: ContextologistRoute
  label: string
  icon: Component
  badgeCount?: number
  badgeTone?: 'err' | 'warn'
}

const store = useAppStore()

const navItems = computed<NavItem[]>(() => [
  {
    id: 'analytics',
    label: 'Аналитика (Сводка)',
    icon: BarChart3
  },
  {
    id: 'audit',
    label: 'Автоаудит объявлений',
    icon: ShieldAlert,
    badgeCount: store.errorAdsCount,
    badgeTone: 'err'
  },
  {
    id: 'advisor',
    label: 'Советник (Рекомендации)',
    icon: Sparkles,
    badgeCount: store.pendingRecsCount,
    badgeTone: 'warn'
  },
  {
    id: 'settings',
    label: 'Настройки проекта',
    icon: Settings
  }
])
</script>