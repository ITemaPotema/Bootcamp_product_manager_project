<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'

import { useSettingsStore } from '@/stores/settings'
import type { SettingsRule, SettingsRuleType } from '@/types'

const open = defineModel<boolean>('open', { default: false })
const settings = useSettingsStore()
const { t } = useI18n()

interface FormState {
  label: string
  type: SettingsRuleType
  severity: SettingsRule['severity']
}

const initial: FormState = {
  label: '',
  type: 'NDA',
  severity: 'high',
}

const form = reactive<FormState>({ ...initial })
const error = ref<string | null>(null)

const types: { id: SettingsRuleType; label: string }[] = [
  { id: 'NDA', label: 'NDA' },
  { id: 'Secrets', label: 'donut.secretLeak' },
  { id: 'Burnout', label: 'donut.burnout' },
  { id: 'Conflict', label: 'donut.conflict' },
  { id: 'Toxic', label: 'donut.toxic' },
  { id: 'Praise', label: 'donut.praise' },
  { id: 'Decision', label: 'donut.decision' },
  { id: 'Digest', label: 'Digest' },
]

const severities: SettingsRule['severity'][] = [
  'critical',
  'high',
  'medium',
  'info',
]

watch(open, (v) => {
  if (v) {
    Object.assign(form, initial)
    error.value = null
  }
})

function submit() {
  const trimmed = form.label.trim()
  if (!trimmed) {
    error.value = t('ruleDialog.errorRequired')
    return
  }
  settings.addRule({
    label: trimmed,
    type: form.type,
    severity: form.severity,
  })
  open.value = false
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent>
      <DialogHeader class="pr-8">
        <DialogTitle>{{ t('ruleDialog.title') }}</DialogTitle>
        <DialogDescription>
          {{ t('ruleDialog.description') }}
        </DialogDescription>
      </DialogHeader>

      <form class="grid gap-4" @submit.prevent="submit">
        <div class="space-y-1.5">
          <Label for="rule-label">{{ t('ruleDialog.label') }}</Label>
          <Input
            id="rule-label"
            v-model="form.label"
            :placeholder="t('ruleDialog.placeholder')"
            autocomplete="off"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <Label for="rule-type">{{ t('ruleDialog.category') }}</Label>
            <Select id="rule-type" v-model="form.type">
              <option v-for="typeOption in types" :key="typeOption.id" :value="typeOption.id">
                {{ typeOption.label === 'NDA' || typeOption.label === 'Digest' ? typeOption.label : t(typeOption.label) }}
              </option>
            </Select>
          </div>
          <div class="space-y-1.5">
            <Label for="rule-severity">{{ t('ruleDialog.severity') }}</Label>
            <Select id="rule-severity" v-model="form.severity">
              <option v-for="s in severities" :key="s" :value="s">
                {{ s }}
              </option>
            </Select>
          </div>
        </div>

        <p v-if="error" class="text-xs text-destructive">{{ error }}</p>

        <DialogFooter class="pt-1">
          <DialogClose
            class="inline-flex items-center justify-center rounded-md border border-border bg-card/40 px-4 h-9 text-sm hover:bg-card transition-colors"
          >
            {{ t('common.cancel') }}
          </DialogClose>
          <Button type="submit" size="sm">{{ t('ruleDialog.create') }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
