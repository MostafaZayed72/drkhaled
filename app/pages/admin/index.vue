<script setup lang="ts">
import {
  Calendar,
  Users,
  FileText,
  LogOut,
  Plus,
  Trash2,
  Check,
  XCircle,
  Lock,
  Edit3,
  AlertCircle,
  Sparkles,
  Shield,
  UserPlus,
} from 'lucide-vue-next'
import type {
  AppointmentSlot,
  BlogPost,
  BookingStatus,
  BookingWithSlot,
  DashboardUser,
  UserRole,
  WeeklyScheduleDay,
} from '~/types/database'

const { t, locale, tm, rt } = useI18n()
const { supabase, isConfigured } = useSupabase()
const {
  fetchAllSlotsAdmin,
  bookSlot,
  createSlots,
  generateStandardSchedule,
  deleteSlot,
  fetchBookingsAdmin,
  updateBookingStatus,
  updateBookingDetails,
  cancelAndReleaseBooking,
  fetchWeeklyScheduleAdmin,
  saveWeekdaySchedule,
} = useAppointments()
const { fetchAllPostsAdmin, upsertPost, seedDefaultPosts, deletePost } = useBlog()
const { loginWithRole, fetchUsersAdmin, upsertUserAdmin, deleteUserAdmin } = useDashboardUsers()

useHead({
  title: `${t('admin.title')} | ${t('brand.name')}`,
})

// Auth state & RBAC
const isAuthenticated = ref(false)
const authLoading = ref(true)
const currentUser = ref<DashboardUser | null>(null)
const loginForm = reactive({ username: '', password: '' })
const loginError = ref('')

const canManageSlots = computed(() => currentUser.value?.role === 'admin')
const canManageBookings = computed(() => currentUser.value?.role === 'admin' || currentUser.value?.role === 'receptionist')
const canManageBlog = computed(() => currentUser.value?.role === 'admin' || currentUser.value?.role === 'editor')
const canManageUsers = computed(() => currentUser.value?.role === 'admin')

const branches = computed(() => {
  const raw = tm('contact.branchesList') as unknown[]
  return Array.isArray(raw) ? raw.map((b) => rt(b as any)) : []
})

// Dashboard Tabs
const activeTab = ref<'slots' | 'bookings' | 'blog' | 'users'>('slots')
const slots = ref<AppointmentSlot[]>([])
const bookings = ref<BookingWithSlot[]>([])
const posts = ref<BlogPost[]>([])
const users = ref<DashboardUser[]>([])
const weeklySchedule = ref<WeeklyScheduleDay[]>([])
const selectedWeekday = ref<number>(4)
const newWeekdaySlot = reactive({ start_time: '14:00', end_time: '14:45' })
const savingWeekday = ref(false)
const dashboardError = ref('')
const dashboardSuccess = ref('')

const weekdayOptions = computed(() => [
  { day: 6, labelAr: 'السبت', labelEn: 'Saturday' },
  { day: 0, labelAr: 'الأحد', labelEn: 'Sunday' },
  { day: 1, labelAr: 'الاثنين', labelEn: 'Monday' },
  { day: 2, labelAr: 'الثلاثاء', labelEn: 'Tuesday' },
  { day: 3, labelAr: 'الأربعاء', labelEn: 'Wednesday' },
  { day: 4, labelAr: 'الخميس', labelEn: 'Thursday' },
  { day: 5, labelAr: 'الجمعة', labelEn: 'Friday' },
])

const activeWeekdayConfig = computed(() => {
  return (
    weeklySchedule.value.find((w) => w.day_of_week === selectedWeekday.value) ?? {
      day_of_week: selectedWeekday.value,
      is_active: selectedWeekday.value !== 5,
      slots: [],
    }
  )
})

const stats = computed(() => {
  const totalSlots = slots.value.length
  const availableSlots = slots.value.filter((s) => !s.is_booked).length
  const totalBookings = bookings.value.length
  const pendingBookings = bookings.value.filter((b) => b.status === 'pending').length
  return { totalSlots, availableSlots, totalBookings, pendingBookings }
})

const today = new Date().toISOString().split('T')[0] || ''
const filterDate = ref('')
const closeDayDate = ref(today)
const closingDay = ref(false)

const closeDayStats = computed(() => {
  const daySlots = slots.value.filter((s) => s.slot_date === closeDayDate.value)
  const openSlots = daySlots.filter((s) => !s.is_booked)
  const whatsappBookings = bookings.value.filter(
    (b) => b.appointment_slots?.slot_date === closeDayDate.value && b.patient_name === 'عميل واتساب',
  )
  return {
    total: daySlots.length,
    open: openSlots.length,
    openSlots,
    whatsappBookings,
  }
})

const handleCloseFullDay = async () => {
  if (!closeDayDate.value) return
  dashboardError.value = ''
  dashboardSuccess.value = ''
  const toClose = closeDayStats.value.openSlots
  if (toClose.length === 0) {
    dashboardError.value =
      locale.value === 'ar' ? 'لا توجد مواعيد متاحة لإغلاقها في هذا اليوم.' : 'No open slots left to close on this date.'
    return
  }

  closingDay.value = true
  try {
    await Promise.all(
      toClose.map(async (s) => {
        const created = await bookSlot({
          slotId: s.id,
          branch: 'مصر الجديدة',
          patientName: 'عميل واتساب',
          patientPhone: 'واتساب',
          consultationType: 'clinic',
          notes: 'إغلاق اليوم بالكامل - عميل واتساب',
        })
        await updateBookingStatus(created.id, 'confirmed')
      }),
    )
    dashboardSuccess.value =
      locale.value === 'ar'
        ? `تم إغلاق جميع مواعيد يوم ${closeDayDate.value} بالكامل (${toClose.length} موعد).`
        : `Closed all ${toClose.length} open slots on ${closeDayDate.value}.`
    await loadDashboardData()
  } catch (err: any) {
    dashboardError.value = err?.message || 'Error'
  } finally {
    closingDay.value = false
  }
}

