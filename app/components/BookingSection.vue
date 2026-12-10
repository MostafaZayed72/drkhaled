<script setup lang="ts">
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  User,
  Phone,
  ArrowRight,
  ArrowLeft,
  Check,
  PhoneCall,
  Video,
  MessageSquare,
  ClipboardList,
  MessageCircle,
  MapPin,
} from 'lucide-vue-next'
import type { AppointmentSlot, PreferredContactMethod } from '~/types/database'

const config = useRuntimeConfig()
const { locale, t, tm, rt } = useI18n()
const { isConfigured, fetchUpcomingSlots, bookSlot, updateBookingIntake } = useAppointments()

const branches = computed(() => {
  const raw = tm('contact.branchesList') as unknown[]
  return Array.isArray(raw) ? raw.map((b) => rt(b as any)) : []
})

const slots = ref<AppointmentSlot[]>([])
const loading = ref(true)
const step = ref<1 | 2 | 3>(1)
const bookingCardRef = ref<HTMLElement | null>(null)
const selectedDate = ref<string>('')
const selectedSlotId = ref<string>('')
const submitting = ref(false)
const errorMsg = ref('')
const bookingConfirmed = ref<{
  id: string
  name: string
  phone: string
  branch: string
  date: string
  time: string
  notes?: string
} | null>(null)

const intakeSubmitting = ref(false)
const intakeSaved = ref(false)
const intakeError = ref('')
const intakeForm = reactive({
  age: '',
  procedureInterest: '',
  otherProcedure: '',
  previousProcedures: 'no' as 'no' | 'yes',
  hasChronic: 'no' as 'no' | 'yes',
  chronicDetails: '',
  preferredContact: 'whatsapp' as PreferredContactMethod,
})

const form = reactive({
  name: '',
  phone: '',
  branch: '',
  notes: '',
})

const now = new Date()
const viewYear = ref(now.getFullYear())
const viewMonth = ref(now.getMonth())

const loadSlots = async () => {
  loading.value = true
  try {
    slots.value = await fetchUpcomingSlots()
    const firstAvailable = slots.value.find((s) => !s.is_booked)
    if (firstAvailable) {
      const d = new Date(`${firstAvailable.slot_date}T00:00:00`)
      viewYear.value = d.getFullYear()
      viewMonth.value = d.getMonth()
    }
  } catch {
    slots.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadSlots()
  if (!form.branch && branches.value.length > 0) {
    form.branch = branches.value[0] ?? ''
  }
})

const dateSlotStats = computed(() => {
  const map = new Map<string, { total: number; available: number }>()
  for (const s of slots.value) {
    const entry = map.get(s.slot_date) ?? { total: 0, available: 0 }
    entry.total += 1
    if (!s.is_booked) entry.available += 1
    map.set(s.slot_date, entry)
  }
  return map
})

const slotsForSelectedDate = computed(() => {
  return slots.value.filter(
    (s) => s.slot_date === selectedDate.value && !s.is_booked,
  )
})

const selectedSlot = computed(() => {
  return slots.value.find((s) => s.id === selectedSlotId.value) ?? null
})

const monthTitle = computed(() => {
  const d = new Date(viewYear.value, viewMonth.value, 1)
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(d)
})

const weekdayLabels = computed(() => {
  const base = new Date(2025, 0, 5)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
      weekday: 'narrow',
    }).format(d)
  })
})

const calendarCells = computed(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1).getDay()
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
  const cells: Array<{ day: number | null; dateStr: string | null }> = []

  for (let i = 0; i < firstDay; i++) {
    cells.push({ day: null, dateStr: null })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const m = String(viewMonth.value + 1).padStart(2, '0')
    const dayStr = String(d).padStart(2, '0')
    cells.push({ day: d, dateStr: `${viewYear.value}-${m}-${dayStr}` })
  }
  return cells
})

const prevMonth = () => {
  if (viewMonth.value === 0) {
    viewMonth.value = 11
    viewYear.value -= 1
  } else {
    viewMonth.value -= 1
  }
}

const nextMonth = () => {
  if (viewMonth.value === 11) {
    viewMonth.value = 0
    viewYear.value += 1
  } else {
    viewMonth.value += 1
  }
}

