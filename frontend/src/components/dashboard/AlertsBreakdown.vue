<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { VisSingleContainer, VisDonut } from '@unovis/vue'
import type { AlertBreakdownItem, AlertType } from '@/types'

interface Props {
  data: AlertBreakdownItem[]
}

const props = defineProps<Props>()
const { t } = useI18n()

const labelKeys: Record<AlertType, string> = {
  nda_leak: 'NDA',
  secret_leak: 'donut.secretLeak',
  toxic: 'donut.toxic',
  conflict: 'donut.conflict',
  burnout: 'donut.burnout',
  praise: 'donut.praise',
  decision: 'donut.decision',
}

const colors: Record<AlertType, string> = {
  nda_leak: 'var(--color-chart-5)',
  secret_leak: 'var(--color-warning)',
  toxic: 'var(--color-chart-2)',
  conflict: 'var(--color-destructive)',
  burnout: 'var(--color-chart-4)',
  praise: 'var(--color-chart-3)',
  decision: 'var(--color-chart-1)',
}

interface Datum {
  type: AlertType
  count: number
}

const series = computed<Datum[]>(() => props.data)
const value = (d: Datum) => d.count
const total = computed(() => props.data.reduce((s, d) => s + d.count, 0))

const palette = computed(() => series.value.map((d) => colors[d.type]))
</script>

<template>
  <div class="relative">
    <VisSingleContainer :data="series" :height="220">
      <VisDonut
        :value="value"
        :colors="palette"
        :arcWidth="14"
        :padAngle="0.025"
        :cornerRadius="6"
        :centralLabel="String(total)"
        :centralSubLabel="t('donut.incidents')"
      />
    </VisSingleContainer>

    <div class="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-3 text-xs">
      <div
        v-for="d in series"
        :key="d.type"
        class="flex items-center gap-2 text-muted-foreground"
      >
        <span
          class="size-2 rounded-full"
          :style="{ background: colors[d.type] }"
        />
        <span class="flex-1 truncate">{{ labelKeys[d.type] === 'NDA' ? 'NDA' : t(labelKeys[d.type]) }}</span>
        <span class="text-foreground tabular">{{ d.count }}</span>
      </div>
    </div>
  </div>
</template>

<style>
.vis-donut-central-label {
  font-family: var(--font-sans);
  font-size: 26px;
  font-weight: 600;
  fill: var(--color-foreground);
}

.vis-donut-central-sub-label {
  font-family: var(--font-sans);
  font-size: 11px;
  fill: var(--color-muted-foreground);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
</style>
