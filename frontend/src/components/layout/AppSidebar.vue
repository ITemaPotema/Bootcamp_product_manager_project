<script setup lang="ts">
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import {
  LayoutDashboard,
  MessagesSquare,
  ShieldAlert,
  Activity,
  Settings,
  Sparkles,
  CircleDot,
  X,
} from 'lucide-vue-next'
import { useUiStore } from '@/stores/ui'
import { useLiveStore } from '@/stores/live'

const live = useLiveStore()
const ui = useUiStore()
const route = useRoute()
const { t } = useI18n()

const nav = [
  { to: '/', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/chats', labelKey: 'nav.chats', icon: MessagesSquare },
  {
    to: '/alerts',
    labelKey: 'nav.alerts',
    icon: ShieldAlert,
  },
  {
    to: '/team-health',
    labelKey: 'nav.teamHealth',
    icon: Activity,
  },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
]

const alertsCount = computed(() => live.alertsCount)
const chatsCount = computed(() => live.chats.length)

watch(
  () => route.fullPath,
  () => ui.closeSidebar(),
)
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-150"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="ui.sidebarOpen"
      class="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
      @click="ui.closeSidebar()"
    />
  </Transition>

  <aside
    :class="[
      'fixed md:sticky top-0 left-0 z-50 h-screen w-[260px] shrink-0 flex flex-col border-r border-border bg-card/95 md:bg-card/30 backdrop-blur-xl md:backdrop-blur-md',
      'transition-transform duration-250 ease-out md:transition-none',
      ui.sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
    ]"
  >
    <div class="px-5 pt-6 pb-4 flex items-center justify-between">
      <RouterLink to="/" class="flex items-center gap-2.5 group">
        <span
          class="relative inline-flex items-center justify-center size-9 rounded-xl bg-gradient-to-br from-primary/30 via-accent/25 to-primary/10 ring-1 ring-primary/30 shadow-[0_0_24px_-4px_var(--color-primary)]"
        >
          <Sparkles class="size-4 text-primary" />
        </span>
        <span class="flex flex-col leading-tight">
          <span class="text-[15px] font-semibold tracking-tight">ПомогИИ</span>
          <span class="text-[11px] text-muted-foreground">{{ t('sidebar.tagline') }}</span>
        </span>
      </RouterLink>
      <button
        type="button"
        class="md:hidden inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors cursor-pointer"
        @click="ui.closeSidebar()"
        :aria-label="t('sidebar.closeMenu')"
      >
        <X class="size-4" />
      </button>
    </div>

    <nav class="px-3 mt-2 flex flex-col gap-0.5">
      <RouterLink
        v-for="item in nav"
        :key="item.to"
        :to="item.to"
        v-slot="{ isActive }"
      >
        <span
          :class="[
            'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all duration-200',
            isActive
              ? 'bg-secondary/70 text-foreground shadow-[inset_0_0_0_1px_oklch(1_0_0_/_6%)]'
              : 'text-muted-foreground hover:bg-secondary/40 hover:text-foreground',
          ]"
        >
          <span
            v-if="isActive"
            class="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-gradient-to-b from-primary to-accent shadow-[0_0_12px_var(--color-primary)]"
          />
          <component :is="item.icon" class="size-4 shrink-0" />
          <span class="flex-1">{{ t(item.labelKey) }}</span>
          <span
            v-if="item.to === '/alerts' && alertsCount"
            class="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-destructive/15 text-destructive"
          >
            {{ alertsCount }}
          </span>
        </span>
      </RouterLink>
    </nav>

    <div class="mt-auto px-4 pb-5 pt-4 space-y-3">
      <div
        class="rounded-xl border border-border bg-card/60 p-3 text-xs text-muted-foreground space-y-2"
      >
        <div class="flex items-center justify-between">
          <span class="font-medium text-foreground">{{ t('nav.botOnline') }}</span>
          <span class="flex items-center gap-1.5">
            <span class="relative flex size-2">
              <span
                :class="[
                  'absolute inset-0 rounded-full animate-ping opacity-60',
                  live.connected ? 'bg-success' : 'bg-warning',
                ]"
              />
              <span :class="['relative size-2 rounded-full', live.connected ? 'bg-success' : 'bg-warning']" />
            </span>
          </span>
        </div>
        <div class="flex items-center justify-between">
          <span>{{ t('nav.chatsCount') }}</span>
          <span class="text-foreground tabular">{{ chatsCount }}</span>
        </div>
        <div class="flex items-center justify-between">
          <span>{{ t('nav.messages24h') }}</span>
          <span class="text-foreground tabular">3 419</span>
        </div>
      </div>
      <div
        class="flex items-center gap-2 text-[11px] text-muted-foreground/80 px-1"
      >
        <CircleDot class="size-3 text-success" />
        <span>v0.1.0 · MVP</span>
      </div>
    </div>
  </aside>
</template>
