<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { onClickOutside } from '@vueuse/core'
import {
  Search,
  Bell,
  Command,
  ChevronDown,
  LogOut,
  UserRound,
  Menu,
} from 'lucide-vue-next'
import {
  Avatar,
  AvatarFallback,
} from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { useLiveStore } from '@/stores/live'
import type { Period } from '@/types'

const ui = useUiStore()
const auth = useAuthStore()
const live = useLiveStore()
const { t, locale } = useI18n()

const periods: { id: Period; label: string }[] = [
  { id: '24h', label: 'header.period24h' },
  { id: '7d', label: 'header.period7d' },
  { id: '30d', label: 'header.period30d' },
  { id: '90d', label: 'header.period90d' },
]

const menuOpen = ref(false)
const menuRef = ref<HTMLElement | null>(null)
onClickOutside(menuRef, () => (menuOpen.value = false))

const notificationsOpen = ref(false)
const notificationsRef = ref<HTMLElement | null>(null)
onClickOutside(notificationsRef, () => (notificationsOpen.value = false))

const notifications = computed(() => live.recentAlerts)
const hasNotifications = computed(() => notifications.value.length > 0)

function toggleNotifications() {
  notificationsOpen.value = !notificationsOpen.value
}

function formatAlertTime(ts: string) {
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return ts
  return d.toLocaleTimeString(locale.value, { hour: '2-digit', minute: '2-digit' })
}

function severityClass(severity: string) {
  if (severity === 'critical') return 'bg-destructive'
  if (severity === 'high') return 'bg-warning'
  if (severity === 'medium') return 'bg-primary'
  return 'bg-muted-foreground'
}

function actionChips(alertType: string) {
  const first = alertType === 'nda_leak' ? t('header.actionDeleted') : t('header.actionFlagged')
  return [first, t('header.actionManager'), t('header.actionDashboard')]
}

function logout() {
  menuOpen.value = false
  auth.logout()
}
</script>