const handleReopenDayWhatsapp = async () => {
  if (!closeDayDate.value) return
  dashboardError.value = ''
  dashboardSuccess.value = ''
  const toRelease = closeDayStats.value.whatsappBookings
  if (toRelease.length === 0) return

  closingDay.value = true
  try {
    await Promise.all(toRelease.map((b) => cancelAndReleaseBooking(b.id)))
    dashboardSuccess.value =
      locale.value === 'ar'
        ? `تم إعادة فتح ${toRelease.length} موعد في يوم ${closeDayDate.value}.`
        : `Reopened ${toRelease.length} slots on ${closeDayDate.value}.`
    await loadDashboardData()
  } catch (err: any) {
    dashboardError.value = err?.message || 'Error'
  } finally {
    closingDay.value = false
  }
}

const filteredSlots = computed(() => {
  if (!filterDate.value) return slots.value
  return slots.value.filter((s) => s.slot_date === filterDate.value)
})

const singleSlot = reactive({
  date: today,
  startTime: '14:00',
})

const bulkSlot = reactive({
  date: today,
  startTime: '14:00',
  endTime: '22:00',
  interval: 45,
})

const editingPostId = ref<string | null>(null)
const postForm = reactive({
  title_ar: '',
  title_en: '',
  slug: '',
  category_ar: 'الطب التجميلي',
  category_en: 'Aesthetic Medicine',
  excerpt_ar: '',
  excerpt_en: '',
  content_ar: '',
  content_en: '',
  cover_image: '/images/about-clinic.jpg',
  published: true,
})

const editingUserId = ref<string | null>(null)
const userForm = reactive({
  username: '',
  full_name: '',
  password: '',
  role: 'receptionist' as UserRole,
  is_active: true,
})

const ensureAllowedTab = () => {
  if (activeTab.value === 'slots' && !canManageSlots.value) {
    activeTab.value = canManageBlog.value ? 'blog' : 'bookings'
  } else if (activeTab.value === 'bookings' && !canManageBookings.value) {
    activeTab.value = canManageBlog.value ? 'blog' : 'slots'
  } else if (activeTab.value === 'blog' && !canManageBlog.value) {
    activeTab.value = canManageSlots.value ? 'slots' : 'bookings'
  } else if (activeTab.value === 'users' && !canManageUsers.value) {
    activeTab.value = canManageSlots.value ? 'slots' : 'blog'
  }
}

const loadDashboardData = async () => {
  if (!isAuthenticated.value || !isConfigured) return
  try {
    const [s, b, p, w, u] = await Promise.all([
      canManageSlots.value || canManageBookings.value ? fetchAllSlotsAdmin() : Promise.resolve([]),
      canManageBookings.value ? fetchBookingsAdmin() : Promise.resolve([]),
      canManageBlog.value ? fetchAllPostsAdmin() : Promise.resolve([]),
      canManageSlots.value ? fetchWeeklyScheduleAdmin().catch(() => []) : Promise.resolve([]),
      canManageUsers.value ? fetchUsersAdmin().catch(() => []) : Promise.resolve([]),
    ])
    slots.value = s
    bookings.value = b
    posts.value = p
    weeklySchedule.value = w
    users.value = u
    if (!newBookingForm.branch && branches.value.length > 0) {
      newBookingForm.branch = branches.value[0] ?? ''
    }
  } catch {
    // Handle gracefully
  }
}

onMounted(async () => {
  const rawUser = sessionStorage.getItem('drkhaled_admin_user')
  if (rawUser) {
    try {
      currentUser.value = JSON.parse(rawUser) as DashboardUser
      isAuthenticated.value = true
      ensureAllowedTab()
    } catch {
      sessionStorage.removeItem('drkhaled_admin_user')
    }
  }
  authLoading.value = false
  if (isAuthenticated.value) {
    await loadDashboardData()
  }
})

const handleLogin = async () => {
  loginError.value = ''
  try {
    const loggedInUser = await loginWithRole(loginForm.username, loginForm.password)
    currentUser.value = loggedInUser
    isAuthenticated.value = true
    sessionStorage.setItem('drkhaled_admin_user', JSON.stringify(loggedInUser))
    ensureAllowedTab()
    await loadDashboardData()
  } catch {
    loginError.value = t('admin.invalidCredentials')
  }
}

const handleLogout = async () => {
  isAuthenticated.value = false
  currentUser.value = null
  sessionStorage.removeItem('drkhaled_admin_user')
  if (supabase) {
    await supabase.auth.signOut()
  }
}

const handleAddSingleSlot = async () => {
  dashboardError.value = ''
  dashboardSuccess.value = ''
  try {
    const [h, m] = singleSlot.startTime.split(':').map(Number)
    const endMins = (h ?? 0) * 60 + (m ?? 0) + 45
    const endH = String(Math.floor(endMins / 60) % 24).padStart(2, '0')
    const endM = String(endMins % 60).padStart(2, '0')
    await createSlots([
      {
        slot_date: singleSlot.date,
        start_time: singleSlot.startTime,
        end_time: `${endH}:${endM}`,
        session_type: 'clinic',
      },
    ])
    dashboardSuccess.value = locale.value === 'ar' ? 'تمت إضافة الموعد بنجاح' : 'Slot added successfully'
    await loadDashboardData()
  } catch (err: any) {
    dashboardError.value = err?.message || 'Error'
  }
}

