<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-3 sm:gap-4 mb-6">
    <div class="space-y-1 min-w-0">
      <p
        v-if="eyebrow"
        class="text-[11px] uppercase tracking-[0.18em] text-muted-foreground/80"
      >
        {{ eyebrow }}
      </p>
      <h1 class="text-xl sm:text-2xl font-semibold tracking-tight">
        {{ title }}
      </h1>
      <p
        v-if="description"
        class="text-xs sm:text-sm text-muted-foreground max-w-2xl"
      >
        {{ description }}
      </p>
    </div>
    <div class="flex items-center flex-wrap gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
