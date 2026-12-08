import type {
  AppointmentSlot,
  Booking,
  BookingStatus,
  BookingWithSlot,
  ConsultationType,
  PreferredContactMethod,
  SessionType,
  WeekdaySlotTemplate,
  WeeklyScheduleDay,
} from '~/types/database'

const ADMIN_SECRET = 'drkhaled-123456'

const STANDARD_DAILY_SLOTS = [
  { start_time: '14:00', end_time: '14:45' },
  { start_time: '15:00', end_time: '15:45' },
  { start_time: '16:00', end_time: '16:45' },
  { start_time: '17:00', end_time: '17:45' },
  { start_time: '18:00', end_time: '18:45' },
  { start_time: '19:00', end_time: '19:45' },
  { start_time: '20:00', end_time: '20:45' },
  { start_time: '21:00', end_time: '21:45' },
]

export function useAppointments() {
  const { supabase, isConfigured } = useSupabase()

  const fetchUpcomingSlots = async (): Promise<AppointmentSlot[]> => {
    if (!isConfigured || !supabase) return []

    const now = new Date()
    const yyyy = now.getFullYear()
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')
    const today = `${yyyy}-${mm}-${dd}`

    const { data, error } = await supabase
      .from('appointment_slots')
      .select('*')
      .gte('slot_date', today)
      .eq('is_booked', false)
      .order('slot_date', { ascending: true })
      .order('start_time', { ascending: true })

    if (error) throw error

    const minAllowedMs = now.getTime() + 24 * 60 * 60 * 1000
    return ((data ?? []) as AppointmentSlot[]).filter((slot) => {
      const slotDateTime = new Date(`${slot.slot_date}T${slot.start_time.slice(0, 5)}:00`)
      return slotDateTime.getTime() >= minAllowedMs
    })
  }

  const bookSlot = async (payload: {
    slotId: string
    branch: string
    patientName: string
    patientPhone: string
    patientEmail?: string
    consultationType: ConsultationType
    notes?: string
  }): Promise<Booking> => {
    if (!isConfigured || !supabase) {
      throw new Error('SUPABASE_NOT_CONFIGURED')
    }

    const { data, error } = await supabase.rpc('book_appointment_slot', {
      p_slot_id: payload.slotId,
      p_branch: payload.branch,
      p_patient_name: payload.patientName,
      p_patient_phone: payload.patientPhone,
      p_patient_email: payload.patientEmail || null,
      p_consultation_type: payload.consultationType,
      p_notes: payload.notes || null,
    })

    if (error) {
      if (error.message?.includes('SLOT_ALREADY_BOOKED')) {
        throw new Error('SLOT_ALREADY_BOOKED')
      }
      if (error.message?.includes('ACTIVE_BOOKING_EXISTS')) {
        throw new Error('ACTIVE_BOOKING_EXISTS')
      }
      if (error.message?.includes('TOO_SOON_24H')) {
        throw new Error('TOO_SOON_24H')
      }
      throw error
    }

    return data as Booking
  }

  const updateBookingIntake = async (payload: {
    bookingId: string
    patientAge?: number | null
    procedureInterest?: string | null
    previousProcedures?: string | null
    chronicConditions?: string | null
    preferredContact?: PreferredContactMethod | null
  }): Promise<Booking> => {
    if (!isConfigured || !supabase) {
      throw new Error('SUPABASE_NOT_CONFIGURED')
    }

    const { data, error } = await supabase.rpc('update_booking_intake', {
      p_booking_id: payload.bookingId,
      p_patient_age: payload.patientAge || null,
      p_procedure_interest: payload.procedureInterest || null,
      p_previous_procedures: payload.previousProcedures || null,
      p_chronic_conditions: payload.chronicConditions || null,
      p_preferred_contact: payload.preferredContact || null,
    })

    if (error) throw error
    return data as Booking
  }

  // Doctor Dashboard Methods (via SECURITY DEFINER RPCs)
  const fetchAllSlotsAdmin = async (): Promise<AppointmentSlot[]> => {
    if (!isConfigured || !supabase) return []

    const { data, error } = await supabase
      .from('appointment_slots')
      .select('*')
      .order('slot_date', { ascending: true })
      .order('start_time', { ascending: true })

    if (error) throw error
    return (data ?? []) as AppointmentSlot[]
  }

  const createSlots = async (
    slots: Array<{
      slot_date: string
      start_time: string
      end_time?: string | null
      session_type: SessionType
    }>,
  ) => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    const { error } = await supabase.rpc('admin_upsert_slots', {
      p_secret: ADMIN_SECRET,
      p_slots: slots,
    })

    if (error) throw error
  }

  const generateStandardSchedule = async (daysCount = 30) => {
    const slotsToCreate: Array<{
      slot_date: string
      start_time: string
      end_time: string
      session_type: SessionType
    }> = []

    const base = new Date()
    for (let i = 0; i < daysCount; i++) {
      const d = new Date(base)
      d.setDate(base.getDate() + i)
      if (d.getDay() === 5) continue

      const yyyy = d.getFullYear()
      const mm = String(d.getMonth() + 1).padStart(2, '0')
      const dd = String(d.getDate()).padStart(2, '0')
      const dateStr = `${yyyy}-${mm}-${dd}`

      for (const s of STANDARD_DAILY_SLOTS) {
        slotsToCreate.push({
          slot_date: dateStr,
          start_time: s.start_time,
          end_time: s.end_time,
          session_type: 'clinic',
        })
      }
    }

    await createSlots(slotsToCreate)
  }

  const deleteSlot = async (slotId: string) => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    const { error } = await supabase.rpc('admin_delete_slot', {
      p_secret: ADMIN_SECRET,
      p_slot_id: slotId,
    })

    if (error) throw error
  }

  const fetchBookingsAdmin = async (): Promise<BookingWithSlot[]> => {
    if (!isConfigured || !supabase) return []

    const { data, error } = await supabase.rpc('admin_get_bookings', {
      p_secret: ADMIN_SECRET,
    })

    if (error) throw error
    return (data ?? []) as BookingWithSlot[]
  }

  const updateBookingStatus = async (bookingId: string, status: BookingStatus) => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    const { error } = await supabase.rpc('admin_update_booking_status', {
      p_secret: ADMIN_SECRET,
      p_booking_id: bookingId,
      p_status: status,
    })

    if (error) throw error
  }

  const updateBookingDetails = async (payload: {
    bookingId: string
    branch: string
    patientName: string
    patientPhone: string
    notes?: string
    status: BookingStatus
  }) => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    const { error } = await supabase.rpc('admin_update_booking_details', {
      p_secret: ADMIN_SECRET,
      p_booking_id: payload.bookingId,
      p_branch: payload.branch,
      p_patient_name: payload.patientName,
      p_patient_phone: payload.patientPhone,
      p_notes: payload.notes || null,
      p_status: payload.status,
    })

    if (error) throw error
  }

  const cancelAndReleaseBooking = async (bookingId: string) => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    const { error } = await supabase.rpc('admin_cancel_booking', {
      p_secret: ADMIN_SECRET,
      p_booking_id: bookingId,
    })

    if (error) throw error
  }

  const fetchWeeklyScheduleAdmin = async (): Promise<WeeklyScheduleDay[]> => {
    if (!isConfigured || !supabase) return []

    const { data, error } = await supabase.rpc('admin_get_weekly_schedule', {
      p_secret: ADMIN_SECRET,
    })

    if (error) throw error
    return (data ?? []) as WeeklyScheduleDay[]
  }

  const saveWeekdaySchedule = async (
    dayOfWeek: number,
    isActive: boolean,
    slots: WeekdaySlotTemplate[],
    daysAhead = 60,
  ) => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    const { error } = await supabase.rpc('admin_save_weekday_schedule', {
      p_secret: ADMIN_SECRET,
      p_day_of_week: dayOfWeek,
      p_is_active: isActive,
      p_slots: slots,
      p_days_ahead: daysAhead,
    })

    if (error) throw error
  }

  return {
    isConfigured,
    fetchUpcomingSlots,
    bookSlot,
    updateBookingIntake,
    fetchAllSlotsAdmin,
    createSlots,
    generateStandardSchedule,
    deleteSlot,
    fetchBookingsAdmin,
    updateBookingStatus,
    updateBookingDetails,
    cancelAndReleaseBooking,
    fetchWeeklyScheduleAdmin,
    saveWeekdaySchedule,
  }
}