const handleBulkGenerate = async () => {
  dashboardError.value = ''
  dashboardSuccess.value = ''
  try {
    const [sh, sm] = bulkSlot.startTime.split(':').map(Number)
    const [eh, em] = bulkSlot.endTime.split(':').map(Number)
    let current = (sh ?? 0) * 60 + (sm ?? 0)
    const end = (eh ?? 0) * 60 + (em ?? 0)
    const duration = Math.max(15, Number(bulkSlot.interval) || 45)
    const breakMins = 15

    const generated: Array<{
      slot_date: string
      start_time: string
      end_time: string
      session_type: 'clinic'
    }> = []

    while (current + duration <= end) {
      const h = String(Math.floor(current / 60)).padStart(2, '0')
      const m = String(current % 60).padStart(2, '0')
      const endTotal = current + duration
      const ehStr = String(Math.floor(endTotal / 60)).padStart(2, '0')
      const emStr = String(endTotal % 60).padStart(2, '0')
      generated.push({
        slot_date: bulkSlot.date,
        start_time: `${h}:${m}`,
        end_time: `${ehStr}:${emStr}`,
        session_type: 'clinic',
      })
      current += duration + breakMins
    }

    if (generated.length > 0) {
      await createSlots(generated)
      dashboardSuccess.value = locale.value === 'ar' ? `تم توليد ${generated.length} موعد بنجاح` : `Generated ${generated.length} slots`
      await loadDashboardData()
    }
  } catch (err: any) {
    dashboardError.value = err?.message || 'Error'
  }
}

const handleAddWeekdaySlot = () => {
  const target = weeklySchedule.value.find((w) => w.day_of_week === selectedWeekday.value)
  if (!target) {
    weeklySchedule.value.push({
      day_of_week: selectedWeekday.value,
      is_active: true,
      slots: [{ start_time: newWeekdaySlot.start_time, end_time: newWeekdaySlot.end_time }],
    })
    return
  }
  const exists = target.slots.some((s) => s.start_time === newWeekdaySlot.start_time)
  if (!exists) {
    target.slots.push({ start_time: newWeekdaySlot.start_time, end_time: newWeekdaySlot.end_time })
    target.slots.sort((a, b) => a.start_time.localeCompare(b.start_time))
  }
}

const handleRemoveWeekdaySlot = (startTime: string) => {
  const target = weeklySchedule.value.find((w) => w.day_of_week === selectedWeekday.value)
  if (!target) return
  target.slots = target.slots.filter((s) => s.start_time !== startTime)
}

const handleToggleWeekdayActive = () => {
  let target = weeklySchedule.value.find((w) => w.day_of_week === selectedWeekday.value)
  if (!target) {
    target = { day_of_week: selectedWeekday.value, is_active: true, slots: [] }
    weeklySchedule.value.push(target)
  } else {
    target.is_active = !target.is_active
  }
}

const handleSaveWeekdaySchedule = async () => {
  dashboardError.value = ''
  dashboardSuccess.value = ''
  savingWeekday.value = true
  try {
    const cfg = activeWeekdayConfig.value
    await saveWeekdaySchedule(cfg.day_of_week, cfg.is_active, cfg.slots, 60)
    const dayLabel = weekdayOptions.value.find((d) => d.day === cfg.day_of_week)
    dashboardSuccess.value =
      locale.value === 'ar'
        ? `تم حفظ وتطبيق مواعيد يوم ${dayLabel?.labelAr} على جميع الأسابيع القادمة (60 يوم)`
        : `Saved & applied ${dayLabel?.labelEn} schedule to all upcoming weeks (60 days)`
    await loadDashboardData()
  } catch (err: any) {
    dashboardError.value = err?.message || 'Error'
  } finally {
    savingWeekday.value = false
  }
}

const handleGenerateStandard30Days = async () => {
  dashboardError.value = ''
  dashboardSuccess.value = ''
  try {
    await generateStandardSchedule(30)
    dashboardSuccess.value =
      locale.value === 'ar'
        ? 'تم توليد جدول 30 يوم (2م - 10م، والجمعة إجازة)'
        : 'Generated 30-day schedule (2 PM - 10 PM, Friday off)'
    await loadDashboardData()
  } catch (err: any) {
    dashboardError.value = err?.message || 'Error'
  }
}

const handleDeleteSlot = async (id: string) => {
  await deleteSlot(id)
  await loadDashboardData()
}

const handleStatusChange = async (id: string, status: 'confirmed' | 'completed') => {
  await updateBookingStatus(id, status)
  await loadDashboardData()
}

const handleCancelRelease = async (id: string) => {
  await cancelAndReleaseBooking(id)
  await loadDashboardData()
}

// Add & Edit Bookings (Admin & Secretary)
const showBookingForm = ref(false)
const editingBookingId = ref<string | null>(null)
const savingBooking = ref(false)
const bookingBranchFilter = ref('all')

const availableBookingSlots = computed(() => {
  return slots.value.filter((s) => !s.is_booked)
})

const filteredBookings = computed(() => {
  if (bookingBranchFilter.value === 'all') return bookings.value
  return bookings.value.filter((b) => b.branch === bookingBranchFilter.value)
})

const newBookingForm = reactive({
  slotId: '',
  branch: '',
  patientName: '',
  patientPhone: '',
  notes: '',
  status: 'confirmed' as BookingStatus,
})

const openAddBooking = () => {
  editingBookingId.value = null
  newBookingForm.slotId = availableBookingSlots.value[0]?.id || ''
  newBookingForm.branch = branches.value[0] || ''
  newBookingForm.patientName = ''
  newBookingForm.patientPhone = ''
  newBookingForm.notes = ''
  newBookingForm.status = 'confirmed'
  showBookingForm.value = true
}

const openEditBooking = (b: BookingWithSlot) => {
  editingBookingId.value = b.id
  newBookingForm.slotId = b.slot_id
  newBookingForm.branch = b.branch
  newBookingForm.patientName = b.patient_name
  newBookingForm.patientPhone = b.patient_phone
  newBookingForm.notes = b.notes || ''
  newBookingForm.status = b.status
  showBookingForm.value = true
}

const closeBookingForm = () => {
  showBookingForm.value = false
  editingBookingId.value = null
}

