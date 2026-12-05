<script setup lang="ts">
import { MessageCircle, ExternalLink, MapPin } from 'lucide-vue-next'

const config = useRuntimeConfig()
const localePath = useLocalePath()

const whatsappUrl = computed(() => {
  const num = String(config.public.whatsappNumber || '').replace(/[^\d]/g, '')
  return `https://wa.me/${num}`
})
</script>

<template>
  <footer class="border-t border-slate-200 bg-slate-950 text-slate-300">
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid gap-10 md:grid-cols-3">
        <!-- Brand Info -->
        <div>
          <div class="flex items-center gap-3">
            <div class="h-12 w-12 overflow-hidden rounded-full bg-white p-0.5 shadow-sm">
              <img src="/images/logo.jpg" :alt="$t('brand.name')" class="h-full w-full object-contain" />
            </div>
            <div>
              <div class="text-lg font-extrabold text-white">{{ $t('brand.name') }}</div>
              <div class="text-xs font-bold text-[#D4942A]">{{ $t('brand.clinic') }} · {{ $t('brand.title') }}</div>
            </div>
          </div>
          <p class="mt-4 text-sm leading-relaxed text-slate-400">
            {{ $t('footer.about') }}
          </p>
        </div>

        <!-- Quick Links -->
        <div>
          <h3 class="text-sm font-bold uppercase tracking-wider text-white">
            {{ $t('footer.quickLinks') }}
          </h3>
          <ul class="mt-4 space-y-2.5 text-sm">
            <li>
              <NuxtLink :to="localePath('/')" class="transition hover:text-emerald-400">
                {{ $t('nav.home') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/#about')" class="transition hover:text-emerald-400">
                {{ $t('nav.about') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/#services')" class="transition hover:text-emerald-400">
                {{ $t('nav.services') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/#booking')" class="transition hover:text-emerald-400">
                {{ $t('nav.booking') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/#contact')" class="transition hover:text-emerald-400">
                {{ $t('nav.contact') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/blog')" class="transition hover:text-emerald-400">
                {{ $t('nav.blog') }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Contact & Social -->
        <div>
          <h3 class="text-sm font-bold uppercase tracking-wider text-white">
            {{ $t('footer.contact') }}
          </h3>
          <div class="mt-4 flex flex-col gap-3">
            <a
              :href="whatsappUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2.5 rounded-xl bg-emerald-600/15 px-4 py-2.5 text-sm font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-600/25"
            >
              <MessageCircle class="h-4 w-4" />
              <span>{{ $t('footer.whatsappChat') }}</span>
            </a>

            <a
              :href="config.public.facebookUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-slate-800 transition hover:bg-slate-800"
            >
              <ExternalLink class="h-4 w-4 text-blue-400" />
              <span>{{ $t('footer.followUs') }}</span>
            </a>

            <a
              :href="config.public.mapsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-slate-800 transition hover:bg-slate-800"
            >
              <MapPin class="h-4 w-4 text-[#D4942A]" />
              <span>{{ $t('contact.openMap') }}</span>
            </a>
          </div>
        </div>
      </div>

      <div class="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
        <div>© {{ new Date().getFullYear() }} {{ $t('footer.rights') }}</div>
      </div>
    </div>
  </footer>
</template>
