import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { AiModel, SettingsChannel, SettingsRule, SettingsRuleType } from '@/types'
import { randId } from '@/lib/random'

const DEFAULT_NDA = [
  'internal roadmap',
  'codename',
  'salary band',
  'partner X',
  'Q3 launch',
  'pre-IPO',
  'M&A',
  'unreleased',
]

const DEFAULT_RULES: SettingsRule[] = [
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
]

const DEFAULT_CHANNELS: SettingsChannel[] = [
  { id: 'tg', label: 'Telegram · @pulse_alerts', enabled: true },
  { id: 'email', label: 'Email digest (понедельник 09:00)', enabled: true },
  { id: 'slack', label: 'Slack workspace', enabled: false },
  { id: 'webhook', label: 'Custom webhook', enabled: false },
]

export const useSettingsStore = defineStore('settings', () => {
  const ndaDict = ref<string[]>([...DEFAULT_NDA])
  const rules = ref<SettingsRule[]>(DEFAULT_RULES.map((r) => ({ ...r })))
  const channels = ref<SettingsChannel[]>(DEFAULT_CHANNELS.map((c) => ({ ...c })))
  const aiModel = ref<AiModel>('gpt-4o-mini')

  const enabledRulesCount = computed(
    () => rules.value.filter((r) => r.enabled).length,
  )

  function addNdaWord(word: string) {
    const trimmed = word.trim()
    if (!trimmed) return
    if (ndaDict.value.includes(trimmed)) return
    ndaDict.value.push(trimmed)
  }

  function removeNdaWord(word: string) {
    ndaDict.value = ndaDict.value.filter((w) => w !== word)
  }

  function toggleRule(id: string) {
    const rule = rules.value.find((r) => r.id === id)
    if (rule) rule.enabled = !rule.enabled
  }

  function addRule(input: {
    label: string
    type: SettingsRuleType
    severity: SettingsRule['severity']
  }) {
    rules.value.unshift({
      id: randId('r'),
      label: input.label.trim(),
      type: input.type,
      severity: input.severity,
      enabled: true,
    })
  }

  function deleteRule(id: string) {
    rules.value = rules.value.filter((r) => r.id !== id)
  }

  function toggleChannel(id: string) {
    const channel = channels.value.find((c) => c.id === id)
    if (channel) channel.enabled = !channel.enabled
  }

  function setAiModel(m: AiModel) {
    aiModel.value = m
  }

  function snapshot() {
    return {
      ndaDict: [...ndaDict.value],
      rules: rules.value.map((r) => ({ ...r })),
      channels: channels.value.map((c) => ({ ...c })),
      aiModel: aiModel.value,
    }
  }

  return {
    ndaDict,
    rules,
    channels,
    aiModel,
    enabledRulesCount,
    addNdaWord,
    removeNdaWord,
    toggleRule,
    addRule,
    deleteRule,
    toggleChannel,
    setAiModel,
    snapshot,
  }
})
