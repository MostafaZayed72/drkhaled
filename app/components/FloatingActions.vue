<script setup lang="ts">
import { ArrowUp, CalendarCheck } from 'lucide-vue-next'

const config = useRuntimeConfig()
const localePath = useLocalePath()
const showScrollTop = ref(false)

const whatsappUrl = computed(() => {
  const num = String(config.public.whatsappNumber || '').replace(/[^\d]/g, '')
  return `https://wa.me/${num}`
})

const handleScroll = () => {
  showScrollTop.value = window.scrollY > 300
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <div class="fixed bottom-5 end-5 z-50 flex flex-col items-end gap-3">
    <!-- Scroll to Top Button -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-3 scale-90"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-3 scale-90"
    >
      <button
        v-if="showScrollTop"
        type="button"
        @click="scrollToTop"
        :title="$t('floating.scrollTop')"
        :aria-label="$t('floating.scrollTop')"
        class="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg shadow-slate-900/25 ring-1 ring-white/15 transition hover:-translate-y-0.5 hover:bg-emerald-700"
      >
        <ArrowUp class="h-5 w-5" />
      </button>
    </Transition>

    <!-- Floating Book Now Button -->
    <NuxtLink
      :to="localePath('/#booking')"
      :title="$t('floating.book')"
      :aria-label="$t('floating.book')"
      class="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-3 text-xs font-extrabold text-white shadow-xl shadow-emerald-900/25 ring-1 ring-white/20 transition hover:scale-105 hover:bg-emerald-800 sm:text-sm"
    >
      <CalendarCheck class="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
      <span>{{ $t('floating.book') }}</span>
    </NuxtLink>

    <!-- Fixed Floating WhatsApp Button -->
    <a
      :href="whatsappUrl"
      target="_blank"
      rel="noopener noreferrer"
      :title="$t('floating.whatsapp')"
      :aria-label="$t('floating.whatsapp')"
      class="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-emerald-600/35 transition hover:scale-105 hover:bg-[#1ebe5d]"
    >
      <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-25"></span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        class="relative h-7 w-7 fill-current"
        aria-hidden="true"
      >
        <path
          d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.352.616 4.648 1.787 6.672L2.667 29.333l6.827-1.787a13.28 13.28 0 0 0 6.51 1.707h.005c7.363 0 13.324-5.973 13.324-13.337 0-3.56-1.387-6.907-3.907-9.427a13.24 13.24 0 0 0-9.422-3.822Zm0 24.346h-.004a11.04 11.04 0 0 1-5.632-1.544l-.404-.24-4.051 1.06 1.081-3.949-.263-.419a11.03 11.03 0 0 1-1.693-5.917c0-6.112 4.973-11.085 11.088-11.085 2.961 0 5.744 1.153 7.837 3.247a11.01 11.01 0 0 1 3.245 7.84c0 6.115-4.973 11.007-11.088 11.007Zm6.08-8.299c-.333-.167-1.971-.973-2.276-1.084-.306-.111-.528-.167-.75.167-.222.333-.861 1.084-1.055 1.306-.195.222-.389.25-.722.083-.333-.167-1.407-.519-2.68-1.655-.991-.884-1.66-1.975-1.854-2.309-.195-.333-.021-.513.146-.68.15-.149.333-.389.5-.583.167-.195.222-.333.333-.556.111-.222.056-.417-.028-.583-.083-.167-.75-1.806-1.028-2.473-.271-.651-.546-.563-.75-.574-.194-.01-.417-.012-.639-.012-.222 0-.583.083-.889.417-.306.333-1.167 1.139-1.167 2.778 0 1.639 1.194 3.223 1.361 3.445.167.222 2.35 3.588 5.694 5.031.795.344 1.416.549 1.9.703.798.254 1.525.218 2.099.132.64-.096 1.971-.806 2.249-1.584.278-.778.278-1.445.195-1.584-.084-.139-.306-.222-.639-.389Z"
        />
      </svg>
    </a>
  </div>
</template>
