-- ============================================================================
-- Prof. Dr. Khaled Al-Shaqanqiri - Aesthetic Medicine Website
-- Supabase PostgreSQL Schema, RLS Policies, Admin RPCs & Atomic Booking
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Appointment Slots Table
CREATE TABLE IF NOT EXISTS public.appointment_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  session_type TEXT NOT NULL DEFAULT 'clinic' CHECK (session_type IN ('clinic', 'consultation', 'both')),
  is_booked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_slot_date_time UNIQUE (slot_date, start_time)
);

-- 2. Bookings Table (slot_id is UNIQUE so a slot can NEVER be booked twice)
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id UUID NOT NULL UNIQUE REFERENCES public.appointment_slots(id) ON DELETE CASCADE,
  branch TEXT NOT NULL DEFAULT 'مصر الجديدة',
  patient_name TEXT NOT NULL,
  patient_phone TEXT NOT NULL,
  patient_email TEXT,
  consultation_type TEXT NOT NULL DEFAULT 'clinic' CHECK (consultation_type IN ('clinic', 'consultation')),
  notes TEXT,
  patient_age INTEGER,
  procedure_interest TEXT,
  previous_procedures TEXT,
  chronic_conditions TEXT,
  preferred_contact TEXT CHECK (preferred_contact IN ('voice', 'whatsapp', 'video')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Blog Posts Table
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL,
  excerpt_ar TEXT NOT NULL,
  excerpt_en TEXT NOT NULL,
  content_ar TEXT NOT NULL,
  content_en TEXT NOT NULL,
  category_ar TEXT DEFAULT 'الطب التجميلي',
  category_en TEXT DEFAULT 'Aesthetic Medicine',
  cover_image TEXT,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_slots_date_booked ON public.appointment_slots (slot_date, is_booked);
CREATE INDEX IF NOT EXISTS idx_blog_published_created ON public.blog_posts (published, created_at DESC);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

ALTER TABLE public.appointment_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view appointment slots" ON public.appointment_slots;
CREATE POLICY "Public can view appointment slots"
  ON public.appointment_slots FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "Doctor can manage appointment slots" ON public.appointment_slots;
CREATE POLICY "Doctor can manage appointment slots"
  ON public.appointment_slots FOR ALL TO authenticated USING (TRUE) WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Doctor can manage bookings" ON public.bookings;
CREATE POLICY "Doctor can manage bookings"
  ON public.bookings FOR ALL TO authenticated USING (TRUE) WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Public can view published blog posts" ON public.blog_posts;
CREATE POLICY "Public can view published blog posts"
  ON public.blog_posts FOR SELECT TO anon, authenticated USING (published = TRUE);

DROP POLICY IF EXISTS "Doctor can manage all blog posts" ON public.blog_posts;
CREATE POLICY "Doctor can manage all blog posts"
  ON public.blog_posts FOR ALL TO authenticated USING (TRUE) WITH CHECK (TRUE);

-- ============================================================================
-- Public Atomic Booking RPC (Prevents double-booking under concurrency)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.book_appointment_slot(
  p_slot_id UUID,
  p_branch TEXT,
  p_patient_name TEXT,
  p_patient_phone TEXT,
  p_patient_email TEXT DEFAULT NULL,
  p_consultation_type TEXT DEFAULT 'clinic',
  p_notes TEXT DEFAULT NULL
)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_slot public.appointment_slots%ROWTYPE;
  v_booking public.bookings%ROWTYPE;
  v_clean_phone TEXT;
  v_cairo_now TIMESTAMP;
BEGIN
  SELECT * INTO v_slot
  FROM public.appointment_slots
  WHERE id = p_slot_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'SLOT_NOT_FOUND';
  END IF;

  IF v_slot.is_booked THEN
    RAISE EXCEPTION 'SLOT_ALREADY_BOOKED';
  END IF;

  v_cairo_now := NOW() AT TIME ZONE 'Africa/Cairo';

  -- Enforce 24-hour advance booking rule for public patients
  IF TRIM(p_patient_name) <> 'عميل واتساب' THEN
    IF (v_slot.slot_date + v_slot.start_time) < (v_cairo_now + INTERVAL '24 hours') THEN
      RAISE EXCEPTION 'TOO_SOON_24H';
    END IF;
  END IF;

  -- Enforce 1 active upcoming booking per phone number
  v_clean_phone := regexp_replace(TRIM(COALESCE(p_patient_phone, '')), '[^0-9]', '', 'g');
  IF length(v_clean_phone) >= 6 AND TRIM(p_patient_name) <> 'عميل واتساب' THEN
    IF EXISTS (
      SELECT 1
      FROM public.bookings b
      JOIN public.appointment_slots s ON s.id = b.slot_id
      WHERE regexp_replace(b.patient_phone, '[^0-9]', '', 'g') = v_clean_phone
        AND b.status IN ('pending', 'confirmed')
        AND (s.slot_date + COALESCE(s.end_time, s.start_time)) > v_cairo_now
    ) THEN
      RAISE EXCEPTION 'ACTIVE_BOOKING_EXISTS';
    END IF;
  END IF;

  UPDATE public.appointment_slots SET is_booked = TRUE WHERE id = p_slot_id;

  INSERT INTO public.bookings (
    slot_id, branch, patient_name, patient_phone, patient_email, consultation_type, notes, status
  )
  VALUES (
    p_slot_id,
    COALESCE(NULLIF(TRIM(p_branch), ''), 'مصر الجديدة'),
    TRIM(p_patient_name),
    TRIM(p_patient_phone),
    NULLIF(TRIM(COALESCE(p_patient_email, '')), ''),
    p_consultation_type,
    NULLIF(TRIM(COALESCE(p_notes, '')), ''),
    'pending'
  )
  RETURNING * INTO v_booking;

  RETURN v_booking;
END;
$$;

GRANT EXECUTE ON FUNCTION public.book_appointment_slot(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;

-- ============================================================================
-- Post-Booking Aesthetic Assessment RPC
-- ============================================================================

CREATE OR REPLACE FUNCTION public.update_booking_intake(
  p_booking_id UUID,
  p_patient_age INTEGER DEFAULT NULL,
  p_procedure_interest TEXT DEFAULT NULL,
  p_previous_procedures TEXT DEFAULT NULL,
  p_chronic_conditions TEXT DEFAULT NULL,
  p_preferred_contact TEXT DEFAULT NULL
)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking public.bookings;
BEGIN
  UPDATE public.bookings
  SET
    patient_age = COALESCE(p_patient_age, patient_age),
    procedure_interest = NULLIF(TRIM(COALESCE(p_procedure_interest, '')), ''),
    previous_procedures = NULLIF(TRIM(COALESCE(p_previous_procedures, '')), ''),
    chronic_conditions = NULLIF(TRIM(COALESCE(p_chronic_conditions, '')), ''),
    preferred_contact = CASE
      WHEN p_preferred_contact IN ('voice', 'whatsapp', 'video') THEN p_preferred_contact
      ELSE preferred_contact
    END
  WHERE id = p_booking_id
  RETURNING * INTO v_booking;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'BOOKING_NOT_FOUND';
  END IF;

  RETURN v_booking;
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_booking_intake(UUID, INTEGER, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;

-- ============================================================================
-- Doctor Dashboard RPCs (Doctor Login: drkhaled / 123456)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.admin_upsert_slots(
  p_secret TEXT,
  p_slots JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item JSONB;
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_slots)
  LOOP
    INSERT INTO public.appointment_slots (slot_date, start_time, end_time, session_type)
    VALUES (
      (v_item->>'slot_date')::DATE,
      (v_item->>'start_time')::TIME,
      NULLIF(v_item->>'end_time', '')::TIME,
      COALESCE(NULLIF(v_item->>'session_type', ''), 'clinic')
    )
    ON CONFLICT (slot_date, start_time) DO NOTHING;
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_upsert_slots(TEXT, JSONB) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_delete_slot(
  p_secret TEXT,
  p_slot_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;
  DELETE FROM public.appointment_slots WHERE id = p_slot_id AND is_booked = FALSE;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_delete_slot(TEXT, UUID) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_get_bookings(p_secret TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  RETURN COALESCE(
    (
      SELECT jsonb_agg(
        to_jsonb(b) || jsonb_build_object('appointment_slots', to_jsonb(s))
        ORDER BY b.created_at DESC
      )
      FROM public.bookings b
      LEFT JOIN public.appointment_slots s ON s.id = b.slot_id
    ),
    '[]'::JSONB
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_get_bookings(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_update_booking_status(
  p_secret TEXT,
  p_booking_id UUID,
  p_status TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;
  UPDATE public.bookings SET status = p_status WHERE id = p_booking_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_update_booking_status(TEXT, UUID, TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_update_booking_details(
  p_secret TEXT,
  p_booking_id UUID,
  p_branch TEXT,
  p_patient_name TEXT,
  p_patient_phone TEXT,
  p_notes TEXT DEFAULT NULL,
  p_status TEXT DEFAULT 'pending'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  UPDATE public.bookings
  SET
    branch = COALESCE(NULLIF(TRIM(p_branch), ''), branch),
    patient_name = COALESCE(NULLIF(TRIM(p_patient_name), ''), patient_name),
    patient_phone = COALESCE(NULLIF(TRIM(p_patient_phone), ''), patient_phone),
    notes = NULLIF(TRIM(COALESCE(p_notes, '')), ''),
    status = CASE
      WHEN p_status IN ('pending', 'confirmed', 'completed', 'cancelled') THEN p_status
      ELSE status
    END
  WHERE id = p_booking_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_update_booking_details(TEXT, UUID, TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_cancel_booking(
  p_secret TEXT,
  p_booking_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_slot_id UUID;
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  SELECT slot_id INTO v_slot_id FROM public.bookings WHERE id = p_booking_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'BOOKING_NOT_FOUND';
  END IF;

  DELETE FROM public.bookings WHERE id = p_booking_id;
  UPDATE public.appointment_slots SET is_booked = FALSE WHERE id = v_slot_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_cancel_booking(TEXT, UUID) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_get_posts(p_secret TEXT)
RETURNS SETOF public.blog_posts
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;
  RETURN QUERY SELECT * FROM public.blog_posts ORDER BY created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_get_posts(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_upsert_post(
  p_secret TEXT,
  p_post JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  IF NULLIF(p_post->>'id', '') IS NOT NULL THEN
    UPDATE public.blog_posts
    SET
      slug = p_post->>'slug',
      title_ar = p_post->>'title_ar',
      title_en = p_post->>'title_en',
      excerpt_ar = p_post->>'excerpt_ar',
      excerpt_en = p_post->>'excerpt_en',
      content_ar = p_post->>'content_ar',
      content_en = p_post->>'content_en',
      category_ar = p_post->>'category_ar',
      category_en = p_post->>'category_en',
      cover_image = NULLIF(p_post->>'cover_image', ''),
      published = COALESCE((p_post->>'published')::BOOLEAN, TRUE),
      updated_at = NOW()
    WHERE id = (p_post->>'id')::UUID;
  ELSE
    INSERT INTO public.blog_posts (
      slug, title_ar, title_en, excerpt_ar, excerpt_en, content_ar, content_en,
      category_ar, category_en, cover_image, published
    )
    VALUES (
      p_post->>'slug',
      p_post->>'title_ar',
      p_post->>'title_en',
      p_post->>'excerpt_ar',
      p_post->>'excerpt_en',
      p_post->>'content_ar',
      p_post->>'content_en',
      p_post->>'category_ar',
      p_post->>'category_en',
      NULLIF(p_post->>'cover_image', ''),
      COALESCE((p_post->>'published')::BOOLEAN, TRUE)
    )
    ON CONFLICT (slug) DO NOTHING;
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_upsert_post(TEXT, JSONB) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_delete_post(
  p_secret TEXT,
  p_post_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;
  DELETE FROM public.blog_posts WHERE id = p_post_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_delete_post(TEXT, UUID) TO anon, authenticated;

-- ============================================================================
-- Weekly Recurring Schedule (Manage by Day of Week)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.weekly_schedule (
  day_of_week INT PRIMARY KEY CHECK (day_of_week BETWEEN 0 AND 6),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  slots JSONB NOT NULL DEFAULT '[]'::JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.weekly_schedule ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Doctor can manage weekly schedule" ON public.weekly_schedule;
CREATE POLICY "Doctor can manage weekly schedule"
  ON public.weekly_schedule FOR ALL TO authenticated USING (TRUE) WITH CHECK (TRUE);

CREATE OR REPLACE FUNCTION public.admin_get_weekly_schedule(p_secret TEXT)
RETURNS SETOF public.weekly_schedule
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;
  RETURN QUERY SELECT * FROM public.weekly_schedule ORDER BY day_of_week ASC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_get_weekly_schedule(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_save_weekday_schedule(
  p_secret TEXT,
  p_day_of_week INT,
  p_is_active BOOLEAN,
  p_slots JSONB,
  p_days_ahead INT DEFAULT 60
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_day DATE;
  v_item JSONB;
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  INSERT INTO public.weekly_schedule (day_of_week, is_active, slots, updated_at)
  VALUES (p_day_of_week, p_is_active, COALESCE(p_slots, '[]'::JSONB), NOW())
  ON CONFLICT (day_of_week) DO UPDATE
    SET is_active = EXCLUDED.is_active,
        slots = EXCLUDED.slots,
        updated_at = NOW();

  DELETE FROM public.appointment_slots
  WHERE slot_date >= CURRENT_DATE
    AND slot_date <= CURRENT_DATE + p_days_ahead
    AND EXTRACT(DOW FROM slot_date) = p_day_of_week
    AND is_booked = FALSE;

  IF p_is_active THEN
    FOR d IN 0..p_days_ahead LOOP
      v_day := CURRENT_DATE + d;
      IF EXTRACT(DOW FROM v_day) = p_day_of_week THEN
        FOR v_item IN SELECT * FROM jsonb_array_elements(COALESCE(p_slots, '[]'::JSONB))
        LOOP
          INSERT INTO public.appointment_slots (slot_date, start_time, end_time, session_type)
          VALUES (
            v_day,
            (v_item->>'start_time')::TIME,
            NULLIF(v_item->>'end_time', '')::TIME,
            'clinic'
          )
          ON CONFLICT (slot_date, start_time) DO NOTHING;
        END LOOP;
      END IF;
    END LOOP;
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_save_weekday_schedule(TEXT, INT, BOOLEAN, JSONB, INT) TO anon, authenticated;

-- Seed default weekly schedule (Sat-Thu active 2 PM - 10 PM, Friday off)
INSERT INTO public.weekly_schedule (day_of_week, is_active, slots)
VALUES
  (0, TRUE, '[{"start_time":"14:00","end_time":"14:45"},{"start_time":"15:00","end_time":"15:45"},{"start_time":"16:00","end_time":"16:45"},{"start_time":"17:00","end_time":"17:45"},{"start_time":"18:00","end_time":"18:45"},{"start_time":"19:00","end_time":"19:45"},{"start_time":"20:00","end_time":"20:45"},{"start_time":"21:00","end_time":"21:45"}]'::JSONB),
  (1, TRUE, '[{"start_time":"14:00","end_time":"14:45"},{"start_time":"15:00","end_time":"15:45"},{"start_time":"16:00","end_time":"16:45"},{"start_time":"17:00","end_time":"17:45"},{"start_time":"18:00","end_time":"18:45"},{"start_time":"19:00","end_time":"19:45"},{"start_time":"20:00","end_time":"20:45"},{"start_time":"21:00","end_time":"21:45"}]'::JSONB),
  (2, TRUE, '[{"start_time":"14:00","end_time":"14:45"},{"start_time":"15:00","end_time":"15:45"},{"start_time":"16:00","end_time":"16:45"},{"start_time":"17:00","end_time":"17:45"},{"start_time":"18:00","end_time":"18:45"},{"start_time":"19:00","end_time":"19:45"},{"start_time":"20:00","end_time":"20:45"},{"start_time":"21:00","end_time":"21:45"}]'::JSONB),
  (3, TRUE, '[{"start_time":"14:00","end_time":"14:45"},{"start_time":"15:00","end_time":"15:45"},{"start_time":"16:00","end_time":"16:45"},{"start_time":"17:00","end_time":"17:45"},{"start_time":"18:00","end_time":"18:45"},{"start_time":"19:00","end_time":"19:45"},{"start_time":"20:00","end_time":"20:45"},{"start_time":"21:00","end_time":"21:45"}]'::JSONB),
  (4, TRUE, '[{"start_time":"14:00","end_time":"14:45"},{"start_time":"15:00","end_time":"15:45"},{"start_time":"16:00","end_time":"16:45"},{"start_time":"17:00","end_time":"17:45"},{"start_time":"18:00","end_time":"18:45"},{"start_time":"19:00","end_time":"19:45"},{"start_time":"20:00","end_time":"20:45"},{"start_time":"21:00","end_time":"21:45"}]'::JSONB),
  (5, FALSE, '[]'::JSONB),
  (6, TRUE, '[{"start_time":"14:00","end_time":"14:45"},{"start_time":"15:00","end_time":"15:45"},{"start_time":"16:00","end_time":"16:45"},{"start_time":"17:00","end_time":"17:45"},{"start_time":"18:00","end_time":"18:45"},{"start_time":"19:00","end_time":"19:45"},{"start_time":"20:00","end_time":"20:45"},{"start_time":"21:00","end_time":"21:45"}]'::JSONB)
ON CONFLICT (day_of_week) DO NOTHING;

-- Seed 30 Days of Clinic Appointments (2 PM - 10 PM, Friday OFF)
DO $$
DECLARE
  v_day DATE;
  v_dow INT;
  v_slots TIME[][] := ARRAY[
    ARRAY['14:00:00'::TIME, '14:45:00'::TIME],
    ARRAY['15:00:00'::TIME, '15:45:00'::TIME],
    ARRAY['16:00:00'::TIME, '16:45:00'::TIME],
    ARRAY['17:00:00'::TIME, '17:45:00'::TIME],
    ARRAY['18:00:00'::TIME, '18:45:00'::TIME],
    ARRAY['19:00:00'::TIME, '19:45:00'::TIME],
    ARRAY['20:00:00'::TIME, '20:45:00'::TIME],
    ARRAY['21:00:00'::TIME, '21:45:00'::TIME]
  ];
  i INT;
BEGIN
  FOR d IN 0..29 LOOP
    v_day := CURRENT_DATE + d;
    v_dow := EXTRACT(DOW FROM v_day);
    IF v_dow <> 5 THEN
      FOR i IN 1..array_length(v_slots, 1) LOOP
        INSERT INTO public.appointment_slots (slot_date, start_time, end_time, session_type)
        VALUES (v_day, v_slots[i][1], v_slots[i][2], 'clinic')
        ON CONFLICT (slot_date, start_time) DO NOTHING;
      END LOOP;
    END IF;
  END LOOP;
END $$;

-- ============================================================================
-- Dashboard Users & Role-Based Access Control (RBAC)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.dashboard_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'receptionist' CHECK (role IN ('admin', 'receptionist', 'editor')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.dashboard_users ENABLE ROW LEVEL SECURITY;

-- Seed Main Super Admin: Drkhaled / Drkhaled2027
INSERT INTO public.dashboard_users (username, password_hash, full_name, role, is_active)
VALUES (
  'Drkhaled',
  crypt('Drkhaled2027', gen_salt('bf')),
  'أ.د. خالد الشقنقيري',
  'admin',
  TRUE
)
ON CONFLICT (username) DO UPDATE
  SET password_hash = crypt('Drkhaled2027', gen_salt('bf')),
      role = 'admin',
      is_active = TRUE;

-- Seed Secretary Account: assistant / 123456 (Bookings CRUD only)
INSERT INTO public.dashboard_users (username, password_hash, full_name, role, is_active)
VALUES (
  'assistant',
  crypt('123456', gen_salt('bf')),
  'السكرتارية',
  'receptionist',
  TRUE
)
ON CONFLICT (username) DO UPDATE
  SET password_hash = crypt('123456', gen_salt('bf')),
      role = 'receptionist',
      is_active = TRUE;

CREATE OR REPLACE FUNCTION public.dashboard_login(
  p_username TEXT,
  p_password TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user public.dashboard_users%ROWTYPE;
BEGIN
  SELECT * INTO v_user
  FROM public.dashboard_users
  WHERE LOWER(username) = LOWER(TRIM(p_username))
    AND is_active = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVALID_CREDENTIALS';
  END IF;

  IF v_user.password_hash <> crypt(p_password, v_user.password_hash) THEN
    RAISE EXCEPTION 'INVALID_CREDENTIALS';
  END IF;

  RETURN jsonb_build_object(
    'id', v_user.id,
    'username', v_user.username,
    'full_name', v_user.full_name,
    'role', v_user.role,
    'is_active', v_user.is_active
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.dashboard_login(TEXT, TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_get_users(p_secret TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  RETURN COALESCE(
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', u.id,
          'username', u.username,
          'full_name', u.full_name,
          'role', u.role,
          'is_active', u.is_active,
          'created_at', u.created_at
        )
        ORDER BY u.created_at ASC
      )
      FROM public.dashboard_users u
    ),
    '[]'::JSONB
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_get_users(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_upsert_user(
  p_secret TEXT,
  p_user JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id TEXT := NULLIF(TRIM(COALESCE(p_user->>'id', '')), '');
  v_password TEXT := NULLIF(TRIM(COALESCE(p_user->>'password', '')), '');
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  IF v_id IS NOT NULL THEN
    UPDATE public.dashboard_users
    SET
      full_name = COALESCE(NULLIF(TRIM(p_user->>'full_name'), ''), full_name),
      role = COALESCE(NULLIF(TRIM(p_user->>'role'), ''), role),
      is_active = COALESCE((p_user->>'is_active')::BOOLEAN, is_active),
      password_hash = CASE
        WHEN v_password IS NOT NULL THEN crypt(v_password, gen_salt('bf'))
        ELSE password_hash
      END
    WHERE id = v_id::UUID;
  ELSE
    IF v_password IS NULL THEN
      RAISE EXCEPTION 'PASSWORD_REQUIRED';
    END IF;
    INSERT INTO public.dashboard_users (username, password_hash, full_name, role, is_active)
    VALUES (
      TRIM(p_user->>'username'),
      crypt(v_password, gen_salt('bf')),
      TRIM(p_user->>'full_name'),
      COALESCE(NULLIF(TRIM(p_user->>'role'), ''), 'receptionist'),
      COALESCE((p_user->>'is_active')::BOOLEAN, TRUE)
    );
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_upsert_user(TEXT, JSONB) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_delete_user(
  p_secret TEXT,
  p_user_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_secret <> 'drkhaled-123456' THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;
  DELETE FROM public.dashboard_users
  WHERE id = p_user_id
    AND LOWER(username) <> 'drkhaled';
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_delete_user(TEXT, UUID) TO anon, authenticated;
