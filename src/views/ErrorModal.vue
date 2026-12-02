<template>
  <BaseModal
    title="Сообщение об ошибке"
    variant="error"
    role="alertdialog"
    max-width-class="max-w-md"
    @close="emit('close')"
  >
    <template #icon>
      <AlertCircle class="h-4 w-4 text-red-600" />
    </template>

    <p class="text-xs leading-relaxed text-zinc-800">{{ message }}</p>

    <template #footer>
      <button type="button" class="btn btn-danger-solid" @click="emit('close')">
        Закрыть
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { AlertCircle } from 'lucide-vue-next'
import BaseModal from '@/components/BaseModal.vue'

withDefaults(
  defineProps<{
    message?: string
  }>(),
  {
    message:
      'Ошибка привязки рекламного аккаунта. Переданный OAuth-токен недействителен или файл карты сайта (sitemap.xml) недоступен по указанному адресу. Проверьте введённые данные и повторите попытку.'
  }
)

const emit = defineEmits<{
  close: []
}>()
</script>