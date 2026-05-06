<script setup lang="ts">
import { AvatarImage, type AvatarImageProps } from 'reka-ui'
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<AvatarImageProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <AvatarImage
    v-bind="props"
    :class="cn('aspect-square size-full object-cover', props.class)"
  />
</template>
