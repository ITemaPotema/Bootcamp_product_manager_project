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
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import PageHeading from '@/components/PageHeading.vue'
import AddRuleDialog from '@/components/settings/AddRuleDialog.vue'
import { Plus, Lock, Sparkles, Webhook, Trash2, X } from 'lucide-vue-next'

import { useSettingsStore } from '@/stores/settings'
import type { AiModel, SettingsRule } from '@/types'

const settings = useSettingsStore()

const newWord = ref('')
const ruleDialogOpen = ref(false)

function severityVariant(
  s: SettingsRule['severity'],
): 'danger' | 'warning' | 'info' {
  if (s === 'critical' || s === 'high') return 'danger'
  if (s === 'medium') return 'warning'
  return 'info'
}

function commitWord() {
  const w = newWord.value.trim()
  if (!w) return
  settings.addNdaWord(w)
  newWord.value = ''
}

const aiModels: { id: AiModel; label: string }[] = [
  { id: 'gpt-4o-mini', label: 'OpenAI · gpt-4o-mini' },
  { id: 'claude-3.5-haiku', label: 'Anthropic · claude-3.5-haiku' },
  { id: 'llama-3.1-70b', label: 'Meta · llama-3.1-70b' },
  { id: 'gemini-1.5-flash', label: 'Google · gemini-1.5-flash' },
]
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
        <Button size="sm" @click="ruleDialogOpen = true">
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
            {{ settings.ndaDict.length }} слов и фраз. Бот удаляет такие сообщения и пишет менеджеру.
          </CardDescription>
        </CardHeader>
        <CardContent class="space-y-3">
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="word in settings.ndaDict"
              :key="word"
              class="group inline-flex items-center gap-1 rounded-full border border-border bg-card/40 pl-2.5 pr-1 py-0.5 text-xs"
            >
              <span class="text-foreground">{{ word }}</span>
              <button
                type="button"
                class="size-4 rounded-full inline-flex items-center justify-center text-muted-foreground hover:bg-destructive/20 hover:text-destructive transition-colors cursor-pointer"
                @click="settings.removeNdaWord(word)"
                :title="`Убрать «${word}» из словаря`"
              >
                <X class="size-3" />
              </button>
            </span>
            <span
              v-if="settings.ndaDict.length === 0"
              class="text-xs text-muted-foreground"
            >
              Пусто. Добавьте первое слово ниже.
            </span>
          </div>

          <form
            class="flex items-center gap-2"
            @submit.prevent="commitWord"
          >
            <Input
              v-model="newWord"
              placeholder="+ добавить слово или фразу"
              class="h-9 text-xs"
              autocomplete="off"
            />
            <Button
              type="submit"
              size="sm"
              variant="outline"
              :disabled="!newWord.trim()"
            >
              Add
            </Button>
          </form>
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
          <Select :modelValue="settings.aiModel" @update:modelValue="settings.setAiModel($event as AiModel)">
            <option v-for="m in aiModels" :key="m.id" :value="m.id">
              {{ m.label }}
            </option>
          </Select>
          <div class="flex items-center justify-between text-xs">
            <span class="text-muted-foreground">Latency</span>
            <span class="tabular text-success">340ms</span>
          </div>
          <div class="flex items-center justify-between text-xs">
            <span class="text-muted-foreground">Стоимость / 1k msg</span>
            <span class="tabular">$0.18</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Каналы уведомлений</CardTitle>
          <CardDescription>Куда бот пишет менеджеру.</CardDescription>
        </CardHeader>
        <CardContent class="space-y-2 text-sm">
          <button
            v-for="channel in settings.channels"
            :key="channel.id"
            type="button"
            @click="settings.toggleChannel(channel.id)"
            class="w-full flex items-center justify-between p-2.5 rounded-md bg-secondary/40 hover:bg-secondary/60 transition-colors text-left cursor-pointer"
          >
            <span :class="!channel.enabled && 'text-muted-foreground'">
              {{ channel.label }}
            </span>
            <Badge :variant="channel.enabled ? 'success' : 'muted'">
              {{ channel.enabled ? 'on' : 'off' }}
            </Badge>
          </button>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <div class="flex items-end justify-between gap-3">
          <div>
            <CardTitle>Правила</CardTitle>
            <CardDescription>
              Каждое правило можно включать/выключать и удалять. Сейчас активно
              <span class="text-foreground tabular">{{ settings.enabledRulesCount }}</span>
              из {{ settings.rules.length }}.
            </CardDescription>
          </div>
          <Button size="sm" variant="outline" @click="ruleDialogOpen = true">
            <Plus class="size-4" />
            Добавить
          </Button>
        </div>
      </CardHeader>
      <CardContent class="pt-0">
        <ul class="divide-y divide-border">
          <li
            v-for="rule in settings.rules"
            :key="rule.id"
            class="flex items-center gap-4 py-3"
          >
            <button
              type="button"
              :aria-pressed="rule.enabled"
              @click="settings.toggleRule(rule.id)"
              :class="[
                'relative w-10 h-6 rounded-full transition-colors duration-200 shrink-0 cursor-pointer',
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
              <p
                :class="[
                  'text-sm font-medium',
                  !rule.enabled && 'text-muted-foreground line-through decoration-muted-foreground/40',
                ]"
              >
                {{ rule.label }}
              </p>
              <p class="text-xs text-muted-foreground mt-0.5">{{ rule.type }}</p>
            </div>
            <Badge :variant="severityVariant(rule.severity)">
              {{ rule.severity }}
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              class="text-muted-foreground hover:text-destructive"
              @click="settings.deleteRule(rule.id)"
              :title="`Удалить правило «${rule.label}»`"
            >
              <Trash2 class="size-4" />
            </Button>
          </li>
          <li
            v-if="settings.rules.length === 0"
            class="py-8 text-center text-sm text-muted-foreground"
          >
            Правил пока нет. Создайте первое, чтобы бот начал работать.
          </li>
        </ul>
      </CardContent>
    </Card>

    <AddRuleDialog v-model:open="ruleDialogOpen" />
  </div>
</template>
