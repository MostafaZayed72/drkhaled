<script setup lang="ts">
const head = useLocaleHead({
  dir: true,
  lang: true,
})

useHead(head)

const { initTheme } = useTheme()
onMounted(() => {
  initTheme()
})
</script>

<template>
  <div class="flex min-h-screen flex-col bg-white text-slate-900 font-sans antialiased transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
    <NuxtRouteAnnouncer />
    <AppHeader />
    <main class="flex-1">
      <NuxtPage />
    </main>
    <AppFooter />
    <FloatingActions />
  </div>
</template>