const scrollToWizardCenter = async () => {
  if (!import.meta.client) return
  await nextTick()
  setTimeout(() => {
    bookingCardRef.value?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, 170)
}

watch(step, () => {
  scrollToWizardCenter()
})

const selectCalendarDate = (dateStr: string | null) => {
  if (!dateStr) return
  if (!dateSlotStats.value.get(dateStr)?.available) return
  selectedDate.value = dateStr
  selectedSlotId.value = ''
  errorMsg.value = ''
  step.value = 2
}

const selectTimeSlot = (slotId: string) => {
  selectedSlotId.value = slotId
  errorMsg.value = ''
  step.value = 3
}

const formatDateLabel = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(`${dateStr}T00:00:00`)
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

const formatTime = (timeStr: string) => {
  const [hStr, mStr] = timeStr.split(':')
  const h = Number(hStr)
  const m = Number(mStr)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d)
}

const handleSubmit = async () => {
  errorMsg.value = ''
  if (!selectedSlot.value) {
    errorMsg.value = t('booking.form.selectSlotFirst')
    return
  }
  if (!form.name.trim() || !form.phone.trim() || !form.branch) {
    errorMsg.value = t('booking.errors.required')
    return
  }

  submitting.value = true
  try {
    const createdBooking = await bookSlot({
      slotId: selectedSlot.value.id,
      branch: form.branch,
      patientName: form.name,
      patientPhone: form.phone,
      consultationType: 'clinic',
      notes: form.notes.trim() || undefined,
    })

    bookingConfirmed.value = {
      id: createdBooking.id,
      name: form.name.trim(),
      phone: form.phone.trim(),
      branch: form.branch,
      date: selectedSlot.value.slot_date,
      time: selectedSlot.value.start_time,
      notes: form.notes.trim() || undefined,
    }
    intakeSaved.value = false
    intakeError.value = ''

    const bookedId = selectedSlot.value.id
    slots.value = slots.value.filter((s) => s.id !== bookedId)
    selectedSlotId.value = ''
    form.name = ''
    form.phone = ''
    form.notes = ''
    step.value = 1
  } catch (err: any) {
    if (err?.message === 'SLOT_ALREADY_BOOKED') {
      errorMsg.value = t('booking.errors.alreadyBooked')
      selectedSlotId.value = ''
      step.value = 2
      await loadSlots()
    } else if (err?.message === 'ACTIVE_BOOKING_EXISTS') {
      errorMsg.value = t('booking.errors.activeBookingExists')
    } else if (err?.message === 'TOO_SOON_24H') {
      errorMsg.value = t('booking.errors.tooSoon24h')
      selectedSlotId.value = ''
      step.value = 2
      await loadSlots()
    } else {
      errorMsg.value = t('booking.errors.generic')
    }
  } finally {
    submitting.value = false
  }
}

const handleSaveIntake = async () => {
  if (!bookingConfirmed.value) return
  intakeError.value = ''
  intakeSubmitting.value = true
  try {
    const chronicText =
      intakeForm.hasChronic === 'yes'
        ? intakeForm.chronicDetails.trim() || (locale.value === 'ar' ? 'يوجد (بدون تفاصيل)' : 'Yes (no details)')
        : locale.value === 'ar'
          ? 'لا يوجد'
          : 'None'

    const finalProcedure =
      intakeForm.procedureInterest === 'other'
        ? intakeForm.otherProcedure.trim() || (locale.value === 'ar' ? 'أخرى' : 'Other')
        : intakeForm.procedureInterest || null

    await updateBookingIntake({
      bookingId: bookingConfirmed.value.id,
      patientAge: intakeForm.age ? Number(intakeForm.age) : null,
      procedureInterest: finalProcedure,
      previousProcedures: intakeForm.previousProcedures,
      chronicConditions: chronicText,
      preferredContact: intakeForm.preferredContact,
    })

    intakeSaved.value = true
  } catch {
    intakeError.value =
      locale.value === 'ar'
        ? 'تعذر حفظ البيانات حالياً، يرجى المحاولة مرة أخرى.'
        : 'Unable to save assessment right now, please try again.'
  } finally {
    intakeSubmitting.value = false
  }
}

