export type SessionType = 'clinic' | 'consultation' | 'both'
export type ConsultationType = 'clinic' | 'consultation'
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'
export type PreferredContactMethod = 'voice' | 'whatsapp' | 'video'

export interface AppointmentSlot {
  id: string
  slot_date: string
  start_time: string
  end_time: string | null
  session_type: SessionType
  is_booked: boolean
  created_at: string
}

export interface Booking {
  id: string
  slot_id: string
  branch: string
  patient_name: string
  patient_phone: string
  patient_email: string | null
  consultation_type: ConsultationType
  notes: string | null
  patient_age?: number | null
  procedure_interest?: string | null
  previous_procedures?: string | null
  chronic_conditions?: string | null
  preferred_contact?: PreferredContactMethod | null
  status: BookingStatus
  created_at: string
}

export interface BookingWithSlot extends Booking {
  appointment_slots: AppointmentSlot | null
}

export interface BlogPost {
  id: string
  slug: string
  title_ar: string
  title_en: string
  excerpt_ar: string
  excerpt_en: string
  content_ar: string
  content_en: string
  category_ar: string | null
  category_en: string | null
  cover_image: string | null
  published: boolean
  created_at: string
  updated_at: string
}

export interface WeekdaySlotTemplate {
  start_time: string
  end_time: string
}

export interface WeeklyScheduleDay {
  day_of_week: number
  is_active: boolean
  slots: WeekdaySlotTemplate[]
  updated_at?: string
}

export type UserRole = 'admin' | 'receptionist' | 'editor'

export interface DashboardUser {
  id: string
  username: string
  full_name: string
  role: UserRole
  is_active: boolean
  created_at?: string
}
