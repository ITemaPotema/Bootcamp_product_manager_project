<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  VisXYContainer,
  VisArea,
  VisLine,
  VisAxis,
  VisCrosshair,
  VisTooltip,
} from '@unovis/vue'

import type { Period, SentimentPoint } from '@/types'

interface Props {
  data: SentimentPoint[]
  period?: Period
}

const props = withDefaults(defineProps<Props>(), {
  period: '30d',
})
const { t, locale } = useI18n()

interface Datum {
  index: number
  date: string
  positive: number
  negative: number
  score: number
}

const series = computed<Datum[]>(() =>
  props.data.map((d, i) => ({
    index: i,
    date: d.date,
    positive: d.positive,
    negative: -d.negative,
    score: d.score,
  })),
)

const x = (d: Datum) => d.index
const yPositive = (d: Datum) => d.positive
const yNegative = (d: Datum) => d.negative
const yScore = (d: Datum) => d.score

const xTickFormat = (i: number) => {
  const point = series.value[Math.round(i)]
  if (!point) return ''
  const date = new Date(point.date)
  if (props.period === '24h') {
    return `${String(date.getHours()).padStart(2, '0')}:00`
  }
  if (props.period === '90d') {
    return date.toLocaleDateString(locale.value, { day: '2-digit', month: 'short' })
  }
  return date.toLocaleDateString(locale.value, { day: '2-digit', month: 'short' })
}

const xTickCount = computed(() => {
  if (props.period === '24h') return 8
  if (props.period === '7d') return 7
  if (props.period === '30d') return 6
  return 9
})

const yTickFormat = (v: number) => `${Math.abs(Math.round(v))}`

const tooltipTemplate = (d: Datum) => {
  const dt = new Date(d.date)
  const date =
    props.period === '24h'
      ? dt.toLocaleString(locale.value, {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })
      : dt.toLocaleDateString(locale.value, {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
  return `
    <div class="vis-tooltip-card">
      <div class="vis-tooltip-date">${date}</div>
      <div class="vis-tooltip-row"><span class="dot" style="background:var(--color-chart-3)"></span>${t('chart.positive')} <b>${d.positive}%</b></div>
      <div class="vis-tooltip-row"><span class="dot" style="background:var(--color-chart-5)"></span>${t('chart.negative')} <b>${Math.abs(d.negative)}%</b></div>
      <div class="vis-tooltip-row"><span class="dot" style="background:var(--color-chart-1)"></span>Score <b>${d.score}</b></div>
    </div>
  `
}

const triggers = computed(() => ({
  ['.vis-area']: tooltipTemplate,
  ['.vis-line']: tooltipTemplate,
}))
</script>

<template>
  <div class="relative w-full">
    <VisXYContainer
      :data="series"
      :height="300"
      :margin="{ top: 12, bottom: 28, left: 36, right: 12 }"
    >
      <VisArea
        :x="x"
        :y="yPositive"
        color="var(--color-chart-3)"
        :opacity="0.22"
        :curveType="'monotoneX'"
      />
      <VisArea
        :x="x"
        :y="yNegative"
        color="var(--color-chart-5)"
        :opacity="0.18"
        :curveType="'monotoneX'"
      />
      <VisLine
        :x="x"
        :y="yScore"
        color="var(--color-chart-1)"
        :lineWidth="2"
        :curveType="'monotoneX'"
      />
      <VisAxis
        type="x"
        :tickFormat="xTickFormat"
        :numTicks="xTickCount"
        :gridLine="false"
      />
      <VisAxis
        type="y"
        :tickFormat="yTickFormat"
        :numTicks="5"
      />
      <VisCrosshair :template="tooltipTemplate" />
      <VisTooltip :triggers="triggers" />
    </VisXYContainer>
  </div>
</template>

<style>
.vis-axis-tick-label,
.vis-axis-grid-line {
  color: var(--color-muted-foreground);
  fill: var(--color-muted-foreground);
}

.vis-axis-tick-label {
  font-size: 11px;
  font-family: var(--font-sans);
}

.vis-axis-domain-path {
  stroke: var(--color-border);
}

.vis-axis-grid-line {
  stroke: var(--color-border);
  stroke-dasharray: 2 4;
  opacity: 0.6;
}

.vis-crosshair-line {
  stroke: var(--color-primary);
  stroke-dasharray: 2 4;
  opacity: 0.6;
}

.vis-crosshair-circle {
  fill: var(--color-primary);
  stroke: var(--color-background);
  stroke-width: 2;
}

.vis-tooltip {
  background: var(--color-popover);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 10px 12px;
  color: var(--color-popover-foreground);
  font-family: var(--font-sans);
  font-size: 12px;
  box-shadow: 0 24px 48px -24px oklch(0 0 0 / 60%);
  backdrop-filter: blur(10px);
}

.vis-tooltip-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 160px;
}

.vis-tooltip-date {
  color: var(--color-muted-foreground);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 4px;
}

.vis-tooltip-row {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: space-between;
}

.vis-tooltip-row .dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 999px;
  margin-right: 6px;
  vertical-align: middle;
}

.vis-tooltip-row b {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--color-foreground);
}
</style>
