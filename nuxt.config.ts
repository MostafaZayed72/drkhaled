import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/i18n',
    '@nuxt/fonts',
  ],

  css: [
    '~/assets/css/main.css',
    'aos/dist/aos.css',
  ],

  vite: {
    plugins: [
      tailwindcss(),
    ],
  },

  runtimeConfig: {
    public: {
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL || '',
      supabaseAnonKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY || '',
      whatsappNumber: process.env.NUXT_PUBLIC_WHATSAPP_NUMBER || '201286452780',
      facebookUrl:
        process.env.NUXT_PUBLIC_FACEBOOK_URL ||
        'https://www.facebook.com/profile.php?id=61554771518942',
      mapsUrl: process.env.NUXT_PUBLIC_MAPS_URL || 'https://maps.app.goo.gl/aGk7ZxuqKBpSFcq68',
    },
  },

  fonts: {
    families: [
      {
        name: 'Tajawal',
        provider: 'google',
        weights: [200, 300, 400, 500, 700, 800, 900],
      },
    ],
  },

  i18n: {
    baseUrl: 'https://www.drkhaledelshakankiry.com',
    locales: [
      {
        code: 'ar',
        name: 'العربية',
        language: 'ar-EG',
        dir: 'rtl',
        file: 'ar.json',
      },
      {
        code: 'en',
        name: 'English',
        language: 'en-US',
        dir: 'ltr',
        file: 'en.json',
      },
    ],
    defaultLocale: 'ar',
    strategy: 'prefix_except_default',
    langDir: 'locales',
  },

  app: {
    head: {
      title: 'أ.د. خالد الشقنقيري | استشاري الطب التجميلي والحقن والغرز التجميلية',
      link: [
        {
          rel: 'icon',
          type: 'image/jpeg',
          href: '/images/logo.jpg',
        },
        {
          rel: 'apple-touch-icon',
          href: '/images/logo.jpg',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Tajawal:wght@200;300;400;500;700;800;900&display=swap',
        },
      ],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'الموقع الرسمي للأستاذ الدكتور خالد الشقنقيري - خبرة 25 عاماً في الحقن التجميلي والغرز التجميلية تحت الجلد ومحفزات الكولاجين وجميع الإجراءات التجميلية بمصر والخليج وإيطاليا. احجز موعدك في أقرب فرع لك.',
        },
      ],
    },
  },
})
