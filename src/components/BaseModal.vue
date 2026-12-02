<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div
      :role="role"
      aria-modal="true"
      class="modal-panel"
      :class="[maxWidthClass, { 'modal-panel--error': variant === 'error' }]"
    >
      <div
        class="modal-header"
        :class="{
          'modal-header--error': variant === 'error',
          'items-start': Boolean(subtitle)
        }"
      >
        <div class="flex items-center gap-2 min-w-0">
          <slot name="icon" />
          <div class="min-w-0">
            <h3
              :class="
                variant === 'error'
                  ? 'text-[13px] font-semibold text-red-900'
                  : 'section-title'
              "
            >
              {{ title }}
            </h3>
            <p v-if="subtitle" class="mt-0.5 text-[11.5px] text-zinc-500">
              {{ subtitle }}
            </p>
          </div>
        </div>

        <button type="button" aria-label="Закрыть" class="btn-icon shrink-0" @click="emit('close')">
          <X class="h-4 w-4" :class="{ 'text-red-700': variant === 'error' }" />
        </button>
      </div>

      <component :is="asForm ? 'form' : 'div'" @submit.prevent="handleSubmit">
        <div class="modal-body" :class="bodyClass">
          <slot />
        </div>
        <div v-if="$slots.footer" class="modal-footer">
          <slot name="footer" />
        </div>
      </component>
    </div>
  </div>
</template>

<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { useEscapeKey } from '@/composables/useDismiss'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    maxWidthClass?: string
    bodyClass?: string
    variant?: 'default' | 'error'
    role?: string
    asForm?: boolean
  }>(),
  {
    maxWidthClass: 'max-w-lg',
    bodyClass: '',
    variant: 'default',
    role: 'dialog',
    asForm: false
  }
)

const emit = defineEmits<{
  close: []
  submit: []
}>()

function handleSubmit(): void {
  if (props.asForm) {
    emit('submit')
  }
}

useEscapeKey(() => emit('close'))
</script>