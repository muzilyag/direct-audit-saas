<template>
  <div class="relative">
    <input
      :id="id"
      v-model="model"
      :type="visible ? 'text' : 'password'"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      class="pr-9"
      :class="inputClass"
      @input="emit('input')"
    />
    <button
      type="button"
      :aria-label="visible ? 'Скрыть значение' : 'Показать значение'"
      class="btn-icon absolute right-1 top-1/2 -translate-y-1/2"
      @click="visible = !visible"
    >
      <EyeOff v-if="visible" class="h-3.5 w-3.5" />
      <Eye v-else class="h-3.5 w-3.5" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'

const model = defineModel<string>({ required: true })

defineProps<{
  id?: string
  placeholder?: string
  autocomplete?: string
  inputClass?: string | Record<string, boolean> | Array<string | Record<string, boolean>>
}>()

const emit = defineEmits<{
  input: []
}>()

const visible = ref(false)
</script>