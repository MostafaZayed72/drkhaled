<script setup lang="ts">
import { BookOpen, ArrowLeft, ArrowRight, Calendar } from 'lucide-vue-next'
import type { BlogPost } from '~/types/database'

const { locale } = useI18n()
const localePath = useLocalePath()
const { fetchPublishedPosts } = useBlog()

const posts = ref<BlogPost[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    posts.value = await fetchPublishedPosts(3)
  } catch {
    posts.value = []
  } finally {
    loading.value = false
  }
})

const formatDate = (iso: string) => {
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(iso))
}
</script>

<template>
  <section id="blog" class="scroll-mt-20 bg-white py-16 transition-colors dark:bg-slate-950 sm:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end" data-aos="fade-up">
        <div>
          <span class="inline-block rounded-full bg-emerald-100 px-4 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            {{ $t('blog.badge') }}
          </span>
          <h2 class="mt-4 text-2xl font-black text-slate-900 dark:text-white sm:text-4xl">
            {{ $t('blog.title') }}
          </h2>
          <p class="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            {{ $t('blog.subtitle') }}
          </p>
        </div>

        <NuxtLink
          :to="localePath('/blog')"
          class="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span>{{ $t('blog.allPosts') }}</span>
          <ArrowLeft v-if="locale === 'ar'" class="h-4 w-4" />
          <ArrowRight v-else class="h-4 w-4" />
        </NuxtLink>
      </div>

      <div v-if="loading" class="mt-10 grid gap-6 md:grid-cols-3">
        <div v-for="i in 3" :key="i" class="h-72 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-800"></div>
      </div>

      <div
        v-else-if="posts.length === 0"
        class="mt-10 rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 p-10 text-center dark:border-slate-800 dark:bg-slate-900/50"
      >
        <BookOpen class="mx-auto h-10 w-10 text-emerald-700/60 dark:text-emerald-400/60" />
      </div>

      <div v-else class="mt-10 grid gap-6 md:grid-cols-3">
        <article
          v-for="(post, idx) in posts"
          :key="post.id"
          data-aos="fade-up"
          :data-aos-delay="idx * 90"
          class="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
        >
          <div class="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              :src="post.cover_image || '/images/about-clinic.jpg'"
              :alt="locale === 'ar' ? post.title_ar : post.title_en"
              class="h-full w-full object-cover"
            />

            <span class="absolute top-3 start-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-emerald-800 backdrop-blur-sm">
              {{ locale === 'ar' ? post.category_ar : post.category_en }}
            </span>
          </div>

          <div class="flex flex-1 flex-col p-6">
            <div class="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <Calendar class="h-3.5 w-3.5" />
              <span>{{ formatDate(post.created_at) }}</span>
            </div>

            <h3 class="mt-2.5 text-lg font-extrabold leading-snug text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
              {{ locale === 'ar' ? post.title_ar : post.title_en }}
            </h3>

            <p class="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {{ locale === 'ar' ? post.excerpt_ar : post.excerpt_en }}
            </p>

            <NuxtLink
              :to="localePath(`/blog/${post.slug}`)"
              class="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
            >
              <span>{{ $t('blog.readMore') }}</span>
              <ArrowLeft v-if="locale === 'ar'" class="h-4 w-4" />
              <ArrowRight v-else class="h-4 w-4" />
            </NuxtLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
