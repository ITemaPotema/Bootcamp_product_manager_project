<script setup lang="ts">
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { ArrowUpRight, ArrowDownRight } from 'lucide-vue-next'
import type { ChatRow } from '@/types'

defineProps<{ rows: ChatRow[] }>()

function scoreVariant(score: number): 'success' | 'warning' | 'danger' {
  if (score >= 80) return 'success'
  if (score >= 70) return 'warning'
  return 'danger'
}
</script>

<template>
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Чат</TableHead>
        <TableHead class="hidden md:table-cell">Команда</TableHead>
        <TableHead class="text-right">Atmosphere</TableHead>
        <TableHead class="text-right">Алерты</TableHead>
        <TableHead class="text-right hidden md:table-cell">Активность</TableHead>
        <TableHead class="text-right">Тренд</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="row in rows" :key="row.id">
        <TableCell class="font-medium">{{ row.name }}</TableCell>
        <TableCell class="hidden md:table-cell text-muted-foreground">
          {{ row.team }}
        </TableCell>
        <TableCell class="text-right">
          <Badge :variant="scoreVariant(row.atmosphere)" class="tabular">
            {{ row.atmosphere }}
          </Badge>
        </TableCell>
        <TableCell class="text-right tabular">{{ row.alerts }}</TableCell>
        <TableCell class="text-right tabular hidden md:table-cell text-muted-foreground">
          {{ row.activity }}
        </TableCell>
        <TableCell class="text-right">
          <span
            :class="[
              'inline-flex items-center gap-1 text-xs tabular',
              row.trend >= 0 ? 'text-success' : 'text-destructive',
            ]"
          >
            <component
              :is="row.trend >= 0 ? ArrowUpRight : ArrowDownRight"
              class="size-3"
            />
            {{ row.trend > 0 ? '+' : '' }}{{ row.trend.toFixed(1) }}%
          </span>
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