const handleSaveBooking = async () => {
  dashboardError.value = ''
  dashboardSuccess.value = ''
  savingBooking.value = true
  try {
    if (editingBookingId.value) {
      await updateBookingDetails({
        bookingId: editingBookingId.value,
        branch: newBookingForm.branch,
        patientName: newBookingForm.patientName,
        patientPhone: newBookingForm.patientPhone,
        notes: newBookingForm.notes,
        status: newBookingForm.status,
      })
      dashboardSuccess.value =
        locale.value === 'ar' ? 'تم تعديل الحجز بنجاح' : 'Booking updated successfully'
    } else {
      if (!newBookingForm.slotId) {
        dashboardError.value =
          locale.value === 'ar' ? 'يرجى اختيار موعد متاح' : 'Please select an available slot'
        return
      }
      const created = await bookSlot({
        slotId: newBookingForm.slotId,
        branch: newBookingForm.branch,
        patientName: newBookingForm.patientName,
        patientPhone: newBookingForm.patientPhone,
        consultationType: 'clinic',
        notes: newBookingForm.notes || undefined,
      })
      if (newBookingForm.status !== 'pending') {
        await updateBookingStatus(created.id, newBookingForm.status)
      }
      dashboardSuccess.value =
        locale.value === 'ar' ? 'تم إضافة الحجز بنجاح' : 'Booking added successfully'
    }
    closeBookingForm()
    await loadDashboardData()
  } catch (err: any) {
    dashboardError.value = err?.message || 'Error'
  } finally {
    savingBooking.value = false
  }
}

const resetPostForm = () => {
  editingPostId.value = null
  postForm.title_ar = ''
  postForm.title_en = ''
  postForm.slug = ''
  postForm.category_ar = 'الطب التجميلي'
  postForm.category_en = 'Aesthetic Medicine'
  postForm.excerpt_ar = ''
  postForm.excerpt_en = ''
  postForm.content_ar = ''
  postForm.content_en = ''
  postForm.cover_image = '/images/about-clinic.jpg'
  postForm.published = true
}

const editPost = (post: BlogPost) => {
  editingPostId.value = post.id
  postForm.title_ar = post.title_ar
  postForm.title_en = post.title_en
  postForm.slug = post.slug
  postForm.category_ar = post.category_ar || ''
  postForm.category_en = post.category_en || ''
  postForm.excerpt_ar = post.excerpt_ar
  postForm.excerpt_en = post.excerpt_en
  postForm.content_ar = post.content_ar
  postForm.content_en = post.content_en
  postForm.cover_image = post.cover_image || ''
  postForm.published = post.published
}

const handleSavePost = async () => {
  const autoSlug =
    postForm.slug.trim() ||
    postForm.title_en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') ||
    `post-${Date.now()}`

  await upsertPost({
    ...(editingPostId.value ? { id: editingPostId.value } : {}),
    slug: autoSlug,
    title_ar: postForm.title_ar,
    title_en: postForm.title_en,
    category_ar: postForm.category_ar,
    category_en: postForm.category_en,
    excerpt_ar: postForm.excerpt_ar,
    excerpt_en: postForm.excerpt_en,
    content_ar: postForm.content_ar,
    content_en: postForm.content_en,
    cover_image: postForm.cover_image || null,
    published: postForm.published,
  })

  resetPostForm()
  await loadDashboardData()
}

const handleSeedPosts = async () => {
  await seedDefaultPosts()
  await loadDashboardData()
}

const handleDeletePost = async (id: string) => {
  await deletePost(id)
  await loadDashboardData()
}

// Users & Roles Actions
const resetUserForm = () => {
  editingUserId.value = null
  userForm.username = ''
  userForm.full_name = ''
  userForm.password = ''
  userForm.role = 'receptionist'
  userForm.is_active = true
}

const editUser = (u: DashboardUser) => {
  editingUserId.value = u.id
  userForm.username = u.username
  userForm.full_name = u.full_name
  userForm.password = ''
  userForm.role = u.role
  userForm.is_active = u.is_active
}

const handleSaveUser = async () => {
  dashboardError.value = ''
  dashboardSuccess.value = ''
  try {
    await upsertUserAdmin({
      ...(editingUserId.value ? { id: editingUserId.value } : { username: userForm.username }),
      full_name: userForm.full_name,
      ...(userForm.password.trim() ? { password: userForm.password.trim() } : {}),
      role: userForm.role,
      is_active: userForm.is_active,
    })
    dashboardSuccess.value =
      locale.value === 'ar' ? 'تم حفظ بيانات المستخدم بنجاح' : 'User saved successfully'
    resetUserForm()
    await loadDashboardData()
  } catch (err: any) {
    dashboardError.value = err?.message || 'Error'
  }
}

const handleDeleteUser = async (id: string) => {
  dashboardError.value = ''
  dashboardSuccess.value = ''
  try {
    await deleteUserAdmin(id)
    dashboardSuccess.value =
      locale.value === 'ar' ? 'تم حذف المستخدم بنجاح' : 'User deleted successfully'
    await loadDashboardData()
  } catch (err: any) {
    dashboardError.value = err?.message || 'Error'
  }
}
</script>

