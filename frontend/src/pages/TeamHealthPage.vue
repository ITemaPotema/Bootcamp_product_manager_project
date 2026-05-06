<script setup lang="ts">
import { Heart, Flame, AlertTriangle } from 'lucide-vue-next'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import PageHeading from '@/components/PageHeading.vue'
import TeamScoreBar from '@/components/dashboard/TeamScoreBar.vue'
import ActivityHeatmap from '@/components/dashboard/ActivityHeatmap.vue'
import AtmosphereChart from '@/components/dashboard/AtmosphereChart.vue'
import { useMockStore } from '@/stores/mock'
import { useUiStore } from '@/stores/ui'

const store = useMockStore()
const ui = useUiStore()
</script>

<template>
  <div class="space-y-6">
    <PageHeading
      eyebrow="Team Health"
      title="Здоровье команд"
      description="Метрики по командам: настроение, риск выгорания, признание, активность по часам."
    />

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card>
        <CardHeader class="flex-row items-center gap-3">
          <span
            class="size-10 rounded-xl bg-success/15 flex items-center justify-center"
          >
            <Heart class="size-5 text-success" />
          </span>
          <div>
            <CardTitle class="text-sm font-medium text-muted-foreground">
              Praise radar
            </CardTitle>
            <p class="text-2xl font-semibold tabular">14</p>
          </div>
        </CardHeader>
        <CardContent class="text-xs text-muted-foreground">
          Сотрудников отмечены коллегами на этой неделе. Бот предлагает
          публично поблагодарить.
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex-row items-center gap-3">
          <span
            class="size-10 rounded-xl bg-warning/15 flex items-center justify-center"
          >
            <AlertTriangle class="size-5 text-warning" />
          </span>
          <div>
            <CardTitle class="text-sm font-medium text-muted-foreground">
              Burnout risk
            </CardTitle>
            <p class="text-2xl font-semibold tabular">3</p>
          </div>
        </CardHeader>
        <CardContent class="text-xs text-muted-foreground">
          Человека с признаками выгорания (ночные сообщения + негативный
          тон). Стоит запланировать 1:1.
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex-row items-center gap-3">
          <span
            class="size-10 rounded-xl bg-destructive/15 flex items-center justify-center"
          >
            <Flame class="size-5 text-destructive" />
          </span>
          <div>
            <CardTitle class="text-sm font-medium text-muted-foreground">
              Active conflicts
            </CardTitle>
            <p class="text-2xl font-semibold tabular">2</p>
          </div>
        </CardHeader>
        <CardContent class="text-xs text-muted-foreground">
          Эскалаций с разрывом тона. Бот может фасилитировать звонок.
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Sentiment по компании</CardTitle>
        <CardDescription>30 дней. Score выше 70 — здоровая команда.</CardDescription>
      </CardHeader>
      <CardContent>
        <AtmosphereChart :data="store.sentiment" :period="ui.period" />
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Atmosphere по командам</CardTitle>
          <CardDescription>Score + индикатор риска выгорания</CardDescription>
        </CardHeader>
        <CardContent>
          <TeamScoreBar :data="store.teamScores" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activity heatmap</CardTitle>
          <CardDescription>
            Когда команды наиболее активны — основа для burnout-детектора
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ActivityHeatmap :cells="store.heatmap" />
        </CardContent>
      </Card>
    </div>
  </div>
</template>
