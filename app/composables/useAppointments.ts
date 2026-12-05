import type {
  AppointmentSlot,
  Booking,
  ConsultationType,
  PreferredContactMethod,
} from '~/types/database'

const STORAGE_BOOKINGS_KEY = 'drkhaled_bookings_v1'
const STORAGE_BOOKED_SLOTS_KEY = 'drkhaled_booked_slot_ids_v1'

const CLINIC_DAILY_SLOTS = [
  { start_time: '14:00', end_time: '14:45' },
  { start_time: '15:00', end_time: '15:45' },
  { start_time: '16:00', end_time: '16:45' },
  { start_time: '17:00', end_time: '17:45' },
  { start_time: '18:00', end_time: '18:45' },
  { start_time: '19:00', end_time: '19:45' },
  { start_time: '20:00', end_time: '20:45' },
  { start_time: '21:00', end_time: '21:45' },
]

function getBookedSlotIds(): Set<string> {
  if (!import.meta.client) return new Set()
  try {
    const raw = localStorage.getItem(STORAGE_BOOKED_SLOTS_KEY)
    const arr = raw ? (JSON.parse(raw) as string[]) : []
    return new Set(arr)
  } catch {
    return new Set()
  }
}

function saveBookedSlotIds(ids: Set<string>) {
  if (!import.meta.client) return
  try {
    localStorage.setItem(STORAGE_BOOKED_SLOTS_KEY, JSON.stringify(Array.from(ids)))
  } catch {
    // ignore storage errors
  }
}

function getStoredBookings(): Booking[] {
  if (!import.meta.client) return []
  try {
    const raw = localStorage.getItem(STORAGE_BOOKINGS_KEY)
    return raw ? (JSON.parse(raw) as Booking[]) : []
  } catch {
    return []
  }
}

function saveStoredBookings(bookings: Booking[]) {
  if (!import.meta.client) return
  try {
    localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(bookings))
  } catch {
    // ignore storage errors
  }
}

function generateUpcomingClinicSlots(daysCount = 30): AppointmentSlot[] {
  const bookedIds = getBookedSlotIds()
  const slots: AppointmentSlot[] = []
  const now = new Date()

  // Start from tomorrow (i = 1) through daysCount
  for (let i = 1; i <= daysCount; i++) {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    // 5 = Friday (Day off)
    if (d.getDay() === 5) continue

    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    const dateStr = `${yyyy}-${mm}-${dd}`

    for (const s of CLINIC_DAILY_SLOTS) {
      const id = `slot-${dateStr}-${s.start_time}`
      slots.push({
        id,
        slot_date: dateStr,
        start_time: s.start_time,
        end_time: s.end_time,
        session_type: 'clinic',
        is_booked: bookedIds.has(id),
        created_at: now.toISOString(),
      })
    }
  }

  return slots
}

export function useAppointments() {
  const fetchUpcomingSlots = async (): Promise<AppointmentSlot[]> => {
    const allSlots = generateUpcomingClinicSlots(30)
    return allSlots.filter((slot) => !slot.is_booked)
  }

  const bookSlot = async (payload: {
    slotId: string
    patientName: string
    patientPhone: string
    patientEmail?: string
    consultationType: ConsultationType
    notes?: string
  }): Promise<Booking> => {
    // Simulate slight async delay for smooth UX
    await new Promise((resolve) => setTimeout(resolve, 350))

    const bookedIds = getBookedSlotIds()
    if (bookedIds.has(payload.slotId)) {
      throw new Error('SLOT_ALREADY_BOOKED')
    }

    bookedIds.add(payload.slotId)
    saveBookedSlotIds(bookedIds)

    const newBooking: Booking = {
      id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      slot_id: payload.slotId,
      patient_name: payload.patientName.trim(),
      patient_phone: payload.patientPhone.trim(),
      patient_email: payload.patientEmail || null,
      consultation_type: payload.consultationType,
      notes: payload.notes || null,
      status: 'pending',
      created_at: new Date().toISOString(),
    }

    const bookings = getStoredBookings()
    bookings.unshift(newBooking)
    saveStoredBookings(bookings)

    return newBooking
  }

  const updateBookingIntake = async (payload: {
    bookingId: string
    patientAge?: number | null
    serviceInterest?: string | null
    painLevel?: string | null
    chronicConditions?: string | null
    preferredContact?: PreferredContactMethod | null
  }): Promise<Booking> => {
    await new Promise((resolve) => setTimeout(resolve, 250))

    const bookings = getStoredBookings()
    const idx = bookings.findIndex((b) => b.id === payload.bookingId)
    if (idx === -1) {
      throw new Error('BOOKING_NOT_FOUND')
    }

    const updated: Booking = {
      ...bookings[idx],
      patient_age: payload.patientAge ?? null,
      service_interest: payload.serviceInterest ?? null,
      pain_level: payload.painLevel ?? null,
      chronic_conditions: payload.chronicConditions ?? null,
      preferred_contact: payload.preferredContact ?? null,
    }

    bookings[idx] = updated
    saveStoredBookings(bookings)
    return updated
  }

  return {
    fetchUpcomingSlots,
    bookSlot,
    updateBookingIntake,
  }
}
