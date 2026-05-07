<script setup lang="ts">
import { Download } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import PageHeading from '@/components/PageHeading.vue'
import TopChatsTable from '@/components/dashboard/TopChatsTable.vue'

import { useLiveStore } from '@/stores/live'
import { downloadJSON, timestampSlug } from '@/lib/export'

const live = useLiveStore()
const { t } = useI18n()

function exportChats() {
  downloadJSON(`pomogii-chats-${timestampSlug()}`, {
    generatedAt: new Date().toISOString(),
    count: live.chats.length,
    chats: live.chats,
  })
}
</script>

<template>
  <div class="space-y-6">
    <PageHeading
      :eyebrow="t('chatsPage.eyebrow')"
      :title="t('chatsPage.title')"
      :description="t('chatsPage.description')"
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="exportChats">
          <Download class="size-4" />
          {{ t('chatsPage.export') }}
        </Button>
      </template>
    </PageHeading>

    <Card>
      <CardHeader>
        <CardTitle>{{ t('chatsPage.chatsCount', { count: live.chats.length }) }}</CardTitle>
      </CardHeader>
      <CardContent class="pt-0">
        <TopChatsTable :rows="live.chats" />
      </CardContent>
    </Card>
  </div>
</template>
