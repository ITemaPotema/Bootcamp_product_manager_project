<script setup lang="ts">
import {
  Lock,
  AlertTriangle,
  Flame,
  Heart,
  Key,
  ScrollText,
  Skull,
} from 'lucide-vue-next'
import type { Alert, AlertSeverity, AlertType } from '@/types'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { formatRelativeTime } from '@/lib/utils'

interface Props {
  alerts: Alert[]
  height?: string
}

withDefaults(defineProps<Props>(), {
  height: '420px',
})

const typeIcon: Record<AlertType, typeof Lock> = {
  nda_leak: Lock,
  secret_leak: Key,
  toxic: Skull,
  conflict: Flame,
  burnout: AlertTriangle,
  praise: Heart,
  decision: ScrollText,
}

const typeLabel: Record<AlertType, string> = {
  nda_leak: 'NDA leak',
  secret_leak: 'Secret leak',
  toxic: 'Toxic',
  conflict: 'Conflict',
  burnout: 'Burnout',
  praise: 'Praise',
  decision: 'Decision',
}

const typeBadge: Record<AlertType, 'danger' | 'warning' | 'success' | 'info' | 'accent'> = {
  nda_leak: 'danger',
  secret_leak: 'warning',
  toxic: 'accent',
  conflict: 'danger',
  burnout: 'warning',
  praise: 'success',
  decision: 'info',
}

const severityDot: Record<AlertSeverity, string> = {
  critical: 'bg-destructive shadow-[0_0_10px_var(--color-destructive)]',
  high: 'bg-destructive/80',
  medium: 'bg-warning',
  low: 'bg-info',
  info: 'bg-success',
}

function authorInitials(name: string) {
  return name
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
</script>

<template>
  <ScrollArea class="pr-2" :style="{ maxHeight: height }">
    <ul class="flex flex-col gap-1.5">
      <li
        v-for="a in alerts"
        :key="a.id"
        class="group relative rounded-lg border border-transparent hover:border-border hover:bg-secondary/30 transition-all p-3"
      >
        <div class="flex items-start gap-3">
          <span
            class="relative flex shrink-0 size-9 rounded-lg items-center justify-center bg-secondary/60 ring-1 ring-border"
          >
            <component :is="typeIcon[a.type]" class="size-4" />
            <span
              :class="[
                'absolute -top-0.5 -right-0.5 size-2 rounded-full ring-2 ring-card',
                severityDot[a.severity],
              ]"
            />
          </span>

          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <Badge :variant="typeBadge[a.type]" class="text-[10px]">
                {{ typeLabel[a.type] }}
              </Badge>
              <span class="text-xs text-muted-foreground tabular">
                {{ a.chat }}
              </span>
              <span class="text-[10px] text-muted-foreground/60 ml-auto tabular">
                {{ formatRelativeTime(a.ts) }}
              </span>
            </div>
            <p class="mt-1 text-sm text-foreground/90 leading-snug line-clamp-2">
              {{ a.summary }}
            </p>
            <div class="mt-2 flex items-center gap-2">
              <Avatar size="sm">
                <AvatarFallback
                  class="bg-secondary text-muted-foreground text-[10px]"
                >
                  {{ authorInitials(a.author) }}
                </AvatarFallback>
              </Avatar>
              <span class="text-[11px] text-muted-foreground">
                {{ a.author }} · {{ a.team }}
              </span>
            </div>
          </div>
        </div>
      </li>
    </ul>
  </ScrollArea>
</template>
