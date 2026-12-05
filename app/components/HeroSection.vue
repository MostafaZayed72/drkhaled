<script setup lang="ts">
import { CalendarCheck, Sparkles, MapPin, ArrowDown, ShieldCheck } from 'lucide-vue-next'

const config = useRuntimeConfig()
const localePath = useLocalePath()
const imgError = ref(false)
const clinicImage = '/images/hero-clinic.jpg'
</script>

<template>
  <section class="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-white to-white py-14 transition-colors dark:from-slate-900 dark:via-slate-950 dark:to-slate-950 sm:py-20 lg:py-24">
    <!-- Subtle decorative blobs -->
    <div class="pointer-events-none absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-emerald-200/35 blur-3xl dark:bg-emerald-900/20"></div>
    <div class="pointer-events-none absolute bottom-0 end-1/4 h-72 w-72 rounded-full bg-teal-100/40 blur-3xl dark:bg-teal-900/15"></div>

    <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="grid items-center gap-12 lg:grid-cols-12">
        <!-- Text Column -->
        <div class="lg:col-span-7" data-aos="fade-up">
          <div class="inline-flex items-center gap-2 rounded-full bg-[#FBF3E4] px-4 py-1.5 text-xs font-bold text-[#9A6512] ring-1 ring-[#D4942A]/30 dark:bg-[#D4942A]/15 dark:text-[#F3C26B] dark:ring-[#D4942A]/30 sm:text-sm">
            <Sparkles class="h-4 w-4 text-[#D4942A]" />
            <span>{{ $t('hero.badge') }}</span>
          </div>

          <h1 class="mt-6 text-3xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.25rem]">
            {{ $t('hero.heading') }}
          </h1>

          <p class="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {{ $t('hero.subheading') }}
          </p>

          <div class="mt-8 flex flex-wrap items-center gap-4">
            <NuxtLink
              :to="localePath('/#booking')"
              class="inline-flex items-center gap-2.5 rounded-2xl bg-emerald-700 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-700/25 transition hover:-translate-y-0.5 hover:bg-emerald-800"
            >
              <CalendarCheck class="h-5 w-5" />
              <span>{{ $t('hero.ctaPrimary') }}</span>
            </NuxtLink>

            <NuxtLink
              :to="localePath('/#services')"
              class="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-base font-bold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:bg-slate-800"
            >
              <span>{{ $t('hero.ctaSecondary') }}</span>
              <ArrowDown class="h-4 w-4" />
            </NuxtLink>
          </div>

          <!-- Trust Stats -->
          <div class="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-8 dark:border-slate-800 sm:gap-6">
            <div>
              <div class="text-xl font-black text-emerald-700 dark:text-emerald-400 sm:text-2xl">{{ $t('hero.stat1Value') }}</div>
              <div class="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">{{ $t('hero.stat1Label') }}</div>
            </div>
            <div>
              <div class="text-xl font-black text-emerald-700 dark:text-emerald-400 sm:text-2xl">{{ $t('hero.stat2Value') }}</div>
              <div class="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">{{ $t('hero.stat2Label') }}</div>
            </div>
            <div>
              <div class="text-xl font-black text-emerald-700 dark:text-emerald-400 sm:text-2xl">{{ $t('hero.stat3Value') }}</div>
              <div class="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">{{ $t('hero.stat3Label') }}</div>
            </div>
          </div>
        </div>

        <!-- Clinic Profile Card -->
        <div class="lg:col-span-5" data-aos="fade-up" data-aos-delay="120">
          <div class="relative mx-auto max-w-md rounded-3xl bg-white p-5 shadow-xl shadow-emerald-950/5 ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800 sm:p-6">
            <div class="relative aspect-[4/3] overflow-hidden rounded-2xl bg-emerald-50 dark:bg-slate-800">
              <img
                v-if="!imgError"
                :src="clinicImage"
                :alt="$t('brand.clinic')"
                class="h-full w-full object-cover"
                @error="imgError = true"
              />
              <div v-else class="flex h-full flex-col items-center justify-center p-8 text-center text-slate-700 dark:text-white">
                <div class="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 ring-2 ring-emerald-200">
                  <ShieldCheck class="h-10 w-10 text-emerald-700" />
                </div>
                <div class="mt-4 text-xl font-black">{{ $t('brand.name') }}</div>
                <div class="mt-1 text-sm font-medium text-emerald-700">{{ $t('brand.clinic') }}</div>
              </div>
            </div>

            <div class="mt-5">
              <h2 class="text-lg font-extrabold text-emerald-800 dark:text-white">{{ $t('brand.name') }}</h2>
              <p class="text-xs font-bold text-[#D4942A]">{{ $t('hero.cardSubtitle') }}</p>
              <p class="mt-2.5 flex items-start gap-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                <MapPin class="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>{{ $t('hero.cardBio') }}</span>
              </p>
              <a
                :href="config.public.mapsUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
              >
                <MapPin class="h-3.5 w-3.5" />
                <span>{{ $t('contact.openMap') }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
