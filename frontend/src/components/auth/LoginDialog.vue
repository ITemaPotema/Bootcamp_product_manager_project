<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Sparkles } from 'lucide-vue-next'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const { t } = useI18n()

const isOpen = computed(() => !auth.isAuthenticated)
const form = reactive({ name: '' })
const error = ref<string | null>(null)

watch(
  () => auth.isAuthenticated,
  (v) => {
    if (!v) {
      form.name = ''
      error.value = null
    }
  },
)

function submit() {
  const trimmed = form.name.trim()
  if (trimmed.length < 2) {
    error.value = t('login.minChars')
    return
  }
  auth.login(trimmed)
}
</script>

<template>
  <Dialog v-if="isOpen" :open="true" :modal="true">
    <DialogContent
      :trapFocus="true"
      :closeOnEscape="false"
      :closeOnPointerDownOutside="false"
      class="max-w-sm"
    >
      <DialogHeader class="flex-row items-center gap-3 pr-2">
        <span
          class="relative inline-flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/30 via-accent/25 to-primary/10 ring-1 ring-primary/30 shadow-[0_0_24px_-4px_var(--color-primary)]"
        >
          <Sparkles class="size-4 text-primary" />
        </span>
        <div class="flex-1 min-w-0">
          <DialogTitle>{{ t('login.welcome') }}</DialogTitle>
          <DialogDescription>
            {{ t('login.enterName') }}
          </DialogDescription>
        </div>
      </DialogHeader>

      <form class="grid gap-4" @submit.prevent="submit">
        <div class="space-y-1.5">
          <Label for="login-name">{{ t('login.nameLabel') }}</Label>
          <Input
            id="login-name"
            v-model="form.name"
            :placeholder="t('login.namePlaceholder')"
            autocomplete="off"
            autofocus
          />
          <p v-if="error" class="text-xs text-destructive">{{ error }}</p>
        </div>

        <div
          class="rounded-lg border border-border bg-secondary/30 p-3 text-xs text-muted-foreground"
        >
          {{ t('login.demoHint') }}
        </div>

        <DialogFooter class="pt-1">
          <Button type="submit" class="w-full" size="sm">
            {{ t('login.signIn') }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
