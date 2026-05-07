<script setup lang="ts">
import { Heart, Flame, AlertTriangle } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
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
import { useLiveStore } from '@/stores/live'
import { useUiStore } from '@/stores/ui'

const live = useLiveStore()
const ui = useUiStore()
const { t } = useI18n()
</script>

<template>
  <div class="space-y-6">
    <PageHeading
      :eyebrow="t('teamHealthPage.eyebrow')"
      :title="t('teamHealthPage.title')"
      :description="t('teamHealthPage.description')"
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
              {{ t('teamHealthPage.praiseRadar') }}
            </CardTitle>
            <p class="text-2xl font-semibold tabular">14</p>
          </div>
        </CardHeader>
        <CardContent class="text-xs text-muted-foreground">
          {{ t('teamHealthPage.praiseDescription') }}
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
              {{ t('teamHealthPage.burnoutRisk') }}
            </CardTitle>
            <p class="text-2xl font-semibold tabular">3</p>
          </div>
        </CardHeader>
        <CardContent class="text-xs text-muted-foreground">
          {{ t('teamHealthPage.burnoutDescription') }}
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
              {{ t('teamHealthPage.activeConflicts') }}
            </CardTitle>
            <p class="text-2xl font-semibold tabular">2</p>
          </div>
        </CardHeader>
        <CardContent class="text-xs text-muted-foreground">
          {{ t('teamHealthPage.activeConflictsDescription') }}
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>{{ t('teamHealthPage.sentimentCompany') }}</CardTitle>
        <CardDescription>{{ t('teamHealthPage.sentimentCompanyDescription') }}</CardDescription>
      </CardHeader>
      <CardContent>
        <AtmosphereChart :data="live.sentiment" :period="ui.period" />
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>{{ t('teamHealthPage.atmosphereTeams') }}</CardTitle>
          <CardDescription>{{ t('teamHealthPage.atmosphereTeamsDescription') }}</CardDescription>
        </CardHeader>
        <CardContent>
          <TeamScoreBar :data="live.teamScores" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{{ t('teamHealthPage.activityHeatmap') }}</CardTitle>
          <CardDescription>
            {{ t('teamHealthPage.activityHeatmapDescription') }}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ActivityHeatmap :cells="live.heatmap" />
        </CardContent>
      </Card>
    </div>
  </div>
</template>
