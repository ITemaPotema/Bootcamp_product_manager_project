<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { HeatmapCell } from '@/types'

interface Props {
  cells: HeatmapCell[]
}

const props = defineProps<Props>()
const { t } = useI18n()

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const hours = Array.from({ length: 24 }, (_, i) => i)

const max = computed(() =>
  Math.max(1, ...props.cells.map((c) => c.value)),
)

const grid = computed(() => {
  const map = new Map<string, number>()
  for (const c of props.cells) {
    map.set(`${c.day}_${c.hour}`, c.value)
  }
  return days.map((_, day) =>
    hours.map((hour) => ({
      day,
      hour,
      value: map.get(`${day}_${hour}`) ?? 0,
    })),
  )
})

function intensity(value: number) {
  return value === 0 ? 0 : 0.12 + (value / max.value) * 0.78
}

function tone(value: number) {
  if (value === 0) return 'oklch(1 0 0 / 4%)'
  return `oklch(0.78 0.16 200 / ${intensity(value).toFixed(3)})`
}
</script>

<template>
  <div class="relative -mx-2 sm:mx-0 overflow-x-auto scrollbar-thin">
    <div class="grid grid-cols-[28px_1fr] gap-2 min-w-[480px] px-2 sm:px-0 sm:min-w-0">
      <div class="flex flex-col gap-1 pt-5">
        <div
          v-for="d in days"
          :key="d"
          class="h-5 text-[10px] text-muted-foreground/80 tabular flex items-center"
        >
          {{ d }}
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <div class="grid grid-cols-24 gap-1 mb-1 ml-0.5">
          <span
            v-for="h in hours"
            :key="h"
            class="text-[9px] text-muted-foreground/60 tabular text-center"
          >
            {{ h % 3 === 0 ? h : '' }}
          </span>
        </div>

        <div
          v-for="(row, i) in grid"
          :key="i"
          class="grid grid-cols-24 gap-1"
        >
          <div
            v-for="cell in row"
            :key="`${cell.day}_${cell.hour}`"
            class="h-5 rounded-sm transition-transform duration-200 hover:scale-[1.6] hover:ring-1 hover:ring-primary/60"
            :style="{ background: tone(cell.value) }"
            :title="`${days[cell.day]} ${cell.hour}:00 — ${cell.value}`"
          />
        </div>
      </div>
    </div>
    <div class="flex items-center gap-2 mt-3 text-[11px] text-muted-foreground">
      <span>{{ t('common.less') }}</span>
      <span class="flex gap-0.5">
        <span
          v-for="step in [0, 0.25, 0.5, 0.75, 1]"
          :key="step"
          class="h-2.5 w-3 rounded-sm"
          :style="{
            background:
              step === 0
                ? 'oklch(1 0 0 / 4%)'
                : `oklch(0.78 0.16 200 / ${0.12 + step * 0.78})`,
          }"
        />
      </span>
      <span>{{ t('common.more') }}</span>
    </div>
  </div>
</template>

<style scoped>
.grid-cols-24 {
  grid-template-columns: repeat(24, minmax(0, 1fr));
}
</style>
