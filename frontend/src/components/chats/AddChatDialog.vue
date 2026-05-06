<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'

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

import { useMockStore } from '@/stores/mock'
import { TEAMS } from '@/lib/random'
import type { ChatType, NewChatPayload } from '@/types'

const open = defineModel<boolean>('open', { default: false })
const store = useMockStore()

interface FormState {
  type: ChatType
  name: string
  username: string
  team: string
  customTeam: string
  members: number
}

const initial: FormState = {
  type: 'supergroup',
  name: '',
  username: '',
  team: 'Engineering',
  customTeam: '',
  members: 12,
}

const form = reactive<FormState>({ ...initial })
const error = ref<string | null>(null)

const teamOptions = computed(() => {
  const set = new Set<string>([...TEAMS, ...store.teams])
  return Array.from(set).sort()
})

const isCustomTeam = computed(() => form.team === '__custom__')

watch(open, (v) => {
  if (v) {
    Object.assign(form, initial)
    error.value = null
  }
})

function handleSubmit() {
  const trimmedName = form.name.trim()
  if (!trimmedName) {
    error.value = 'Укажите название чата'
    return
  }

  const team = isCustomTeam.value ? form.customTeam.trim() : form.team
  if (!team) {
    error.value = 'Укажите команду'
    return
  }

  const username = form.username.trim().replace(/^@/, '')

  const payload: NewChatPayload = {
    type: form.type,
    name: trimmedName,
    team,
    members: Math.max(1, Math.min(99999, Math.round(form.members) || 1)),
    ...(username ? { username } : {}),
  }
  store.addChat(payload)
  open.value = false
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-w-lg">
      <DialogHeader class="flex-row items-center gap-3 pr-8">
        <span
          class="relative inline-flex size-10 items-center justify-center rounded-xl bg-[#229ED9]/20 ring-1 ring-[#229ED9]/40"
        >
          <svg
            viewBox="0 0 24 24"
            class="size-5 text-[#229ED9]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d="M9.78 16.61 9.6 19.26c.34 0 .49-.15.67-.32l1.6-1.54 3.32 2.43c.61.34 1.05.16 1.21-.56l2.2-10.31c.21-.94-.34-1.31-.93-1.09L4.4 13.61c-.91.36-.9.86-.16 1.09l3.62 1.13 8.41-5.3c.4-.25.76-.11.46.16"
            />
          </svg>
        </span>
        <div class="flex-1 min-w-0">
          <DialogTitle>Подключить Telegram-чат</DialogTitle>
          <DialogDescription>
            Бот Pulse будет следить за атмосферой и инцидентами в этом чате
          </DialogDescription>
        </div>
      </DialogHeader>

      <form class="grid gap-4" @submit.prevent="handleSubmit">
        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <Label for="chat-type">Тип</Label>
            <Select id="chat-type" v-model="form.type">
              <option value="supergroup">Супергруппа</option>
              <option value="group">Группа</option>
              <option value="channel">Канал</option>
            </Select>
          </div>
          <div class="space-y-1.5">
            <Label for="chat-members">Участников</Label>
            <Input
              id="chat-members"
              type="number"
              min="1"
              v-model="form.members"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <Label for="chat-name">Название</Label>
          <Input
            id="chat-name"
            v-model="form.name"
            placeholder="#frontend-mini-app"
            autocomplete="off"
          />
        </div>

        <div class="space-y-1.5">
          <Label for="chat-username">@username (необязательно)</Label>
          <div class="relative">
            <span
              class="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
            >
              @
            </span>
            <Input
              id="chat-username"
              v-model="form.username"
              class="pl-7"
              placeholder="frontend_mini_app"
              autocomplete="off"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <Label for="chat-team">Команда</Label>
          <Select id="chat-team" v-model="form.team">
            <option v-for="t in teamOptions" :key="t" :value="t">
              {{ t }}
            </option>
            <option value="__custom__">+ Новая команда…</option>
          </Select>
          <Input
            v-if="isCustomTeam"
            v-model="form.customTeam"
            placeholder="Название новой команды"
            class="mt-2"
          />
        </div>

        <div
          class="flex items-start gap-2 rounded-lg border border-border bg-secondary/30 p-3 text-xs text-muted-foreground"
        >
          <span class="mt-0.5 size-1.5 rounded-full bg-[#229ED9] shrink-0" />
          <span>
            После сохранения добавьте
            <span class="text-foreground font-medium">@PulseBot</span>
            в чат и выдайте права администратора, чтобы бот мог удалять NDA-сообщения.
          </span>
        </div>

        <p v-if="error" class="text-xs text-destructive">{{ error }}</p>

        <DialogFooter class="pt-1">
          <DialogClose
            class="inline-flex items-center justify-center rounded-md border border-border bg-card/40 px-4 h-9 text-sm hover:bg-card transition-colors"
          >
            Отмена
          </DialogClose>
          <Button type="submit" size="sm">Подключить</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