<template>
  <header
    class="sticky top-0 z-30 border-b border-border bg-background/70 backdrop-blur-xl"
  >
    <div class="flex items-center gap-2 sm:gap-3 h-16 px-3 sm:px-4 md:px-6">
      <Button
        variant="outline"
        size="icon"
        class="md:hidden shrink-0"
        @click="ui.openSidebar()"
        :aria-label="t('header.openMenu')"
      >
        <Menu class="size-4" />
      </Button>

      <div
        class="relative w-full max-w-[260px] md:max-w-[340px] shrink hidden sm:block"
      >
        <Search
          class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
        />
        <input
          type="text"
          :placeholder="t('header.searchPlaceholder')"
          class="w-full h-9 pl-9 pr-12 sm:pr-16 bg-card/60 border border-border rounded-lg text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/60 focus:border-transparent transition"
        />
        <span
          class="absolute right-2 top-1/2 -translate-y-1/2 hidden md:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-border bg-secondary/60 text-[10px] text-muted-foreground"
        >
          <Command class="size-2.5" />
          K
        </span>
      </div>

      <div
        class="flex items-center rounded-lg border border-border bg-card/60 p-0.5 text-[11px] sm:text-xs shrink-0 mx-auto md:mx-auto"
      >
        <button
          v-for="p in periods"
          :key="p.id"
          type="button"
          @click="ui.setPeriod(p.id)"
          :class="[
            'px-2 sm:px-2.5 py-1 rounded-md transition-colors tabular',
            ui.period === p.id
              ? 'bg-secondary text-foreground shadow-[inset_0_0_0_1px_oklch(1_0_0_/_6%)]'
              : 'text-muted-foreground hover:text-foreground',
          ]"
        >
          {{ t(p.label) }}
        </button>
      </div>

      <div ref="notificationsRef" class="relative shrink-0">
        <Button variant="outline" size="icon" class="relative shrink-0" @click="toggleNotifications">
          <Bell class="size-4" />
          <span
            v-if="hasNotifications"
            class="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-destructive shadow-[0_0_8px_var(--color-destructive)]"
          />
        </Button>
        <Transition
          enter-active-class="transition ease-out duration-150"
          enter-from-class="opacity-0 -translate-y-1 scale-95"
          enter-to-class="opacity-100 translate-y-0 scale-100"
          leave-active-class="transition ease-in duration-100"
          leave-from-class="opacity-100 translate-y-0 scale-100"
          leave-to-class="opacity-0 -translate-y-1 scale-95"
        >
          <div
            v-if="notificationsOpen"
            class="absolute right-0 top-[calc(100%+6px)] w-[340px] max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-card/95 backdrop-blur-xl shadow-[0_30px_60px_-20px_oklch(0_0_0_/_60%)] p-1.5 origin-top-right z-50"
          >
            <div class="px-2.5 py-2 border-b border-border mb-1 flex items-center justify-between">
              <p class="text-sm font-medium">{{ t('header.notifications') }}</p>
              <span class="text-[11px] text-muted-foreground">{{ notifications.length }} {{ t('header.items') }}</span>
            </div>
            <div v-if="notifications.length === 0" class="px-2.5 py-6 text-sm text-muted-foreground text-center">
              {{ t('header.noAlerts') }}
            </div>
            <div v-else class="max-h-[360px] overflow-y-auto space-y-1 pr-1">
              <button
                v-for="alert in notifications"
                :key="alert.id"
                type="button"
                class="w-full text-left px-2.5 py-2 rounded-md hover:bg-secondary/60 transition-colors cursor-pointer"
              >
                <div class="flex items-center gap-2">
                  <span :class="['size-2 rounded-full shrink-0', severityClass(alert.severity)]" />
                  <span class="text-xs text-muted-foreground uppercase tracking-wide">{{ alert.type }}</span>
                  <span class="text-xs text-muted-foreground ml-auto">{{ formatAlertTime(alert.ts) }}</span>
                </div>
                <p class="text-sm mt-1 line-clamp-2">{{ alert.summary }}</p>
                <p class="text-[11px] text-muted-foreground mt-1">{{ alert.chat }} · {{ alert.author }}</p>
                <div class="mt-2 flex flex-wrap gap-1">
                  <span
                    v-for="chip in actionChips(alert.type)"
                    :key="`${alert.id}-${chip}`"
                    class="inline-flex items-center rounded-full border border-border bg-secondary/40 px-2 py-0.5 text-[10px] text-muted-foreground"
                  >
                    {{ chip }}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </Transition>
      </div>

      <div ref="menuRef" class="relative shrink-0">
        <button
          type="button"
          @click="menuOpen = !menuOpen"
          :class="[
            'flex items-center gap-2 sm:gap-2.5 pl-1.5 sm:pl-2 pr-1.5 sm:pr-2 ml-0 sm:ml-1 h-10 rounded-lg border border-transparent transition-colors cursor-pointer',
            menuOpen
              ? 'bg-secondary/60 border-border'
              : 'hover:bg-secondary/40',
          ]"
        >
          <Avatar size="md">
            <AvatarFallback
              class="bg-gradient-to-br from-primary/40 to-accent/40 text-foreground text-xs"
            >
              {{ auth.initials || '··' }}
            </AvatarFallback>
          </Avatar>
          <div class="hidden lg:flex flex-col leading-tight items-start">
            <span class="text-sm font-medium max-w-[140px] truncate">
              {{ auth.shortName || t('common.guest') }}
            </span>
            <span class="text-[11px] text-muted-foreground">
              {{ auth.role }}
            </span>
          </div>
          <ChevronDown
            :class="[
              'hidden lg:block size-3.5 text-muted-foreground transition-transform',
              menuOpen && 'rotate-180',
            ]"
          />
        </button>

        <Transition
          enter-active-class="transition ease-out duration-150"
          enter-from-class="opacity-0 -translate-y-1 scale-95"
          enter-to-class="opacity-100 translate-y-0 scale-100"
          leave-active-class="transition ease-in duration-100"
          leave-from-class="opacity-100 translate-y-0 scale-100"
          leave-to-class="opacity-0 -translate-y-1 scale-95"
        >
          <div
            v-if="menuOpen"
            class="absolute right-0 top-[calc(100%+6px)] w-60 rounded-xl border border-border bg-card/95 backdrop-blur-xl shadow-[0_30px_60px_-20px_oklch(0_0_0_/_60%)] p-1.5 origin-top-right z-50"
          >
            <div class="px-2.5 py-2 border-b border-border mb-1">
              <p class="text-sm font-medium leading-tight truncate">
                {{ auth.name || t('common.guest') }}
              </p>
              <p class="text-[11px] text-muted-foreground mt-0.5">
                {{ auth.role }}
              </p>
            </div>
            <button
              type="button"
              class="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground transition-colors text-left cursor-pointer"
            >
              <UserRound class="size-4" />
              {{ t('header.profile') }}
            </button>
            <button
              type="button"
              @click="logout"
              class="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-sm text-destructive hover:bg-destructive/10 transition-colors text-left cursor-pointer"
            >
              <LogOut class="size-4" />
              {{ t('header.logout') }}
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </header>
</template>
