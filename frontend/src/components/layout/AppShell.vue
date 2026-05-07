<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { RouterView } from 'vue-router'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
import LoginDialog from '@/components/auth/LoginDialog.vue'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useLiveStore } from '@/stores/live'

const live = useLiveStore()

onMounted(() => {
  live.start()
})

onBeforeUnmount(() => {
  live.stop()
})
</script>

<template>
  <TooltipProvider>
    <div class="flex min-h-screen">
      <AppSidebar />
      <div class="flex-1 flex flex-col min-w-0">
        <AppHeader />
        <main class="flex-1 px-4 md:px-6 py-6">
          <div class="mx-auto w-full max-w-[1400px]">
            <RouterView v-slot="{ Component, route }">
              <Transition name="fade" mode="out-in">
                <component :is="Component" :key="route.path" />
              </Transition>
            </RouterView>
          </div>
        </main>
      </div>
    </div>
    <LoginDialog />
  </TooltipProvider>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 200ms ease,
    transform 200ms ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-2px);
}
</style>