<template>
  <div class="min-h-[80vh] bg-slate-50 py-10 transition-colors dark:bg-slate-950">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <!-- Not Configured Notice -->
      <div
        v-if="!isConfigured"
        class="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center"
      >
        <AlertCircle class="mx-auto h-10 w-10 text-amber-600" />
        <h1 class="mt-4 text-xl font-black text-slate-900">{{ $t('admin.title') }}</h1>
        <p class="mt-2 text-sm text-amber-900">{{ $t('booking.configNotice') }}</p>
      </div>

      <!-- Loading -->
      <div v-else-if="authLoading" class="mx-auto max-w-md py-20 text-center text-sm text-slate-500">
        ...
      </div>

      <!-- Login Form -->
      <div
        v-else-if="!isAuthenticated"
        class="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-lg ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
      >
        <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
          <Lock class="h-6 w-6" />
        </div>
        <h1 class="mt-4 text-center text-2xl font-black text-slate-900 dark:text-white">
          {{ $t('admin.loginTitle') }}
        </h1>
        <p class="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
          {{ $t('admin.loginDesc') }}
        </p>

        <form class="mt-6 space-y-4" @submit.prevent="handleLogin">
          <div v-if="loginError" class="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
            {{ loginError }}
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.username') }}</label>
            <input
              v-model="loginForm.username"
              type="text"
              required
              placeholder="Drkhaled"
              class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.password') }}</label>
            <input
              v-model="loginForm.password"
              type="password"
              required
              class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <button
            type="submit"
            class="w-full rounded-xl bg-emerald-700 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-800"
          >
            {{ $t('admin.loginBtn') }}
          </button>
        </form>
      </div>

      <!-- Authenticated Dashboard -->
      <div v-else>
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-2.5">
              <h1 class="text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">{{ $t('admin.title') }}</h1>
              <span
                v-if="currentUser"
                class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              >
                <Shield class="h-3.5 w-3.5" />
                <span>{{ currentUser.full_name }} · {{ $t(`admin.roles.${currentUser.role}`) }}</span>
              </span>
            </div>
            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{{ $t('admin.subtitle') }}</p>
          </div>
          <button
            type="button"
            @click="handleLogout"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <LogOut class="h-4 w-4" />
            <span>{{ $t('admin.logout') }}</span>
          </button>
        </div>

        <!-- Live Stats Bar -->
        <div class="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div class="text-xs font-bold text-slate-500 dark:text-slate-400">{{ $t('admin.stats.totalBookings') }}</div>
            <div class="mt-2 text-3xl font-black text-emerald-700 dark:text-emerald-400">{{ stats.totalBookings }}</div>
          </div>
          <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div class="text-xs font-bold text-slate-500 dark:text-slate-400">{{ $t('admin.stats.pendingBookings') }}</div>
            <div class="mt-2 text-3xl font-black text-[#D4942A]">{{ stats.pendingBookings }}</div>
          </div>
          <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div class="text-xs font-bold text-slate-500 dark:text-slate-400">{{ $t('admin.stats.availableSlots') }}</div>
            <div class="mt-2 text-3xl font-black text-slate-900 dark:text-white">{{ stats.availableSlots }}</div>
          </div>
          <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div class="text-xs font-bold text-slate-500 dark:text-slate-400">{{ $t('admin.stats.totalSlots') }}</div>
            <div class="mt-2 text-3xl font-black text-slate-900 dark:text-white">{{ stats.totalSlots }}</div>
          </div>
        </div>

        <!-- Feedback Alerts -->
        <div v-if="dashboardError" class="mt-4 rounded-2xl bg-red-50 p-4 text-xs font-bold text-red-700 ring-1 ring-red-200">
          {{ dashboardError }}
        </div>
        <div v-if="dashboardSuccess" class="mt-4 rounded-2xl bg-emerald-50 p-4 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
          {{ dashboardSuccess }}
        </div>

        <!-- Tabs -->
        <div class="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
          <button
            v-if="canManageSlots"
            type="button"
            @click="activeTab = 'slots'"
            class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition"
            :class="activeTab === 'slots' ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'"
          >
            <Calendar class="h-4 w-4" />
            <span>{{ $t('admin.tabs.slots') }}</span>
          </button>
          <button
            v-if="canManageBookings"
            type="button"
            @click="activeTab = 'bookings'"
            class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition"
            :class="activeTab === 'bookings' ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'"
          >
            <Users class="h-4 w-4" />
            <span>{{ $t('admin.tabs.bookings') }} ({{ bookings.length }})</span>
          </button>
          <button
            v-if="canManageBlog"
            type="button"
            @click="activeTab = 'blog'"
            class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition"
            :class="activeTab === 'blog' ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'"
          >
            <FileText class="h-4 w-4" />
            <span>{{ $t('admin.tabs.blog') }} ({{ posts.length }})</span>
          </button>
          <button
            v-if="canManageUsers"
            type="button"
            @click="activeTab = 'users'"
            class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition"
            :class="activeTab === 'users' ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'"
          >
            <Shield class="h-4 w-4" />
            <span>{{ $t('admin.tabs.users') }} ({{ users.length }})</span>
          </button>
        </div>

        <!-- TAB 1: SLOTS MANAGEMENT -->
        <div v-if="activeTab === 'slots' && canManageSlots" class="mt-6 space-y-6">
          <!-- Weekly Schedule & Standard Generator -->
          <div class="grid gap-6 lg:grid-cols-12">
            <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 lg:col-span-7">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <h2 class="text-base font-extrabold text-slate-900 dark:text-white">
                  {{ locale === 'ar' ? 'الجدول الأسبوعي المتكرر' : 'Weekly Recurring Schedule' }}
                </h2>
                <button
                  type="button"
                  @click="handleGenerateStandard30Days"
                  class="inline-flex items-center gap-1.5 rounded-xl bg-[#FBF3E4] px-3.5 py-2 text-xs font-extrabold text-[#9A6512] ring-1 ring-[#D4942A]/30 hover:bg-[#f6e6c8]"
                >
                  <Sparkles class="h-3.5 w-3.5" />
                  <span>{{ locale === 'ar' ? 'توليد 30 يوم تلقائياً' : 'Generate 30 Days' }}</span>
                </button>
              </div>

              <div class="mt-4 flex flex-wrap gap-2">
                <button
                  v-for="d in weekdayOptions"
                  :key="d.day"
                  type="button"
                  @click="selectedWeekday = d.day"
                  class="rounded-xl px-3 py-1.5 text-xs font-bold transition"
                  :class="selectedWeekday === d.day ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'"
                >
                  {{ locale === 'ar' ? d.labelAr : d.labelEn }}
                </button>
              </div>

              <div class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <span class="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {{ activeWeekdayConfig.is_active ? (locale === 'ar' ? 'يوم عمل نشط' : 'Active Day') : (locale === 'ar' ? 'إجازة' : 'Day Off') }}
                </span>
                <button
                  type="button"
                  @click="handleToggleWeekdayActive"
                  class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {{ activeWeekdayConfig.is_active ? (locale === 'ar' ? 'تحويل لإجازة' : 'Set Off') : (locale === 'ar' ? 'تفعيل اليوم' : 'Activate') }}
                </button>
              </div>

              <div v-if="activeWeekdayConfig.is_active" class="mt-4 space-y-3">
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="s in activeWeekdayConfig.slots"
                    :key="s.start_time"
                    class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800"
                  >
                    <span>{{ s.start_time }} - {{ s.end_time }}</span>
                    <button type="button" @click="handleRemoveWeekdaySlot(s.start_time)" class="text-red-500 hover:text-red-700">×</button>
                  </span>
                </div>

                <div class="flex flex-wrap items-end gap-2">
                  <input v-model="newWeekdaySlot.start_time" type="time" class="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                  <input v-model="newWeekdaySlot.end_time" type="time" class="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                  <button type="button" @click="handleAddWeekdaySlot" class="rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-white">
                    + {{ locale === 'ar' ? 'إضافة فترة' : 'Add Slot' }}
                  </button>
                </div>
              </div>

              <button
                type="button"
                :disabled="savingWeekday"
                @click="handleSaveWeekdaySchedule"
                class="mt-4 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {{ savingWeekday ? '...' : (locale === 'ar' ? 'حفظ وتطبيق على 60 يوم قادم' : 'Save & Apply (60 Days)') }}
              </button>
            </div>

            <!-- Close Day & Single Slot -->
            <div class="space-y-6 lg:col-span-5">
              <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
                <h2 class="text-base font-extrabold text-slate-900 dark:text-white">
                  {{ locale === 'ar' ? 'إغلاق يوم كامل (واتساب)' : 'Close Full Day (WhatsApp)' }}
                </h2>
                <div class="mt-3 flex flex-wrap items-center gap-2">
                  <input v-model="closeDayDate" type="date" class="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                  <button
                    type="button"
                    :disabled="closingDay"
                    @click="handleCloseFullDay"
                    class="rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
                  >
                    {{ locale === 'ar' ? `إغلاق (${closeDayStats.open})` : `Close (${closeDayStats.open})` }}
                  </button>
                  <button
                    v-if="closeDayStats.whatsappBookings.length > 0"
                    type="button"
                    :disabled="closingDay"
                    @click="handleReopenDayWhatsapp"
                    class="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    {{ locale === 'ar' ? `إعادة فتح (${closeDayStats.whatsappBookings.length})` : `Reopen (${closeDayStats.whatsappBookings.length})` }}
                  </button>
                </div>
              </div>

              <form class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" @submit.prevent="handleAddSingleSlot">
                <h2 class="text-base font-extrabold text-slate-900 dark:text-white">{{ $t('admin.slots.addSingle') }}</h2>
                <div class="mt-3 grid grid-cols-2 gap-3">
                  <input v-model="singleSlot.date" type="date" required class="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                  <input v-model="singleSlot.startTime" type="time" required class="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                </div>
                <button type="submit" class="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white">
                  <Plus class="h-3.5 w-3.5" />
                  <span>{{ $t('admin.slots.addBtn') }}</span>
                </button>
              </form>
            </div>
          </div>

          <!-- Bulk Generator -->
          <form class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" @submit.prevent="handleBulkGenerate">
            <h2 class="text-base font-extrabold text-slate-900 dark:text-white">{{ $t('admin.slots.addBulk') }}</h2>
            <div class="mt-4 grid gap-3 sm:grid-cols-5">
              <input v-model="bulkSlot.date" type="date" required class="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
              <input v-model="bulkSlot.startTime" type="time" required class="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
              <input v-model="bulkSlot.endTime" type="time" required class="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
              <input v-model.number="bulkSlot.interval" type="number" min="15" max="120" required class="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
              <button type="submit" class="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white">
                {{ $t('admin.slots.generateBtn') }}
              </button>
            </div>
          </form>

          <!-- Slots List -->
          <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <h2 class="text-base font-extrabold text-slate-900 dark:text-white">{{ $t('admin.slots.listTitle') }}</h2>
              <div class="flex items-center gap-2">
                <input v-model="filterDate" type="date" class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                <button v-if="filterDate" type="button" @click="filterDate = ''" class="text-xs font-bold text-emerald-700">
                  {{ $t('admin.slots.allDays') }}
                </button>
              </div>
            </div>

            <div v-if="filteredSlots.length === 0" class="py-10 text-center text-sm text-slate-500">
              {{ $t('admin.slots.noSlots') }}
            </div>

            <div v-else class="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              <div
                v-for="slot in filteredSlots.slice(0, 60)"
                :key="slot.id"
                class="flex items-center justify-between rounded-2xl border p-3 text-xs"
                :class="slot.is_booked ? 'border-amber-200 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/20' : 'border-slate-200 dark:border-slate-700'"
              >
                <div>
                  <div class="font-extrabold text-slate-900 dark:text-white">{{ slot.slot_date }}</div>
                  <div class="text-slate-600 dark:text-slate-300">{{ slot.start_time.slice(0, 5) }}</div>
                </div>
                <span v-if="slot.is_booked" class="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-800">
                  {{ $t('booking.booked') }}
                </span>
                <button
                  v-else
                  type="button"
                  @click="handleDeleteSlot(slot.id)"
                  class="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  :title="$t('admin.slots.delete')"
                >
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: BOOKINGS (Admin & Secretary CRUD) -->
        <div v-else-if="activeTab === 'bookings' && canManageBookings" class="mt-6 space-y-5">
          <!-- Bookings Action Bar -->
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div class="flex flex-wrap items-center gap-2">
              <select
                v-model="bookingBranchFilter"
                class="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="all">{{ locale === 'ar' ? 'كل الفروع' : 'All Branches' }}</option>
                <option v-for="b in branches" :key="b" :value="b">{{ b }}</option>
              </select>
            </div>

            <button
              type="button"
              @click="openAddBooking"
              class="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-800"
            >
              <Plus class="h-4 w-4" />
              <span>{{ locale === 'ar' ? 'إضافة حجز جديد' : 'Add New Booking' }}</span>
            </button>
          </div>

          <!-- Add / Edit Booking Form -->
          <form
            v-if="showBookingForm"
            class="space-y-4 rounded-3xl bg-white p-6 shadow-md ring-1 ring-emerald-200 dark:bg-slate-900 dark:ring-emerald-800"
            @submit.prevent="handleSaveBooking"
          >
            <div class="flex items-center justify-between">
              <h3 class="text-base font-extrabold text-slate-900 dark:text-white">
                {{
                  editingBookingId
                    ? (locale === 'ar' ? 'تعديل بيانات الحجز' : 'Edit Booking')
                    : (locale === 'ar' ? 'إضافة حجز جديد' : 'Add New Booking')
                }}
              </h3>
              <button type="button" @click="closeBookingForm" class="text-xs font-bold text-slate-500 hover:text-slate-800">
                {{ locale === 'ar' ? 'إغلاق' : 'Close' }}
              </button>
            </div>

            <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div v-if="!editingBookingId">
                <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.bookings.slot') }} *</label>
                <select
                  v-model="newBookingForm.slotId"
                  required
                  class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option v-for="s in availableBookingSlots" :key="s.id" :value="s.id">
                    {{ s.slot_date }} · {{ s.start_time.slice(0, 5) }}
                  </option>
                </select>
              </div>

              <div>
                <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.bookings.branch') }} *</label>
                <select
                  v-model="newBookingForm.branch"
                  required
                  class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option v-for="br in branches" :key="br" :value="br">{{ br }}</option>
                </select>
              </div>

              <div>
                <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.bookings.patient') }} *</label>
                <input
                  v-model="newBookingForm.patientName"
                  type="text"
                  required
                  class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.bookings.phone') }} *</label>
                <input
                  v-model="newBookingForm.patientPhone"
                  type="tel"
                  required
                  class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.bookings.status') }}</label>
                <select
                  v-model="newBookingForm.status"
                  class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="pending">{{ $t('admin.bookings.statuses.pending') }}</option>
                  <option value="confirmed">{{ $t('admin.bookings.statuses.confirmed') }}</option>
                  <option value="completed">{{ $t('admin.bookings.statuses.completed') }}</option>
                  <option value="cancelled">{{ $t('admin.bookings.statuses.cancelled') }}</option>
                </select>
              </div>

              <div class="sm:col-span-2 lg:col-span-1">
                <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.bookings.notes') }}</label>
                <input
                  v-model="newBookingForm.notes"
                  type="text"
                  class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="submit"
                :disabled="savingBooking"
                class="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {{ savingBooking ? '...' : (locale === 'ar' ? 'حفظ الحجز' : 'Save Booking') }}
              </button>
              <button
                type="button"
                @click="closeBookingForm"
                class="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold dark:border-slate-700"
              >
                {{ $t('admin.blogAdmin.cancel') }}
              </button>
            </div>
          </form>

          <div v-if="filteredBookings.length === 0" class="rounded-3xl bg-white p-12 text-center text-sm text-slate-500 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            {{ $t('admin.bookings.noBookings') }}
          </div>

          <div v-else class="space-y-4">
            <div
              v-for="b in filteredBookings"
              :key="b.id"
              class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
            >
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <h3 class="text-lg font-black text-slate-900 dark:text-white">{{ b.patient_name }}</h3>
                    <span class="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                      {{ b.branch }}
                    </span>
                    <span class="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {{ $t(`admin.bookings.statuses.${b.status}`) }}
                    </span>
                  </div>
                  <div class="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300" dir="ltr">
                    {{ b.patient_phone }}
                  </div>
                  <div v-if="b.appointment_slots" class="mt-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {{ b.appointment_slots.slot_date }} · {{ b.appointment_slots.start_time.slice(0, 5) }}
                  </div>
                </div>

                <div class="flex flex-wrap gap-2">
                  <button
                    type="button"
                    @click="openEditBooking(b)"
                    class="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Edit3 class="h-3.5 w-3.5" />
                    <span>{{ locale === 'ar' ? 'تعديل' : 'Edit' }}</span>
                  </button>
                  <button
                    v-if="b.status === 'pending'"
                    type="button"
                    @click="handleStatusChange(b.id, 'confirmed')"
                    class="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white"
                  >
                    <Check class="h-3.5 w-3.5" />
                    <span>{{ $t('admin.bookings.confirm') }}</span>
                  </button>
                  <button
                    v-if="b.status !== 'completed'"
                    type="button"
                    @click="handleStatusChange(b.id, 'completed')"
                    class="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-bold text-white"
                  >
                    <span>{{ $t('admin.bookings.complete') }}</span>
                  </button>
                  <button
                    type="button"
                    @click="handleCancelRelease(b.id)"
                    class="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700"
                  >
                    <XCircle class="h-3.5 w-3.5" />
                    <span>{{ $t('admin.bookings.cancelRelease') }}</span>
                  </button>
                </div>
              </div>

              <div v-if="b.procedure_interest || b.patient_age || b.chronic_conditions || b.notes" class="mt-4 grid gap-2 rounded-2xl bg-slate-50 p-4 text-xs text-slate-700 dark:bg-slate-800/60 dark:text-slate-300 sm:grid-cols-2">
                <div v-if="b.procedure_interest"><strong>{{ locale === 'ar' ? 'الإجراء:' : 'Procedure:' }}</strong> {{ b.procedure_interest }}</div>
                <div v-if="b.patient_age"><strong>{{ locale === 'ar' ? 'العمر:' : 'Age:' }}</strong> {{ b.patient_age }}</div>
                <div v-if="b.previous_procedures"><strong>{{ locale === 'ar' ? 'إجراءات سابقة:' : 'Previous:' }}</strong> {{ b.previous_procedures }}</div>
                <div v-if="b.chronic_conditions"><strong>{{ locale === 'ar' ? 'حساسية/حالة صحية:' : 'Conditions:' }}</strong> {{ b.chronic_conditions }}</div>
                <div v-if="b.notes" class="sm:col-span-2"><strong>{{ $t('admin.bookings.notes') }}:</strong> {{ b.notes }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 3: BLOG -->
        <div v-else-if="activeTab === 'blog' && canManageBlog" class="mt-6 grid gap-6 lg:grid-cols-12">
          <form class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 lg:col-span-5 space-y-3" @submit.prevent="handleSavePost">
            <div class="flex items-center justify-between">
              <h2 class="text-base font-extrabold text-slate-900 dark:text-white">
                {{ editingPostId ? $t('admin.blogAdmin.editPost') : $t('admin.blogAdmin.newPost') }}
              </h2>
              <button type="button" @click="handleSeedPosts" class="text-xs font-bold text-emerald-700 underline">
                {{ $t('admin.blogAdmin.seedDefault') }}
              </button>
            </div>

            <input v-model="postForm.title_ar" required :placeholder="$t('admin.blogAdmin.titleAr')" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            <input v-model="postForm.title_en" required :placeholder="$t('admin.blogAdmin.titleEn')" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            <input v-model="postForm.slug" :placeholder="$t('admin.blogAdmin.slug')" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            <div class="grid grid-cols-2 gap-2">
              <input v-model="postForm.category_ar" :placeholder="$t('admin.blogAdmin.categoryAr')" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
              <input v-model="postForm.category_en" :placeholder="$t('admin.blogAdmin.categoryEn')" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            </div>
            <textarea v-model="postForm.excerpt_ar" required rows="2" :placeholder="$t('admin.blogAdmin.excerptAr')" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"></textarea>
            <textarea v-model="postForm.excerpt_en" required rows="2" :placeholder="$t('admin.blogAdmin.excerptEn')" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"></textarea>
            <textarea v-model="postForm.content_ar" required rows="4" :placeholder="$t('admin.blogAdmin.contentAr')" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"></textarea>
            <textarea v-model="postForm.content_en" required rows="4" :placeholder="$t('admin.blogAdmin.contentEn')" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"></textarea>

            <div class="flex items-center gap-2">
              <button type="submit" class="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white">
                {{ $t('admin.blogAdmin.save') }}
              </button>
              <button v-if="editingPostId" type="button" @click="resetPostForm" class="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold">
                {{ $t('admin.blogAdmin.cancel') }}
              </button>
            </div>
          </form>

          <div class="space-y-4 lg:col-span-7">
            <div
              v-for="p in posts"
              :key="p.id"
              class="flex items-start justify-between gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
            >
              <div>
                <h3 class="text-base font-extrabold text-slate-900 dark:text-white">{{ locale === 'ar' ? p.title_ar : p.title_en }}</h3>
                <p class="mt-1 text-xs text-slate-500">{{ locale === 'ar' ? p.excerpt_ar : p.excerpt_en }}</p>
              </div>
              <div class="flex shrink-0 gap-2">
                <button type="button" @click="editPost(p)" class="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50">
                  <Edit3 class="h-4 w-4" />
                </button>
                <button type="button" @click="handleDeletePost(p.id)" class="rounded-lg p-2 text-red-600 hover:bg-red-50">
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 4: USERS & ROLES (Admin Only) -->
        <div v-else-if="activeTab === 'users' && canManageUsers" class="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            class="space-y-3.5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 lg:col-span-5"
            @submit.prevent="handleSaveUser"
          >
            <div class="flex items-center gap-2">
              <UserPlus class="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
              <h2 class="text-base font-extrabold text-slate-900 dark:text-white">
                {{ editingUserId ? $t('admin.usersAdmin.editUser') : $t('admin.usersAdmin.newUser') }}
              </h2>
            </div>

            <div v-if="!editingUserId">
              <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.usersAdmin.username') }} *</label>
              <input
                v-model="userForm.username"
                type="text"
                required
                placeholder="reception1"
                class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.usersAdmin.fullName') }} *</label>
              <input
                v-model="userForm.full_name"
                type="text"
                required
                class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                {{ editingUserId ? $t('admin.usersAdmin.passwordOptional') : `${$t('admin.usersAdmin.password')} *` }}
              </label>
              <input
                v-model="userForm.password"
                type="password"
                :required="!editingUserId"
                class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label class="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">{{ $t('admin.usersAdmin.role') }}</label>
              <select
                v-model="userForm.role"
                class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="admin">{{ $t('admin.roles.admin') }}</option>
                <option value="receptionist">{{ $t('admin.roles.receptionist') }}</option>
                <option value="editor">{{ $t('admin.roles.editor') }}</option>
              </select>
            </div>

            <label class="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
              <input v-model="userForm.is_active" type="checkbox" class="rounded border-slate-300 text-emerald-700" />
              <span>{{ $t('admin.usersAdmin.active') }}</span>
            </label>

            <div class="flex items-center gap-2 pt-1">
              <button type="submit" class="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800">
                {{ $t('admin.usersAdmin.save') }}
              </button>
              <button
                v-if="editingUserId"
                type="button"
                @click="resetUserForm"
                class="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold dark:border-slate-700"
              >
                {{ $t('admin.usersAdmin.cancel') }}
              </button>
            </div>
          </form>

          <div class="space-y-3 lg:col-span-7">
            <div
              v-for="u in users"
              :key="u.id"
              class="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
            >
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-base font-extrabold text-slate-900 dark:text-white">{{ u.full_name }}</span>
                  <span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {{ $t(`admin.roles.${u.role}`) }}
                  </span>
                  <span
                    v-if="u.username.toLowerCase() === 'drkhaled'"
                    class="rounded-full bg-[#FBF3E4] px-2.5 py-0.5 text-[11px] font-bold text-[#9A6512]"
                  >
                    {{ $t('admin.usersAdmin.protectedAdmin') }}
                  </span>
                </div>
                <div class="mt-1 text-xs text-slate-500">
                  @{{ u.username }} · {{ u.is_active ? $t('admin.usersAdmin.active') : 'Inactive' }}
                </div>
              </div>

              <div class="flex items-center gap-2">
                <button type="button" @click="editUser(u)" class="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50">
                  <Edit3 class="h-4 w-4" />
                </button>
                <button
                  v-if="u.username.toLowerCase() !== 'drkhaled'"
                  type="button"
                  @click="handleDeleteUser(u.id)"
                  class="rounded-lg p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
