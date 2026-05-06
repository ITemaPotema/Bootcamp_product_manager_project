<script setup lang="ts">
import { computed } from 'vue'
import { VisXYContainer, VisStackedBar, VisAxis } from '@unovis/vue'
import type { TeamScore } from '@/types'

interface Props {
  data: TeamScore[]
}

const props = defineProps<Props>()

interface Datum {
  index: number
  team: string
  atmosphere: number
  burnoutRisk: number
}

const series = computed<Datum[]>(() =>
  props.data.map((t, i) => ({
    index: i,
    team: t.team,
    atmosphere: t.atmosphere,
    burnoutRisk: t.burnout,
  })),
)

const x = (d: Datum) => d.index
const yAtmosphere = (d: Datum) => d.atmosphere
const yBurnout = (d: Datum) => d.burnoutRisk

const xTickFormat = (i: number) => series.value[Math.round(i)]?.team ?? ''
const yTickFormat = (v: number) => `${Math.round(v)}`
</script>

<template>
  <VisXYContainer
    :data="series"
    :height="220"
    :margin="{ top: 10, bottom: 28, left: 36, right: 12 }"
  >
    <VisStackedBar
      :x="x"
      :y="[yAtmosphere, yBurnout]"
      :color="['var(--color-chart-1)', 'var(--color-chart-5)']"
      :barPadding="0.35"
      :roundedCorners="6"
    />
    <VisAxis
      type="x"
      :tickFormat="xTickFormat"
      :numTicks="series.length"
      :gridLine="false"
    />
    <VisAxis type="y" :tickFormat="yTickFormat" :numTicks="4" />
  </VisXYContainer>
</template>
