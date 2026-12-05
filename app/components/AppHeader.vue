<script setup lang="ts">
import { Menu, X, Globe, CalendarCheck, Sun, Moon } from 'lucide-vue-next'

const { locale, locales } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const { isDark, toggleTheme } = useTheme()

const mobileOpen = ref(false)

const otherLocale = computed(() => {
  return locales.value.find((l) => l.code !== locale.value)
})

const navLinks = [
  { key: 'nav.home', to: '/' },
  { key: 'nav.about', to: '/#about' },
  { key: 'nav.services', to: '/#services' },
  { key: 'nav.booking', to: '/#booking' },
  { key: 'nav.contact', to: '/#contact' },
  { key: 'nav.blog', to: '/blog' },
]

const closeMobile = () => {
  mobileOpen.value = false
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/85 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-950/85">
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
      <!-- Brand -->
      <NuxtLink :to="localePath('/')" class="flex items-center gap-3 group" @click="closeMobile">
        <div class="h-12 w-12 overflow-hidden rounded-full bg-white p-0.5 shadow-sm ring-1 ring-emerald-700/15 transition-transform group-hover:scale-105">
          <img
            src="/images/logo.jpg"
            :alt="$t('brand.name')"
            class="h-full w-full object-contain"
          />
        </div>
        <div class="leading-tight">
          <div class="text-base font-extrabold text-emerald-800 dark:text-white sm:text-lg">
            {{ $t('brand.name') }}
          </div>
          <div class="text-xs font-bold text-[#D4942A]">
            {{ $t('brand.clinic') }} · {{ $t('brand.title') }}
          </div>
        </div>
      </NuxtLink>

      <!-- Desktop Nav -->
      <nav class="hidden items-center gap-5 lg:flex">
        <NuxtLink
          v-for="link in navLinks"
          :key="link.key"
          :to="localePath(link.to)"
          class="text-sm font-semibold text-slate-700 transition hover:text-emerald-700 dark:text-slate-200 dark:hover:text-emerald-400"
        >
          {{ $t(link.key) }}
        </NuxtLink>
      </nav>

      <!-- Actions -->
      <div class="hidden items-center gap-2.5 lg:flex">
        <button
          type="button"
          @click="toggleTheme"
          class="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:bg-slate-800"
          :aria-label="isDark ? 'Light Mode' : 'Dark Mode'"
        >
          <Sun v-if="isDark" class="h-4 w-4 text-amber-400" />
          <Moon v-else class="h-4 w-4" />
        </button>

        <NuxtLink
          v-if="otherLocale"
          :to="switchLocalePath(otherLocale.code)"
          class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Globe class="h-4 w-4" />
          <span>{{ otherLocale.name }}</span>
        </NuxtLink>

        <NuxtLink
          :to="localePath('/#booking')"
          class="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-emerald-700/20 transition hover:bg-emerald-800"
        >
          <CalendarCheck class="h-4 w-4" />
          <span>{{ $t('nav.bookNow') }}</span>
        </NuxtLink>
      </div>

      <!-- Mobile Toggle -->
      <div class="flex items-center gap-2 lg:hidden">
        <button
          type="button"
          @click="toggleTheme"
          class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200"
          :aria-label="isDark ? 'Light Mode' : 'Dark Mode'"
        >
          <Sun v-if="isDark" class="h-4 w-4 text-amber-400" />
          <Moon v-else class="h-4 w-4" />
        </button>

        <NuxtLink
          v-if="otherLocale"
          :to="switchLocalePath(otherLocale.code)"
          class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
        >
          <Globe class="h-3.5 w-3.5" />
          <span>{{ otherLocale.code.toUpperCase() }}</span>
        </NuxtLink>

        <button
          type="button"
          class="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          @click="mobileOpen = !mobileOpen"
          aria-label="Toggle Menu"
        >
          <X v-if="mobileOpen" class="h-6 w-6" />
          <Menu v-else class="h-6 w-6" />
        </button>
      </div>
    </div>

    <!-- Mobile Menu -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="mobileOpen" class="border-t border-slate-100 bg-white px-4 pb-5 pt-3 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
        <div class="flex flex-col gap-2">
          <NuxtLink
            v-for="link in navLinks"
            :key="link.key"
            :to="localePath(link.to)"
            class="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-emerald-400"
            @click="closeMobile"
          >
            {{ $t(link.key) }}
          </NuxtLink>
          <NuxtLink
            :to="localePath('/#booking')"
            class="mt-2 flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white"
            @click="closeMobile"
          >
            <CalendarCheck class="h-4 w-4" />
            <span>{{ $t('nav.bookNow') }}</span>
          </NuxtLink>
        </div>
      </div>
    </Transition>
  </header>
</template>
