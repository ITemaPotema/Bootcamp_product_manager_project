<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{
  modelValue?: string | number
  class?: HTMLAttributes['class']
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
}>()
</script>

<template>
  <input
    :value="props.modelValue"
    @input="
      emit(
        'update:modelValue',
        ($event.target as HTMLInputElement).value,
      )
    "
    :class="
      cn(
        'flex h-10 w-full rounded-md border border-border bg-card/40 px-3 py-2 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/60 focus:border-transparent transition disabled:cursor-not-allowed disabled:opacity-50',
        props.class,
      )
    "
  />
</template>
