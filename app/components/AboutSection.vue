<script setup lang="ts">
import { CheckCircle2, Award } from 'lucide-vue-next'

const { tm, rt } = useI18n()

const bioParagraphs = computed(() => {
  const raw = tm('about.bioParagraphs') as unknown[]
  return Array.isArray(raw) ? raw.map((item) => rt(item as any)) : []
})

const points = computed(() => {
  const raw = tm('about.points') as unknown[]
  return Array.isArray(raw) ? raw.map((item) => rt(item as any)) : []
})
</script>

<template>
  <section id="about" class="scroll-mt-20 bg-slate-50/70 py-16 transition-colors dark:bg-slate-900/60 sm:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="grid items-center gap-10 lg:grid-cols-12">
        <div class="lg:col-span-5" data-aos="fade-up">
          <div class="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <Award class="h-4 w-4" />
            <span>{{ $t('about.badge') }}</span>
          </div>
          <h2 class="mt-4 text-2xl font-black text-slate-900 dark:text-white sm:text-4xl">
            {{ $t('about.title') }}
          </h2>
          <p class="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {{ $t('about.description') }}
          </p>

          <div class="mt-6 overflow-hidden rounded-3xl bg-white p-2 shadow-md ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800">
            <img
              src="/images/about-clinic.jpg"
              :alt="$t('brand.clinic')"
              class="block aspect-[4/3] w-full rounded-2xl object-cover"
            />
          </div>
        </div>

        <div class="lg:col-span-7 space-y-5" data-aos="fade-up" data-aos-delay="100">
          <!-- Clinic & Doctor Biography -->
          <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-emerald-900/10 dark:bg-slate-900 dark:ring-slate-800 sm:p-7">
            <div class="space-y-3.5 text-sm leading-loose text-slate-700 dark:text-slate-200 sm:text-[15px]">
              <p v-for="(para, idx) in bioParagraphs" :key="idx">
                {{ para }}
              </p>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div
              v-for="(point, idx) in points"
              :key="idx"
              class="flex items-start gap-3.5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 transition hover:shadow-md dark:bg-slate-900 dark:ring-slate-800"
            >
              <div class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <CheckCircle2 class="h-5 w-5" />
              </div>
              <p class="text-sm font-medium leading-relaxed text-slate-700 dark:text-slate-300">
                {{ point }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
