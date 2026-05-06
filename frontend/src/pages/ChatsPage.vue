<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Download } from 'lucide-vue-next'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import PageHeading from '@/components/PageHeading.vue'
import TopChatsTable from '@/components/dashboard/TopChatsTable.vue'
import AddChatDialog from '@/components/chats/AddChatDialog.vue'

import { useMockStore } from '@/stores/mock'
import { downloadJSON, timestampSlug } from '@/lib/export'

const store = useMockStore()
const open = ref(false)

function exportChats() {
  downloadJSON(`pulse-chats-${timestampSlug()}`, {
    generatedAt: new Date().toISOString(),
    count: store.chats.length,
    chats: store.chats,
  })
}
</script>

<template>
  <div class="space-y-6">
    <PageHeading
      eyebrow="Chats"
      title="Все чаты под наблюдением"
      description="Каждый чат, в который добавлен бот Pulse. Atmosphere-score, активность, текущие инциденты."
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="exportChats">
          <Download class="size-4" />
          Экспорт
        </Button>
        <Button size="sm" @click="open = true">
          <Plus class="size-4" />
          Добавить чат
        </Button>
      </template>
    </PageHeading>

    <Card>
      <CardHeader>
        <CardTitle>{{ store.chats.length }} чатов</CardTitle>
      </CardHeader>
      <CardContent class="pt-0">
        <TopChatsTable :rows="store.chats" />
      </CardContent>
    </Card>

    <AddChatDialog v-model:open="open" />
  </div>
</template>
