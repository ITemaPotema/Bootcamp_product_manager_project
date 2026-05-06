<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{
  for?: string
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <label
    :for="props.for"
    :class="
      cn(
        'text-xs font-medium uppercase tracking-wider text-muted-foreground/90',
        props.class,
      )
    "
  >
    <slot />
  </label>
</template>
