<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <tr
    :class="
      cn(
        'border-b border-border transition-colors hover:bg-secondary/40 data-[state=selected]:bg-secondary/60',
        props.class,
      )
    "
  >
    <slot />
  </tr>
</template>
