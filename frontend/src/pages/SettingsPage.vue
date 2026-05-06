<script setup lang="ts">
import { ref } from 'vue'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import PageHeading from '@/components/PageHeading.vue'
import { Plus, Lock, Sparkles, Webhook, Trash2 } from 'lucide-vue-next'

const rules = ref([
  {
    id: 'r_001',
    label: 'Удалять упоминания internal roadmap',
    type: 'NDA',
    severity: 'critical',
    enabled: true,
  },
  {
    id: 'r_002',
    label: 'Блокировать секреты (AWS, GitHub PAT, OpenAI keys)',
    type: 'Secrets',
    severity: 'critical',
    enabled: true,
  },
  {
    id: 'r_003',
    label: 'Алертить на ночную активность > 3 дней подряд',
    type: 'Burnout',
    severity: 'high',
    enabled: true,
  },
  {
    id: 'r_004',
    label: 'Эскалация при 5+ резких сообщениях за 10 минут',
    type: 'Conflict',
    severity: 'high',
    enabled: true,
  },
  {
    id: 'r_005',
    label: 'Еженедельный digest для C-level',
    type: 'Digest',
    severity: 'info',
    enabled: false,
  },
])

function severityVariant(s: string) {
  if (s === 'critical' || s === 'high') return 'danger'
  if (s === 'medium') return 'warning'
  return 'info'
}
</script>

<template>
  <div class="space-y-6">
    <PageHeading
      eyebrow="Settings"
      title="Правила и интеграции"
      description="Настройка чувствительности бота, словарей NDA, модели и каналов уведомлений."
    >
      <template #actions>
        <Button variant="outline" size="sm">
          <Webhook class="size-4" />
          Webhook
        </Button>
        <Button size="sm">
          <Plus class="size-4" />
          Новое правило
        </Button>
      </template>
    </PageHeading>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Lock class="size-4 text-primary" />
            NDA словарь
          </CardTitle>
          <CardDescription>
            Ключевые слова и regex. Бот удаляет такие сообщения и пишет менеджеру.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div class="flex flex-wrap gap-1.5">
            <Badge
              v-for="word in [
                'internal roadmap',
                'codename',
                'salary band',
                'partner X',
                'Q3 launch',
                'pre-IPO',
                'M&A',
              ]"
              :key="word"
              variant="outline"
            >
              {{ word }}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Sparkles class="size-4 text-accent" />
            AI-модель
          </CardTitle>
          <CardDescription>Используется для классификации тона и саммари.</CardDescription>
        </CardHeader>
        <CardContent class="space-y-3 text-sm">
          <div class="flex items-center justify-between">
            <span class="text-muted-foreground">Sentiment</span>
            <span>cardiffnlp/twitter-xlm-roberta</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-muted-foreground">Summary</span>
            <span>gpt-4o-mini</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-muted-foreground">Latency</span>
            <span class="tabular text-success">340ms</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Каналы уведомлений</CardTitle>
          <CardDescription>Куда бот пишет менеджеру.</CardDescription>
        </CardHeader>
        <CardContent class="space-y-2 text-sm">
          <div
            class="flex items-center justify-between p-2 rounded-md bg-secondary/40"
          >
            <span>Telegram · @pulse_alerts</span>
            <Badge variant="success">on</Badge>
          </div>
          <div
            class="flex items-center justify-between p-2 rounded-md bg-secondary/40"
          >
            <span>Email digest (понедельник 09:00)</span>
            <Badge variant="success">on</Badge>
          </div>
          <div
            class="flex items-center justify-between p-2 rounded-md bg-secondary/40 opacity-70"
          >
            <span>Slack workspace</span>
            <Badge variant="muted">off</Badge>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Правила</CardTitle>
        <CardDescription>
          Каждое правило можно включать/выключать и настраивать действия (удалить,
          уведомить, отозвать секрет).
        </CardDescription>
      </CardHeader>
      <CardContent class="pt-0">
        <ul class="divide-y divide-border">
          <li
            v-for="rule in rules"
            :key="rule.id"
            class="flex items-center gap-4 py-3"
          >
            <button
              type="button"
              :aria-pressed="rule.enabled"
              @click="rule.enabled = !rule.enabled"
              :class="[
                'relative w-10 h-6 rounded-full transition-colors duration-200 shrink-0',
                rule.enabled ? 'bg-primary/70' : 'bg-secondary',
              ]"
            >
              <span
                :class="[
                  'absolute top-0.5 left-0.5 size-5 rounded-full bg-foreground transition-transform duration-200',
                  rule.enabled ? 'translate-x-4 bg-primary-foreground' : '',
                ]"
              />
            </button>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium">{{ rule.label }}</p>
              <p class="text-xs text-muted-foreground mt-0.5">{{ rule.type }}</p>
            </div>
            <Badge :variant="severityVariant(rule.severity)">
              {{ rule.severity }}
            </Badge>
            <Button variant="ghost" size="icon" class="text-muted-foreground">
              <Trash2 class="size-4" />
            </Button>
          </li>
        </ul>
      </CardContent>
    </Card>
  </div>
</template>
