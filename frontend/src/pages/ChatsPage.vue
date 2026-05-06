<script setup lang="ts">
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import PageHeading from '@/components/PageHeading.vue'
import TopChatsTable from '@/components/dashboard/TopChatsTable.vue'
import { useMockStore } from '@/stores/mock'

const store = useMockStore()
</script>

<template>
  <div class="space-y-6">
    <PageHeading
      eyebrow="Chats"
      title="Все чаты под наблюдением"
      description="Каждый чат, в который добавлен бот Pulse. Atmosphere-score, активность, текущие инциденты."
    />

    <Card>
      <CardHeader>
        <CardTitle>{{ store.chats.length }} чатов</CardTitle>
      </CardHeader>
      <CardContent class="pt-0">
        <TopChatsTable :rows="store.chats" />
      </CardContent>
    </Card>
  </div>
</template>
