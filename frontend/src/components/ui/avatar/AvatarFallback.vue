<script setup lang="ts">
import { AvatarFallback, type AvatarFallbackProps } from 'reka-ui'
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<
  AvatarFallbackProps & { class?: HTMLAttributes['class'] }
>()
</script>

<template>
  <AvatarFallback
    v-bind="props"
    :class="cn('flex size-full items-center justify-center', props.class)"
  >
    <slot />
  </AvatarFallback>
</template>
