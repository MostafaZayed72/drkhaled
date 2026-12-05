<script setup lang="ts">
import {
  ShieldCheck,
  Sparkles,
  Activity,
  Layers,
  Sun,
  SlidersHorizontal,
  HeartHandshake,
} from 'lucide-vue-next'

const { tm, rt } = useI18n()

const icons = [
  ShieldCheck,
  Sparkles,
  Activity,
  Layers,
  Sun,
  SlidersHorizontal,
  HeartHandshake,
]

const services = computed(() => {
  const raw = tm('services.items') as Array<{ title: unknown; desc: unknown }>
  if (!Array.isArray(raw)) return []
  return raw.map((item, idx) => ({
    title: rt(item.title as any),
    desc: rt(item.desc as any),
    icon: icons[idx % icons.length],
  }))
})
</script>

<template>
  <section id="services" class="scroll-mt-20 bg-white py-16 transition-colors dark:bg-slate-950 sm:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-2xl text-center" data-aos="fade-up">
        <span class="inline-block rounded-full bg-emerald-100 px-4 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          {{ $t('services.badge') }}
        </span>
        <h2 class="mt-4 text-2xl font-black text-slate-900 dark:text-white sm:text-4xl">
          {{ $t('services.title') }}
        </h2>
        <p class="mt-3 text-base text-slate-600 dark:text-slate-300">
          {{ $t('services.subtitle') }}
        </p>
      </div>

      <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="(item, idx) in services"
          :key="idx"
          data-aos="fade-up"
          :data-aos-delay="(idx % 3) * 80"
          class="group rounded-3xl border border-slate-200/80 bg-slate-50/50 p-6 transition hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-lg hover:shadow-emerald-900/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/40 dark:hover:bg-slate-800/80"
        >
          <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-sm transition group-hover:scale-105 group-hover:bg-emerald-600">
            <component :is="item.icon" class="h-6 w-6" />
          </div>
          <h3 class="mt-5 text-lg font-extrabold text-slate-900 dark:text-white">
            {{ item.title }}
          </h3>
          <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {{ item.desc }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
