<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    :class="
      cn(
        'overflow-y-auto overflow-x-hidden scrollbar-thin',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>
