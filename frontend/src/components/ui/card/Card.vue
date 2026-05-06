<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div
    :class="
      cn(
        'group/card relative overflow-hidden rounded-xl border border-border bg-card/60 backdrop-blur-sm shadow-[0_1px_0_0_oklch(1_0_0_/_4%)_inset,0_24px_60px_-30px_oklch(0_0_0_/_60%)] transition-colors duration-300',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>
