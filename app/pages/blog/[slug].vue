<script setup lang="ts">
import { ArrowRight, ArrowLeft, Calendar, CalendarCheck } from 'lucide-vue-next'
import type { BlogPost } from '~/types/database'

const route = useRoute()
const { locale, t } = useI18n()
const localePath = useLocalePath()
const { fetchPostBySlug, fetchPublishedPosts } = useBlog()

const post = ref<BlogPost | null>(null)
const allPosts = ref<BlogPost[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const [current, list] = await Promise.all([
      fetchPostBySlug(String(route.params.slug)),
      fetchPublishedPosts(),
    ])
    post.value = current
    allPosts.value = list
  } catch {
    post.value = null
  } finally {
    loading.value = false
  }
})

const relatedPosts = computed(() => {
  if (!post.value) return []
  const others = allPosts.value.filter((p) => p.slug !== post.value?.slug)
  return others.slice(0, 3)
})

const title = computed(() => {
  if (!post.value) return t('nav.blog')
  return locale.value === 'ar' ? post.value.title_ar : post.value.title_en
})

useHead(() => ({
  title: `${title.value} | ${t('brand.name')}`,
}))

const paragraphs = computed(() => {
  if (!post.value) return []
  const raw = locale.value === 'ar' ? post.value.content_ar : post.value.content_en
  return raw.split(/\n\n+/).filter(Boolean)
})

const formatDate = (iso: string) => {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(iso))
}
</script>

<template>
  <div class="bg-slate-50/60 py-12 transition-colors dark:bg-slate-950 sm:py-16">
    <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
      <NuxtLink
        :to="localePath('/blog')"
        class="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
      >
        <ArrowRight v-if="locale === 'ar'" class="h-4 w-4" />
        <ArrowLeft v-else class="h-4 w-4" />
        <span>{{ $t('blog.backToBlog') }}</span>
      </NuxtLink>

      <div v-if="loading" class="mt-8 h-96 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800"></div>

      <article v-else-if="post" class="mt-6 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <div class="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            :src="post.cover_image || '/images/about-clinic.jpg'"
            :alt="title"
            class="block h-full w-full object-cover"
          />
        </div>

        <div class="p-6 sm:p-10">
          <div class="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span class="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              {{ locale === 'ar' ? post.category_ar : post.category_en }}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <Calendar class="h-4 w-4" />
              {{ formatDate(post.created_at) }}
            </span>
          </div>

          <h1 class="mt-4 text-2xl font-black leading-tight text-slate-900 dark:text-white sm:text-4xl">
            {{ title }}
          </h1>

          <div class="mt-6 space-y-5 text-base leading-loose text-slate-700 dark:text-slate-300 sm:text-lg">
            <p v-for="(para, idx) in paragraphs" :key="idx" class="whitespace-pre-line">
              {{ para }}
            </p>
          </div>
        </div>
      </article>

      <div v-else class="mt-8 rounded-3xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <p class="text-base font-semibold text-slate-600 dark:text-slate-300">{{ $t('blog.empty') }}</p>
      </div>

      <!-- Booking CTA -->
      <div class="mt-10 rounded-3xl bg-emerald-800 p-8 text-center text-white shadow-lg">
        <h2 class="text-xl font-black sm:text-2xl">{{ $t('blog.ctaTitle') }}</h2>
        <p class="mt-2 text-sm text-emerald-100 sm:text-base">{{ $t('blog.ctaDesc') }}</p>
        <NuxtLink
          :to="localePath('/#booking')"
          class="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-extrabold text-emerald-800 transition hover:bg-emerald-50"
        >
          <CalendarCheck class="h-4 w-4" />
          <span>{{ $t('blog.ctaButton') }}</span>
        </NuxtLink>
      </div>

      <!-- Related Articles -->
      <section v-if="relatedPosts.length > 0" class="mt-12">
        <h2 class="text-xl font-black text-slate-900 dark:text-white sm:text-2xl">
          {{ $t('blog.relatedTitle') }}
        </h2>

        <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="item in relatedPosts"
            :key="item.id"
            class="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
          >
            <div class="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
              <img
                :src="item.cover_image || '/images/about-clinic.jpg'"
                :alt="locale === 'ar' ? item.title_ar : item.title_en"
                class="h-full w-full object-cover"
              />
              <span class="absolute top-3 start-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-emerald-800 backdrop-blur-sm">
                {{ locale === 'ar' ? item.category_ar : item.category_en }}
              </span>
            </div>

            <div class="flex flex-1 flex-col p-5">
              <h3 class="text-base font-extrabold leading-snug text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
                {{ locale === 'ar' ? item.title_ar : item.title_en }}
              </h3>

              <p class="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {{ locale === 'ar' ? item.excerpt_ar : item.excerpt_en }}
              </p>

              <NuxtLink
                :to="localePath(`/blog/${item.slug}`)"
                class="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
              >
                <span>{{ $t('blog.readMore') }}</span>
                <ArrowLeft v-if="locale === 'ar'" class="h-3.5 w-3.5" />
                <ArrowRight v-else class="h-3.5 w-3.5" />
              </NuxtLink>
            </div>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>
