import AOS from 'aos'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
    })
  })

  nuxtApp.hook('page:finish', () => {
    AOS.refresh()
  })
})
