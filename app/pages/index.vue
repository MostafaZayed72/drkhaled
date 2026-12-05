<script setup lang="ts">
const { t } = useI18n()

useHead({
  title: `${t('brand.name')} | ${t('brand.clinic')}`,
})
</script>

<template>
  <div>
    <HeroSection />
    <AboutSection />
    <ServicesSection />
    <BookingSection />
    <ContactSection />
    <BlogSection />
  </div>
</template>
