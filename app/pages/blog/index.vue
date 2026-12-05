<script setup lang="ts">
import { Search, BookOpen, Calendar, ArrowLeft, ArrowRight } from 'lucide-vue-next'
import type { BlogPost } from '~/types/database'

const { locale, t } = useI18n()
const localePath = useLocalePath()
const { fetchPublishedPosts } = useBlog()

useHead({
  title: `${t('nav.blog')} | ${t('brand.name')}`,
})

const posts = ref<BlogPost[]>([])
const loading = ref(true)
const search = ref('')
const selectedCategory = ref('all')

onMounted(async () => {
  try {
    posts.value = await fetchPublishedPosts()
  } catch {
    posts.value = []
  } finally {
    loading.value = false
  }
})

const categories = computed(() => {
  const set = new Set<string>()
  for (const p of posts.value) {
    const cat = locale.value === 'ar' ? p.category_ar : p.category_en
    if (cat) set.add(cat)
  }
  return Array.from(set)
})

const filteredPosts = computed(() => {
  return posts.value.filter((p) => {
    const title = (locale.value === 'ar' ? p.title_ar : p.title_en).toLowerCase()
    const excerpt = (locale.value === 'ar' ? p.excerpt_ar : p.excerpt_en).toLowerCase()
    const cat = locale.value === 'ar' ? p.category_ar : p.category_en
    const matchesSearch = !search.value.trim() || title.includes(search.value.toLowerCase()) || excerpt.includes(search.value.toLowerCase())
    const matchesCat = selectedCategory.value === 'all' || cat === selectedCategory.value
    return matchesSearch && matchesCat
  })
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
  <div class="bg-slate-50/60 py-12 transition-colors dark:bg-slate-950 sm:py-16">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-2xl text-center" data-aos="fade-up">
        <span class="inline-block rounded-full bg-emerald-100 px-4 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          {{ $t('blog.badge') }}
        </span>
        <h1 class="mt-4 text-3xl font-black text-slate-900 dark:text-white sm:text-4xl">
          {{ $t('blog.title') }}
        </h1>
        <p class="mt-3 text-base text-slate-600 dark:text-slate-300">
          {{ $t('blog.subtitle') }}
        </p>
      </div>

      <!-- Search & Categories -->
      <div class="mt-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div class="relative w-full sm:max-w-xs">
          <Search class="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            v-model="search"
            type="text"
            :placeholder="$t('blog.searchPlaceholder')"
            class="w-full rounded-xl border border-slate-200 bg-white py-2.5 pe-4 ps-10 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            @click="selectedCategory = 'all'"
            class="rounded-xl px-4 py-2 text-xs font-bold transition"
            :class="selectedCategory === 'all' ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'"
          >
            {{ $t('blog.allCategories') }}
          </button>
          <button
            v-for="cat in categories"
            :key="cat"
            type="button"
            @click="selectedCategory = cat"
            class="rounded-xl px-4 py-2 text-xs font-bold transition"
            :class="selectedCategory === cat ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <!-- Posts Grid -->
      <div v-if="loading" class="mt-10 grid gap-6 md:grid-cols-3">
        <div v-for="i in 3" :key="i" class="h-72 animate-pulse rounded-3xl bg-slate-200/70"></div>
      </div>

      <div v-else-if="filteredPosts.length === 0" class="mt-12 rounded-3xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <BookOpen class="mx-auto h-12 w-12 text-slate-300" />
        <p class="mt-4 text-base font-semibold text-slate-600 dark:text-slate-300">{{ $t('blog.empty') }}</p>
      </div>

      <div v-else class="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="post in filteredPosts"
          :key="post.id"
          class="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
        >
          <div class="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              :src="post.cover_image || '/images/about-clinic.jpg'"
              :alt="locale === 'ar' ? post.title_ar : post.title_en"
              class="h-full w-full object-cover"
            />
            <span class="absolute top-3 start-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-emerald-800">
              {{ locale === 'ar' ? post.category_ar : post.category_en }}
            </span>
          </div>

          <div class="flex flex-1 flex-col p-6">
            <div class="flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar class="h-3.5 w-3.5" />
              <span>{{ formatDate(post.created_at) }}</span>
            </div>

            <h2 class="mt-2.5 text-lg font-extrabold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
              {{ locale === 'ar' ? post.title_ar : post.title_en }}
            </h2>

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
  </div>
</template>
