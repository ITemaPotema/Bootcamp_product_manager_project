<script setup lang="ts">
import { AvatarRoot, type AvatarRootProps } from 'reka-ui'
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<
  AvatarRootProps & {
    class?: HTMLAttributes['class']
    size?: 'sm' | 'md' | 'lg'
  }
>()

const sizeMap = {
  sm: 'size-7 text-[10px]',
  md: 'size-9 text-xs',
  lg: 'size-12 text-sm',
} as const
</script>

<template>
  <AvatarRoot
    v-bind="$attrs"
    :class="
      cn(
        'relative inline-flex shrink-0 overflow-hidden rounded-full bg-muted text-muted-foreground items-center justify-center font-medium',
        sizeMap[props.size ?? 'md'],
        props.class,
      )
    "
  >
    <slot />
  </AvatarRoot>
</template>
