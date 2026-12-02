import { onMounted, onBeforeUnmount, type Ref } from 'vue'

export function useEscapeKey(onEscape: () => void): void {
  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      onEscape()
    }
  }

  onMounted(() => document.addEventListener('keydown', handleKeydown))
  onBeforeUnmount(() => document.removeEventListener('keydown', handleKeydown))
}

export function useClickOutside(
  targetRef: Ref<HTMLElement | null>,
  isOpen: Ref<boolean>,
  onClose: () => void
): void {
  const handleMousedown = (event: MouseEvent) => {
    if (
      isOpen.value &&
      targetRef.value &&
      event.target instanceof Node &&
      !targetRef.value.contains(event.target)
    ) {
      onClose()
    }
  }

  onMounted(() => document.addEventListener('mousedown', handleMousedown))
  onBeforeUnmount(() => document.removeEventListener('mousedown', handleMousedown))

  useEscapeKey(() => {
    if (isOpen.value) {
      onClose()
    }
  })
}