const resetConfirmation = () => {
  bookingConfirmed.value = null
  intakeSaved.value = false
  intakeError.value = ''
  intakeForm.age = ''
  intakeForm.procedureInterest = ''
  intakeForm.otherProcedure = ''
  intakeForm.previousProcedures = 'no'
  intakeForm.hasChronic = 'no'
  intakeForm.chronicDetails = ''
  intakeForm.preferredContact = 'whatsapp'
  step.value = 1
  selectedDate.value = ''
  selectedSlotId.value = ''
  loadSlots()
}

const whatsappConfirmUrl = computed(() => {
  const num = String(config.public.whatsappNumber || '').replace(/[^\d]/g, '')
  const b = bookingConfirmed.value
  const dateLabel = b ? formatDateLabel(b.date) : ''
  const timeLabel = b ? formatTime(b.time) : ''
  const procText =
    intakeForm.procedureInterest === 'other'
      ? intakeForm.otherProcedure
      : intakeForm.procedureInterest || ''
  const text =
    locale.value === 'ar'
      ? `مرحباً عيادة أ.د. خالد الشقنقيري، قمت بحجز موعد:\nالفرع: ${b?.branch || ''}\nالاسم: ${b?.name || ''}\nالهاتف: ${b?.phone || ''}\nالتاريخ: ${dateLabel}\nالموعد: ${timeLabel}${procText ? `\nالإجراء المطلوب: ${procText}` : ''}\nأرغب في تأكيد الحجز.`
      : `Hello Prof. Dr. Khaled Al-Shaqanqiri Clinic, I booked an appointment:\nBranch: ${b?.branch || ''}\nName: ${b?.name || ''}\nPhone: ${b?.phone || ''}\nDate: ${dateLabel}\nTime: ${timeLabel}${procText ? `\nProcedure: ${procText}` : ''}\nI would like to confirm my booking.`
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`
})
</script>

<template>
  <section id="booking" class="scroll-mt-20 bg-gradient-to-b from-slate-50 to-emerald-50/40 py-16 transition-colors dark:from-slate-900 dark:to-slate-950 sm:py-24">
    <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-2xl text-center" data-aos="fade-up">
        <span class="inline-block rounded-full bg-emerald-100 px-4 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          {{ $t('booking.badge') }}
        </span>
        <h2 class="mt-4 text-2xl font-black text-slate-900 dark:text-white sm:text-4xl">
          {{ $t('booking.title') }}
        </h2>
        <p class="mt-3 text-base text-slate-600 dark:text-slate-300">
          {{ $t('booking.subtitle') }}
        </p>
      </div>

      <!-- Supabase Config Notice -->
      <div
        v-if="!isConfigured"
        class="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
      >
        <AlertCircle class="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <span>{{ $t('booking.configNotice') }}</span>
      </div>

      <!-- Success State + Aesthetic Intake Sheet + WhatsApp Confirmation -->
      <div
        v-if="bookingConfirmed"
        data-aos="zoom-in"
        class="mx-auto mt-10 max-w-2xl rounded-3xl bg-white p-6 shadow-lg ring-1 ring-emerald-200 transition-all dark:bg-slate-900 dark:ring-emerald-800 sm:p-8"
      >
        <div class="text-center">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            <CheckCircle2 class="h-9 w-9" />
          </div>
          <h3 class="mt-4 text-2xl font-black text-slate-900 dark:text-white">
            {{ $t('booking.success.title') }}
          </h3>
          <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {{ $t('booking.success.subtitle') }}
          </p>
        </div>

        <div class="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-center text-sm dark:bg-slate-800 sm:grid-cols-4">
          <div>
            <div class="text-xs text-slate-500 dark:text-slate-400">{{ $t('booking.form.name') }}</div>
            <div class="mt-1 font-bold text-slate-900 dark:text-white">{{ bookingConfirmed.name }}</div>
          </div>
          <div>
            <div class="text-xs text-slate-500 dark:text-slate-400">{{ $t('booking.success.branch') }}</div>
            <div class="mt-1 font-bold text-emerald-700 dark:text-emerald-400">{{ bookingConfirmed.branch }}</div>
          </div>
          <div>
            <div class="text-xs text-slate-500 dark:text-slate-400">{{ $t('booking.success.date') }}</div>
            <div class="mt-1 font-bold text-emerald-700 dark:text-emerald-400">{{ formatDateLabel(bookingConfirmed.date) }}</div>
          </div>
          <div>
            <div class="text-xs text-slate-500 dark:text-slate-400">{{ $t('booking.success.time') }}</div>
            <div class="mt-1 font-bold text-emerald-700 dark:text-emerald-400">{{ formatTime(bookingConfirmed.time) }}</div>
          </div>
        </div>

        <!-- Final Step: WhatsApp Confirmation -->
        <div v-if="intakeSaved" class="mt-6 space-y-5">
          <div class="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
            <div class="text-base font-extrabold text-emerald-800 dark:text-emerald-300">
              {{
                locale === 'ar'
                  ? 'تم حفظ بياناتك المبدئية بنجاح — الخطوة الأخيرة للتأكيد:'
                  : 'Your Assessment Is Saved — Final Confirmation Step:'
              }}
            </div>
            <p class="mt-1.5 text-xs leading-relaxed text-emerald-700 dark:text-emerald-400 sm:text-sm">
              {{
                locale === 'ar'
                  ? 'اضغط على زر واتساب أدناه لإرسال تفاصيل موعدك والفرع المختار لفريق الاستقبال وتأكيد الحضور.'
                  : 'Click the WhatsApp button below to send your appointment and branch details to our reception team.'
              }}
            </p>
            <div class="mt-4 flex flex-wrap items-center justify-center gap-3">
              <a
                :href="whatsappConfirmUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-[#25D366]/20 transition hover:bg-[#1ebe5d]"
              >
                <MessageCircle class="h-4 w-4" />
                <span>
                  {{ locale === 'ar' ? 'تأكيد الموعد عبر واتساب' : 'Confirm via WhatsApp' }}
                </span>
              </a>
              <a
                :href="config.public.mapsUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-5 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 dark:border-emerald-700 dark:bg-slate-900 dark:text-emerald-300"
              >
                <MapPin class="h-4 w-4" />
                <span>{{ $t('contact.openMap') }}</span>
              </a>
            </div>
          </div>

          <div class="flex justify-center border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              @click="resetConfirmation"
              class="text-xs font-bold text-slate-500 underline-offset-4 hover:text-slate-700 hover:underline dark:text-slate-400"
            >
              {{ $t('booking.success.bookAnother') }}
            </button>
          </div>
        </div>

        <!-- Aesthetic Intake Form Sheet -->
        <form
          v-else
          class="mt-6 rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 dark:border-emerald-900/60 dark:bg-slate-800/40 sm:p-6"
          @submit.prevent="handleSaveIntake"
        >
          <div class="flex items-start gap-3">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <ClipboardList class="h-5 w-5" />
            </div>
            <div>
              <h4 class="text-base font-black text-slate-900 dark:text-white">
                {{ locale === 'ar' ? 'تقييم تجميلي سريع قبل الاستشارة' : 'Quick Pre-Visit Aesthetic Assessment' }}
              </h4>
              <p class="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                {{
                  locale === 'ar'
                    ? 'تساعد هذه البيانات أ.د. خالد في تجهيز التقييم الأنسب لملامحك وبشرتك.'
                    : 'These details help Prof. Dr. Khaled prepare the most tailored assessment for your skin and features.'
                }}
              </p>
            </div>
          </div>

          <div v-if="intakeError" class="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {{ intakeError }}
          </div>

          <div class="mt-5 grid gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                {{ locale === 'ar' ? 'العمر (سنة)' : 'Age (years)' }}
              </label>
              <input
                v-model="intakeForm.age"
                type="number"
                min="18"
                max="100"
                placeholder="32"
                class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                {{ locale === 'ar' ? 'هل سبق إجراء حقن أو غرز تجميلية؟' : 'Previous Injectables or Subdermal Sutures?' }}
              </label>
              <select
                v-model="intakeForm.previousProcedures"
                class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="no">{{ locale === 'ar' ? 'لا، هذه أول مرة' : 'No, first time' }}</option>
                <option value="yes">{{ locale === 'ar' ? 'نعم، سبق لي ذلك' : 'Yes, previously done' }}</option>
              </select>
            </div>
          </div>

          <!-- Procedure Interest -->
          <div class="mt-4">
            <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
              {{ locale === 'ar' ? 'الإجراء التجميلي المطلوب' : 'Desired Aesthetic Procedure' }}
            </label>
            <select
              v-model="intakeForm.procedureInterest"
              class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="">{{ locale === 'ar' ? 'اختر الإجراء أو الاستشارة...' : 'Select procedure...' }}</option>
              <option value="علاج آثار العصب السابع">{{ locale === 'ar' ? 'علاج آثار العصب السابع' : 'Facial Nerve (Bell’s Palsy) Aftermath' }}</option>
              <option value="شد عضلات الوجه والرقبة بغرز من تحت الجلد">{{ locale === 'ar' ? 'شد عضلات الوجه والرقبة بغرز من تحت الجلد (بدون جراحة)' : 'Subdermal Face & Neck Muscle Lift' }}</option>
              <option value="الشد المائي ومحفزات الكولاجين">{{ locale === 'ar' ? 'الشد المائي ومحفزات الكولاجين' : 'Hydro-Lift & Collagen Biostimulators' }}</option>
              <option value="حقن الفيلر التجميلي">{{ locale === 'ar' ? 'حقن الفيلر التجميلي' : 'Dermal Fillers' }}</option>
              <option value="حقن البوتوكس">{{ locale === 'ar' ? 'حقن البوتوكس' : 'Botox Injections' }}</option>
              <option value="إبر النضارة والسكين بوستر">{{ locale === 'ar' ? 'إبر النضارة والسكين بوستر' : 'Skin Boosters & Glow' }}</option>
              <option value="نحت وتحديد الفك والذقن">{{ locale === 'ar' ? 'نحت وتحديد الفك والذقن' : 'Jawline & Chin Contouring' }}</option>
              <option value="الميزوثيرابي والبلازما">{{ locale === 'ar' ? 'الميزوثيرابي والبلازما' : 'Mesotherapy & PRP' }}</option>
              <option value="استشارة تجميلية شاملة">{{ locale === 'ar' ? 'استشارة تجميلية شاملة' : 'Comprehensive Aesthetic Consultation' }}</option>
              <option value="other">{{ locale === 'ar' ? 'أخرى' : 'Other' }}</option>
            </select>
            <input
              v-if="intakeForm.procedureInterest === 'other'"
              v-model="intakeForm.otherProcedure"
              type="text"
              :placeholder="locale === 'ar' ? 'اذكر الإجراء المطلوب...' : 'Specify your request...'"
              class="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <!-- Allergies / Chronic Conditions -->
          <div class="mt-4">
            <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
              {{ locale === 'ar' ? 'هل يوجد حساسية تجاه مواد معينة أو أمراض مزمنة؟' : 'Any allergies or chronic medical conditions?' }}
            </label>
            <div class="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                @click="intakeForm.hasChronic = 'no'"
                class="rounded-xl border px-3.5 py-2.5 text-xs font-bold transition"
                :class="
                  intakeForm.hasChronic === 'no'
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                "
              >
                {{ locale === 'ar' ? 'لا يوجد' : 'None' }}
              </button>
              <button
                type="button"
                @click="intakeForm.hasChronic = 'yes'"
                class="rounded-xl border px-3.5 py-2.5 text-xs font-bold transition"
                :class="
                  intakeForm.hasChronic === 'yes'
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                "
              >
                {{ locale === 'ar' ? 'نعم، يوجد (سأذكرها)' : 'Yes (Specify)' }}
              </button>
            </div>
            <input
              v-if="intakeForm.hasChronic === 'yes'"
              v-model="intakeForm.chronicDetails"
              type="text"
              :placeholder="locale === 'ar' ? 'اذكر أي حساسية أو حالة صحية...' : 'Specify any allergy or condition...'"
              class="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <!-- Preferred Contact Method -->
          <div class="mt-4">
            <label class="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
              {{ locale === 'ar' ? 'طريقة التواصل المفضلة لتأكيد الموعد' : 'Preferred Confirmation Method' }}
            </label>
            <div class="grid gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                @click="intakeForm.preferredContact = 'whatsapp'"
                class="flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition"
                :class="
                  intakeForm.preferredContact === 'whatsapp'
                    ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                "
              >
                <MessageSquare class="h-4 w-4" />
                <span>{{ locale === 'ar' ? 'واتساب' : 'WhatsApp' }}</span>
              </button>

              <button
                type="button"
                @click="intakeForm.preferredContact = 'voice'"
                class="flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition"
                :class="
                  intakeForm.preferredContact === 'voice'
                    ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                "
              >
                <PhoneCall class="h-4 w-4" />
                <span>{{ locale === 'ar' ? 'مكالمة هاتفية' : 'Phone Call' }}</span>
              </button>

              <button
                type="button"
                @click="intakeForm.preferredContact = 'video'"
                class="flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition"
                :class="
                  intakeForm.preferredContact === 'video'
                    ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                "
              >
                <Video class="h-4 w-4" />
                <span>{{ locale === 'ar' ? 'استشارة مرئية' : 'Video Call' }}</span>
              </button>
            </div>
          </div>

          <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              @click="intakeSaved = true"
              class="text-xs font-bold text-slate-500 underline-offset-4 hover:text-slate-700 hover:underline dark:text-slate-400"
            >
              {{ locale === 'ar' ? 'تخطي والانتقال للتأكيد' : 'Skip to Confirmation' }}
            </button>
            <button
              type="submit"
              :disabled="intakeSubmitting"
              class="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-emerald-700/20 transition hover:bg-emerald-800 disabled:opacity-60"
            >
              <Check class="h-4 w-4" />
              <span>
                {{
                  intakeSubmitting
                    ? (locale === 'ar' ? 'جاري الحفظ...' : 'Saving...')
                    : (locale === 'ar' ? 'حفظ البيانات وتأكيد الموعد' : 'Save & Confirm Appointment')
                }}
              </span>
            </button>
          </div>
        </form>
      </div>

      <!-- Interactive Step-by-Step Booking Wizard -->
      <div
        v-else
        ref="bookingCardRef"
        data-aos="fade-up"
        data-aos-delay="100"
        class="mx-auto mt-10 max-w-2xl rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800 sm:p-8"
      >
        <div v-if="loading" class="h-72 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800"></div>

        <div v-else-if="slots.length === 0" class="py-12 text-center">
          <Calendar class="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600" />
          <h3 class="mt-4 text-lg font-bold text-slate-800 dark:text-slate-200">{{ $t('booking.noSlotsTitle') }}</h3>
          <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">{{ $t('booking.noSlotsDesc') }}</p>
        </div>

        <template v-else>
          <!-- Stepper Header -->
          <div class="mb-6 flex items-center justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
            <div
              v-for="(label, idx) in [$t('booking.stepDate'), $t('booking.stepTime'), $t('booking.stepDetails')]"
              :key="idx"
              class="flex items-center gap-2"
            >
              <div
                class="flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition"
                :class="
                  step > idx + 1
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                    : step === idx + 1
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                "
              >
                <Check v-if="step > idx + 1" class="h-4 w-4" />
                <span v-else>{{ idx + 1 }}</span>
              </div>
              <span
                class="text-xs font-bold sm:text-sm"
                :class="step >= idx + 1 ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'"
              >
                {{ label }}
              </span>
            </div>
          </div>

          <!-- Step Transitions -->
          <Transition
            mode="out-in"
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 translate-y-2"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-2"
          >
            <!-- STEP 1: VISUAL CALENDAR -->
            <div v-if="step === 1" key="step-1">
              <h3 class="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <Calendar class="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                <span>{{ $t('booking.selectDate') }}</span>
              </h3>

              <div class="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <div class="flex items-center justify-between pb-3">
                  <button
                    type="button"
                    @click="prevMonth"
                    class="rounded-lg p-1.5 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <ChevronRight v-if="locale === 'ar'" class="h-5 w-5" />
                    <ChevronLeft v-else class="h-5 w-5" />
                  </button>
                  <div class="text-sm font-extrabold text-slate-900 dark:text-white">
                    {{ monthTitle }}
                  </div>
                  <button
                    type="button"
                    @click="nextMonth"
                    class="rounded-lg p-1.5 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <ChevronLeft v-if="locale === 'ar'" class="h-5 w-5" />
                    <ChevronRight v-else class="h-5 w-5" />
                  </button>
                </div>

                <div class="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-400">
                  <div v-for="(w, i) in weekdayLabels" :key="i" class="py-1.5">{{ w }}</div>
                </div>

                <div class="mt-1 grid grid-cols-7 gap-1.5">
                  <template v-for="(cell, idx) in calendarCells" :key="idx">
                    <div v-if="!cell.day" class="h-11"></div>
                    <button
                      v-else
                      type="button"
                      :disabled="!dateSlotStats.get(cell.dateStr!)?.available"
                      @click="selectCalendarDate(cell.dateStr)"
                      class="relative flex h-11 items-center justify-center rounded-xl text-sm font-bold transition"
                      :class="[
                        dateSlotStats.get(cell.dateStr!)?.available
                          ? 'bg-emerald-100/85 text-emerald-900 ring-1 ring-emerald-300 hover:bg-emerald-700 hover:text-white dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-700 dark:hover:bg-emerald-700 dark:hover:text-white'
                          : 'cursor-default text-slate-300 dark:text-slate-600',
                      ]"
                    >
                      <span>{{ cell.day }}</span>
                      <span
                        v-if="dateSlotStats.get(cell.dateStr!)?.available"
                        class="absolute bottom-1 h-1 w-1 rounded-full bg-[#D4942A]"
                      ></span>
                    </button>
                  </template>
                </div>
              </div>
            </div>

            <!-- STEP 2: AVAILABLE TIME SLOTS -->
            <div v-else-if="step === 2" key="step-2">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  @click="step = 1"
                  class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ArrowRight v-if="locale === 'ar'" class="h-4 w-4" />
                  <ArrowLeft v-else class="h-4 w-4" />
                  <span>{{ $t('booking.back') }}</span>
                </button>

                <div class="rounded-full bg-[#FBF3E4] px-3.5 py-1.5 text-xs font-extrabold text-[#9A6512] dark:bg-[#D4942A]/15 dark:text-[#F3C26B]">
                  {{ formatDateLabel(selectedDate) }}
                </div>
              </div>

              <h3 class="mt-5 flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <Clock class="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                <span>{{ $t('booking.selectTime') }}</span>
              </h3>

              <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  v-for="slot in slotsForSelectedDate"
                  :key="slot.id"
                  type="button"
                  @click="selectTimeSlot(slot.id)"
                  class="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-start transition hover:border-emerald-600 hover:bg-emerald-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500"
                >
                  <span class="text-sm font-extrabold text-slate-900 dark:text-white">
                    {{ formatTime(slot.start_time) }}
                    <template v-if="slot.end_time">
                      - {{ formatTime(slot.end_time) }}
                    </template>
                  </span>
                  <span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {{ $t('booking.available') }}
                  </span>
                </button>
              </div>
            </div>

            <!-- STEP 3: PATIENT DETAILS & BRANCH -->
            <form v-else key="step-3" class="space-y-5" @submit.prevent="handleSubmit">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  @click="step = 2"
                  class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ArrowRight v-if="locale === 'ar'" class="h-4 w-4" />
                  <ArrowLeft v-else class="h-4 w-4" />
                  <span>{{ $t('booking.back') }}</span>
                </button>

                <div v-if="selectedSlot" class="rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800">
                  {{ formatDateLabel(selectedDate) }} · {{ formatTime(selectedSlot.start_time) }}
                </div>
              </div>

              <h3 class="text-base font-extrabold text-slate-900 dark:text-white">
                {{ $t('booking.patientDetails') }}
              </h3>

              <div v-if="errorMsg" class="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 ring-1 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800">
                <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
                <span>{{ errorMsg }}</span>
              </div>

              <div>
                <label class="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <MapPin class="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{{ $t('booking.form.branch') }} *</span>
                </label>
                <select
                  v-model="form.branch"
                  required
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option v-for="b in branches" :key="b" :value="b">{{ b }}</option>
                </select>
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                    <User class="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{{ $t('booking.form.name') }} *</span>
                  </label>
                  <input
                    v-model="form.name"
                    type="text"
                    required
                    :placeholder="$t('booking.form.namePlaceholder')"
                    class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label class="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                    <Phone class="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{{ $t('booking.form.phone') }} *</span>
                  </label>
                  <input
                    v-model="form.phone"
                    type="tel"
                    required
                    :placeholder="$t('booking.form.phonePlaceholder')"
                    class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {{ $t('booking.form.notes') }}
                </label>
                <textarea
                  v-model="form.notes"
                  rows="2"
                  :placeholder="$t('booking.form.notesPlaceholder')"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                ></textarea>
              </div>

              <button
                type="submit"
                :disabled="submitting"
                class="w-full rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-extrabold text-white shadow-md shadow-emerald-700/20 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {{ submitting ? $t('booking.form.submitting') : $t('booking.form.submit') }}
              </button>
            </form>
          </Transition>
        </template>
      </div>
    </div>
  </section>
</template>
