-- PillsRead — AWS Amplify Gen 3 Initial Schema
-- Managed PostgreSQL 17 + PostgREST Data API + Row-Level Security (RLS)
-- Note: auth.uid() returns TEXT in Amplify Gen 3 (Better Auth user ID).

-- 1. Private Family Medicine Cabinet (Strictly per-user via RLS)
CREATE TABLE public.family_medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT auth.uid(),
  medicine_name TEXT NOT NULL CHECK (char_length(medicine_name) BETWEEN 1 AND 180),
  active_salt TEXT NOT NULL CHECK (char_length(active_salt) BETWEEN 1 AND 240),
  purpose_plain TEXT NOT NULL,
  dosage_timing TEXT,
  expiry_date DATE,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'hi')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX family_medicines_user_idx ON public.family_medicines (user_id);
CREATE INDEX family_medicines_salt_idx ON public.family_medicines (lower(active_salt));

ALTER TABLE public.family_medicines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "family_medicines_select_own"
  ON public.family_medicines FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "family_medicines_insert_own"
  ON public.family_medicines FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "family_medicines_update_own"
  ON public.family_medicines FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "family_medicines_delete_own"
  ON public.family_medicines FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

GRANT SELECT, DELETE ON public.family_medicines TO authenticated;
GRANT INSERT (medicine_name, active_salt, purpose_plain, dosage_timing, expiry_date, language),
      UPDATE (medicine_name, active_salt, purpose_plain, dosage_timing, expiry_date, language)
  ON public.family_medicines TO authenticated;


-- 2. Crowdsourced Pharmacy Stock (Public read, authenticated write)
CREATE TABLE public.pharmacy_stock (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id TEXT NOT NULL,
  store_name TEXT NOT NULL,
  medicine_name TEXT NOT NULL,
  active_salt TEXT NOT NULL,
  in_stock BOOLEAN NOT NULL DEFAULT true,
  verified_by_role TEXT NOT NULL DEFAULT 'community'
    CHECK (verified_by_role IN ('community', 'pharmacy')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX pharmacy_stock_place_idx ON public.pharmacy_stock (place_id);
CREATE INDEX pharmacy_stock_salt_idx ON public.pharmacy_stock (lower(active_salt));

ALTER TABLE public.pharmacy_stock ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pharmacy_stock_select_all"
  ON public.pharmacy_stock FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "pharmacy_stock_insert_auth"
  ON public.pharmacy_stock FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "pharmacy_stock_update_auth"
  ON public.pharmacy_stock FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) IS NOT NULL)
  WITH CHECK ((SELECT auth.uid()) IS NOT NULL);

GRANT SELECT ON public.pharmacy_stock TO anon, authenticated;
GRANT INSERT (place_id, store_name, medicine_name, active_salt, in_stock, verified_by_role),
      UPDATE (in_stock, verified_by_role, updated_at)
  ON public.pharmacy_stock TO authenticated;


-- 3. Time-Limited 24-Hour Doctor Emergency Share Links
CREATE TABLE public.emergency_shares (
  share_token UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT auth.uid(),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX emergency_shares_user_idx ON public.emergency_shares (user_id);

ALTER TABLE public.emergency_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY "emergency_shares_select_own"
  ON public.emergency_shares FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "emergency_shares_insert_own"
  ON public.emergency_shares FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "emergency_shares_delete_own"
  ON public.emergency_shares FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

GRANT SELECT, DELETE ON public.emergency_shares TO authenticated;
GRANT INSERT (expires_at) ON public.emergency_shares TO authenticated;


-- 4. Safe Read-Only RPC for Doctors Opening /emergency/[token]
-- Returns ONLY non-expired medicine summary fields without exposing user_id.
CREATE OR REPLACE FUNCTION public.get_emergency_medicines(p_token UUID)
RETURNS TABLE (
  medicine_name TEXT,
  active_salt TEXT,
  dosage_timing TEXT,
  expiry_date DATE
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT fm.medicine_name, fm.active_salt, fm.dosage_timing, fm.expiry_date
  FROM public.emergency_shares es
  JOIN public.family_medicines fm ON fm.user_id = es.user_id
  WHERE es.share_token = p_token
    AND es.expires_at > now()
  ORDER BY fm.expiry_date ASC NULLS LAST;
$$;

GRANT EXECUTE ON FUNCTION public.get_emergency_medicines(UUID) TO anon, authenticated;
