<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'
import { ChevronDown } from 'lucide-vue-next'

const props = defineProps<{
  modelValue: string
  class?: HTMLAttributes['class']
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()
</script>

<template>
  <div class="relative">
    <select
      :value="props.modelValue"
      @change="
        emit(
          'update:modelValue',
          ($event.target as HTMLSelectElement).value,
        )
      "
      :class="
        cn(
          'flex h-10 w-full appearance-none rounded-md border border-border bg-card/40 px-3 pr-9 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/60 focus:border-transparent transition disabled:cursor-not-allowed disabled:opacity-50',
          props.class,
        )
      "
    >
      <slot />
    </select>
    <ChevronDown
      class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
    />
  </div>
</template>

<style scoped>
select option {
  background: var(--color-card);
  color: var(--color-foreground);
}
</style>
