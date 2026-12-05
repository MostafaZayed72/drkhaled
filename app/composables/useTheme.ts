export function useTheme() {
  const isDark = useState<boolean>('theme_is_dark', () => false)

  const applyTheme = (dark: boolean) => {
    isDark.value = dark
    if (import.meta.client) {
      document.documentElement.classList.toggle('dark', dark)
      localStorage.setItem('drkhaled_theme', dark ? 'dark' : 'light')
    }
  }

  const initTheme = () => {
    if (!import.meta.client) return
    const saved = localStorage.getItem('drkhaled_theme')
    if (saved === 'dark') {
      applyTheme(true)
    } else if (saved === 'light') {
      applyTheme(false)
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      applyTheme(prefersDark)
    }
  }

  const toggleTheme = () => {
    applyTheme(!isDark.value)
  }

  return {
    isDark,
    initTheme,
    toggleTheme,
  }
}
