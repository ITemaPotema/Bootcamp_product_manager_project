<script setup lang="ts">
import { ref } from 'vue'
import { Search, Bell, Command, ChevronDown } from 'lucide-vue-next'
import {
  Avatar,
  AvatarFallback,
} from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

const periods = ['24ч', '7д', '30д', '90д'] as const
const period = ref<(typeof periods)[number]>('30д')
</script>

<template>
  <header
    class="sticky top-0 z-30 border-b border-border bg-background/70 backdrop-blur-xl"
  >
    <div class="flex items-center gap-3 h-16 px-6">
      <div class="relative flex-1 max-w-xl">
        <Search
          class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
        />
        <input
          type="text"
          placeholder="Найти чат, человека, инцидент…"
          class="w-full h-9 pl-9 pr-20 bg-card/60 border border-border rounded-lg text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/60 focus:border-transparent transition"
        />
        <span
          class="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-border bg-secondary/60 text-[10px] text-muted-foreground"
        >
          <Command class="size-2.5" />
          K
        </span>
      </div>

      <div
        class="hidden md:flex items-center rounded-lg border border-border bg-card/60 p-0.5 text-xs"
      >
        <button
          v-for="p in periods"
          :key="p"
          type="button"
          @click="period = p"
          :class="[
            'px-2.5 py-1 rounded-md transition-colors tabular',
            period === p
              ? 'bg-secondary text-foreground shadow-[inset_0_0_0_1px_oklch(1_0_0_/_6%)]'
              : 'text-muted-foreground hover:text-foreground',
          ]"
        >
          {{ p }}
        </button>
      </div>

      <Button variant="outline" size="icon" class="relative">
        <Bell class="size-4" />
        <span
          class="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-destructive shadow-[0_0_8px_var(--color-destructive)]"
        />
      </Button>

      <div
        class="flex items-center gap-2.5 pl-2 ml-1 border-l border-border"
      >
        <Avatar size="md">
          <AvatarFallback
            class="bg-gradient-to-br from-primary/40 to-accent/40 text-foreground"
          >
            ОМ
          </AvatarFallback>
        </Avatar>
        <div class="hidden md:flex flex-col leading-tight">
          <span class="text-sm font-medium">Ольга М.</span>
          <span class="text-[11px] text-muted-foreground">Head of Eng</span>
        </div>
        <ChevronDown
          class="hidden md:block size-3.5 text-muted-foreground"
        />
      </div>
    </div>
  </header>
</template>
