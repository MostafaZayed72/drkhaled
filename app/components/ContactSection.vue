<script setup lang="ts">
import { MapPin, Clock, Phone, ExternalLink, MessageCircle, Building2 } from 'lucide-vue-next'

const config = useRuntimeConfig()
const { tm, rt } = useI18n()

const branches = computed(() => {
  const raw = tm('contact.branchesList') as unknown[]
  return Array.isArray(raw) ? raw.map((b) => rt(b as any)) : []
})

const phoneNumbers = [
  '01286452780',
  '01286452785',
  '01029075143',
  '01286452781',
  '01281355559',
]

const whatsappUrl = computed(() => {
  const num = String(config.public.whatsappNumber || '').replace(/[^\d]/g, '')
  return `https://wa.me/${num}`
})
</script>

<template>
  <section id="contact" class="scroll-mt-20 bg-slate-50/70 py-16 transition-colors dark:bg-slate-900/60 sm:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-2xl text-center" data-aos="fade-up">
        <span class="inline-block rounded-full bg-emerald-100 px-4 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          {{ $t('contact.badge') }}
        </span>
        <h2 class="mt-4 text-2xl font-black text-slate-900 dark:text-white sm:text-4xl">
          {{ $t('contact.title') }}
        </h2>
        <p class="mt-3 text-base text-slate-600 dark:text-slate-300">
          {{ $t('contact.subtitle') }}
        </p>
      </div>

      <!-- 8 Branches Grid -->
      <div class="mt-10 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800 sm:p-8" data-aos="fade-up">
        <div class="flex items-center gap-3">
          <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            <Building2 class="h-5 w-5" />
          </div>
          <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">
            {{ $t('contact.branchesTitle') }}
          </h3>
        </div>

        <div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div
            v-for="branch in branches"
            :key="branch"
            class="flex items-center gap-2.5 rounded-2xl border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 text-sm font-bold text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
          >
            <MapPin class="h-4 w-4 shrink-0 text-[#D4942A]" />
            <span>{{ branch }}</span>
          </div>
        </div>
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-12">
        <!-- Smouha Alexandria Address & Working Hours -->
        <div class="lg:col-span-6 space-y-5" data-aos="fade-up">
          <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800 sm:p-8">
            <div class="flex items-start gap-4">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <MapPin class="h-6 w-6" />
              </div>
              <div>
                <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">
                  {{ $t('contact.smouhaTitle') }}
                </h3>
                <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                  {{ $t('contact.addressText') }}
                </p>
                <a
                  :href="config.public.mapsUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 sm:text-sm"
                >
                  <MapPin class="h-4 w-4" />
                  <span>{{ $t('contact.openMap') }}</span>
                  <ExternalLink class="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800 sm:p-8">
            <div class="flex items-start gap-4">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FBF3E4] text-[#9A6512] dark:bg-[#D4942A]/15 dark:text-[#F3C26B]">
                <Clock class="h-6 w-6" />
              </div>
              <div>
                <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">
                  {{ $t('contact.hoursTitle') }}
                </h3>
                <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                  {{ $t('contact.hoursText') }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Phone Numbers & Social Links -->
        <div class="lg:col-span-6" data-aos="fade-up" data-aos-delay="100">
          <div class="h-full rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800 sm:p-8">
            <div class="flex items-center gap-3">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-white">
                <Phone class="h-6 w-6" />
              </div>
              <div>
                <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">
                  {{ $t('contact.phonesTitle') }}
                </h3>
                <p class="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {{ $t('brand.name') }} — {{ $t('brand.title') }}
                </p>
              </div>
            </div>

            <div class="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                v-for="num in phoneNumbers"
                :key="num"
                :href="`tel:${num}`"
                dir="ltr"
                class="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-extrabold text-slate-800 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:border-emerald-500 dark:hover:bg-slate-800"
              >
                <span class="tracking-wide">{{ num }}</span>
                <Phone class="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              </a>
            </div>

            <div class="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                :href="whatsappUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#1ebe5d]"
              >
                <MessageCircle class="h-4 w-4" />
                <span>{{ $t('footer.whatsappChat') }}</span>
              </a>

              <a
                :href="config.public.facebookUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-extrabold text-slate-800 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-800/80"
              >
                <ExternalLink class="h-4 w-4 text-blue-500" />
                <span>{{ $t('footer.followUs') }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
