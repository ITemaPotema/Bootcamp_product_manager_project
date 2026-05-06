<script setup lang="ts">
import { computed } from 'vue'
import { ArrowDownRight, ArrowUpRight } from 'lucide-vue-next'
import { VisXYContainer, VisArea, VisLine } from '@unovis/vue'

import { Card } from '@/components/ui/card'
import { cn, formatDelta, formatNumber } from '@/lib/utils'

interface Props {
  label: string
  value: number
  delta: number
  spark: number[]
  unit?: string
  hint?: string
  tone?: 'primary' | 'accent' | 'success' | 'warning' | 'danger'
  invertDelta?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  tone: 'primary',
  invertDelta: false,
})

const sparkData = computed(() =>
  props.spark.map((value, i) => ({ index: i, value })),
)

const x = (d: { index: number }) => d.index
const y = (d: { value: number }) => d.value

const positive = computed(() =>
  props.invertDelta ? props.delta < 0 : props.delta >= 0,
)

const toneColor = computed(() => {
  switch (props.tone) {
    case 'accent':
      return 'var(--color-chart-2)'
    case 'success':
      return 'var(--color-success)'
    case 'warning':
      return 'var(--color-warning)'
    case 'danger':
      return 'var(--color-destructive)'
    default:
      return 'var(--color-primary)'
  }
})
</script>

<template>
  <Card class="p-4 sm:p-5 group hover:border-border/80">
    <div class="flex items-start justify-between flex-wrap gap-2 sm:gap-3 mb-3 sm:mb-4">
      <div class="space-y-1 min-w-0">
        <p class="text-[10px] sm:text-xs uppercase tracking-wider text-muted-foreground/80 truncate">
          {{ label }}
        </p>
        <div class="flex items-baseline gap-1.5">
          <span
            class="text-[22px] sm:text-[28px] font-semibold tracking-tight tabular leading-none"
          >
            {{ formatNumber(value) }}
          </span>
          <span
            v-if="unit"
            class="text-xs text-muted-foreground tabular"
          >
            {{ unit }}
          </span>
        </div>
      </div>
      <span
        :class="
          cn(
            'inline-flex items-center gap-1 text-[10px] sm:text-xs font-medium px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full tabular shrink-0',
            positive
              ? 'bg-success/15 text-success'
              : 'bg-destructive/15 text-destructive',
          )
        "
      >
        <component
          :is="positive ? ArrowUpRight : ArrowDownRight"
          class="size-3"
        />
        {{ formatDelta(delta) }}
      </span>
    </div>

    <div class="h-12 -mx-1">
      <VisXYContainer
        :data="sparkData"
        :height="48"
        :margin="{ top: 4, bottom: 0, left: 0, right: 0 }"
      >
        <VisArea
          :x="x"
          :y="y"
          :color="toneColor"
          :opacity="0.18"
          :curveType="'basis'"
        />
        <VisLine
          :x="x"
          :y="y"
          :color="toneColor"
          :lineWidth="1.6"
          :curveType="'basis'"
        />
      </VisXYContainer>
    </div>

    <p
      v-if="hint"
      class="mt-2 text-[11px] text-muted-foreground/70 leading-snug"
    >
      {{ hint }}
    </p>
  </Card>
</template>
