-- Cru-VSU Audit Hardening: Tighten RLS, Fix Discipler Insert Scope, Add Indexes, Auth Trigger & Subtree RPC

-- 1. Harden is_admin() with explicit search_path and NULL auth guard
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
        FROM public.profiles
       WHERE auth_user_id = auth.uid()
         AND role = 'admin'
    );
$$;

-- 2. Tighten & consolidate RLS policies (fixes insert spoofing, scoping bug, initPlan, and multiple permissive policies)

-- 2a. profiles
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Disciplers and admins can add disciple nodes" ON public.profiles;
CREATE POLICY "Authenticated users can insert own or disciple profiles"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    ((SELECT auth.uid()) = auth_user_id)
    OR (
      auth_user_id IS NULL
      AND EXISTS (
        SELECT 1
          FROM public.profiles AS parent
         WHERE parent.id = profiles.discipler_id
           AND parent.auth_user_id = (SELECT auth.uid())
           AND parent.role IN ('discipler', 'admin')
      )
    )
    OR (SELECT public.is_admin())
  );

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Authenticated users can update own or admin any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = auth_user_id OR (SELECT public.is_admin()))
  WITH CHECK ((SELECT auth.uid()) = auth_user_id OR (SELECT public.is_admin()));

-- 2b. join_inquiries
DROP POLICY IF EXISTS "Anyone can submit a join inquiry" ON public.join_inquiries;
CREATE POLICY "Anyone can submit a pending join inquiry"
  ON public.join_inquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND assigned_discipler_id IS NULL
  );

DROP POLICY IF EXISTS "Admins can view all join inquiries" ON public.join_inquiries;
CREATE POLICY "Admins can view all join inquiries"
  ON public.join_inquiries FOR SELECT
  TO authenticated
  USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admins can update join inquiries" ON public.join_inquiries;
CREATE POLICY "Admins can update join inquiries"
  ON public.join_inquiries FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- 2c. discipler_applications
DROP POLICY IF EXISTS "Members can submit discipler applications" ON public.discipler_applications;
CREATE POLICY "Members can submit pending discipler applications"
  ON public.discipler_applications FOR INSERT
  TO authenticated
  WITH CHECK (
    status = 'pending'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
    AND EXISTS (
      SELECT 1
        FROM public.profiles
       WHERE id = applicant_id
         AND auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can view their own discipler applications" ON public.discipler_applications;
DROP POLICY IF EXISTS "Admins can view all discipler applications" ON public.discipler_applications;
CREATE POLICY "Members and admins can view discipler applications"
  ON public.discipler_applications FOR SELECT
  TO authenticated
  USING (
    (SELECT public.is_admin())
    OR EXISTS (
      SELECT 1
        FROM public.profiles
       WHERE id = applicant_id
         AND auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Admins can update discipler applications" ON public.discipler_applications;
CREATE POLICY "Admins can update discipler applications"
  ON public.discipler_applications FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- 2d. mentorship_requests
DROP POLICY IF EXISTS "Users can create their own mentorship requests" ON public.mentorship_requests;
CREATE POLICY "Users can create pending mentorship requests"
  ON public.mentorship_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    status = 'pending'
    AND assigned_discipler_id IS NULL
    AND EXISTS (
      SELECT 1
        FROM public.profiles
       WHERE id = requester_id
         AND auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can view their own mentorship requests" ON public.mentorship_requests;
DROP POLICY IF EXISTS "Admins can view all mentorship requests" ON public.mentorship_requests;
CREATE POLICY "Members and admins can view mentorship requests"
  ON public.mentorship_requests FOR SELECT
  TO authenticated
  USING (
    (SELECT public.is_admin())
    OR EXISTS (
      SELECT 1
        FROM public.profiles
       WHERE id = requester_id
         AND auth_user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Admins can update mentorship requests" ON public.mentorship_requests;
CREATE POLICY "Admins can update mentorship requests"
  ON public.mentorship_requests FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- 2e. ministry_projects
DROP POLICY IF EXISTS "Active ministry projects are viewable by everyone" ON public.ministry_projects;
DROP POLICY IF EXISTS "Admins can view all ministry projects" ON public.ministry_projects;
CREATE POLICY "Public can view active projects or admins all"
  ON public.ministry_projects FOR SELECT
  USING (is_active = true OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admins can insert ministry projects" ON public.ministry_projects;
CREATE POLICY "Admins can insert ministry projects"
  ON public.ministry_projects FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admins can update ministry projects" ON public.ministry_projects;
CREATE POLICY "Admins can update ministry projects"
  ON public.ministry_projects FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- 2f. giving_channels
DROP POLICY IF EXISTS "Public can view active giving channels" ON public.giving_channels;
DROP POLICY IF EXISTS "Admins can view all giving channels" ON public.giving_channels;
CREATE POLICY "Public can view active channels or admins all"
  ON public.giving_channels FOR SELECT
  USING (is_active = true OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admins can insert giving channels" ON public.giving_channels;
CREATE POLICY "Admins can insert giving channels"
  ON public.giving_channels FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admins can update giving channels" ON public.giving_channels;
CREATE POLICY "Admins can update giving channels"
  ON public.giving_channels FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admins can delete giving channels" ON public.giving_channels;
CREATE POLICY "Admins can delete giving channels"
  ON public.giving_channels FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- 2g. donations
DROP POLICY IF EXISTS "Anyone can submit a pending donation" ON public.donations;
CREATE POLICY "Anyone can submit a pending donation"
  ON public.donations FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND verified_by IS NULL
    AND verified_at IS NULL
    AND admin_notes IS NULL
  );

DROP POLICY IF EXISTS "Admins can view all donations" ON public.donations;
CREATE POLICY "Admins can view all donations"
  ON public.donations FOR SELECT
  TO authenticated
  USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "Admins can update donations" ON public.donations;
CREATE POLICY "Admins can update donations"
  ON public.donations FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- 3. Prevent duplicate pending mentorship requests & discipler applications
WITH ranked_mentorship AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY requester_id ORDER BY created_at DESC, id DESC) AS rn
    FROM public.mentorship_requests
   WHERE status = 'pending'
)
UPDATE public.mentorship_requests mr
   SET status = 'closed'
  FROM ranked_mentorship rm
 WHERE mr.id = rm.id
   AND rm.rn > 1;

WITH ranked_apps AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY applicant_id ORDER BY created_at DESC, id DESC) AS rn
    FROM public.discipler_applications
   WHERE status = 'pending'
)
UPDATE public.discipler_applications da
   SET status = 'rejected'
  FROM ranked_apps ra
 WHERE da.id = ra.id
   AND ra.rn > 1;

CREATE UNIQUE INDEX IF NOT EXISTS uniq_pending_mentorship_per_requester
  ON public.mentorship_requests (requester_id)
  WHERE status = 'pending';

CREATE UNIQUE INDEX IF NOT EXISTS uniq_pending_application_per_applicant
  ON public.discipler_applications (applicant_id)
  WHERE status = 'pending';

-- 4. Harden pair_mentorship_request RPC (ownership match + discipler role verification)
CREATE OR REPLACE FUNCTION public.pair_mentorship_request(
  p_request_id UUID,
  p_requester_id UUID,
  p_discipler_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_discipler_depth INT;
  v_discipler_role TEXT;
  v_discipler_is_root BOOLEAN;
  v_new_depth INT;
  v_has_cycle BOOLEAN;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required.'
      USING ERRCODE = '42501';
  END IF;

  IF p_requester_id = p_discipler_id THEN
    RAISE EXCEPTION 'Cannot pair a member with themselves.'
      USING ERRCODE = '22023';
  END IF;

  -- Lock and claim the pending mentorship request matching both request ID and requester ID
  UPDATE public.mentorship_requests
     SET status = 'paired',
         assigned_discipler_id = p_discipler_id
   WHERE id = p_request_id
     AND requester_id = p_requester_id
     AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Mentorship request not found, mismatched requester, or already processed.'
      USING ERRCODE = 'P0002';
  END IF;

  SELECT generation_depth, role, is_root_jesus
    INTO v_discipler_depth, v_discipler_role, v_discipler_is_root
    FROM public.profiles
   WHERE id = p_discipler_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Selected discipler was not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_discipler_role NOT IN ('discipler', 'admin') AND NOT COALESCE(v_discipler_is_root, FALSE) THEN
    RAISE EXCEPTION 'Selected member is not a confirmed discipler or admin.'
      USING ERRCODE = '22023';
  END IF;

  WITH RECURSIVE ancestors AS (
    SELECT id, discipler_id, 0 AS depth
      FROM public.profiles
     WHERE id = p_discipler_id
    UNION ALL
    SELECT p.id, p.discipler_id, a.depth + 1
      FROM public.profiles p
      INNER JOIN ancestors a ON p.id = a.discipler_id
     WHERE a.depth < 100
  )
  SELECT EXISTS (
    SELECT 1 FROM ancestors WHERE id = p_requester_id
  ) INTO v_has_cycle;

  IF v_has_cycle THEN
    RAISE EXCEPTION 'Cannot pair: selected discipler is in the requester downline.'
      USING ERRCODE = '22023';
  END IF;

  v_new_depth := COALESCE(v_discipler_depth, 1) + 1;

  UPDATE public.profiles
     SET discipler_id = p_discipler_id,
         generation_depth = v_new_depth,
         updated_at = NOW()
   WHERE id = p_requester_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Requester profile was not found.'
      USING ERRCODE = 'P0002';
  END IF;

  WITH RECURSIVE downline AS (
    SELECT id, v_new_depth AS depth
      FROM public.profiles
     WHERE id = p_requester_id
    UNION ALL
    SELECT p.id, d.depth + 1
      FROM public.profiles p
      INNER JOIN downline d ON p.discipler_id = d.id
     WHERE d.depth < 100
  )
  UPDATE public.profiles p
     SET generation_depth = d.depth,
         updated_at = NOW()
    FROM downline d
   WHERE p.id = d.id
     AND p.id <> p_requester_id
     AND p.generation_depth IS DISTINCT FROM d.depth;
END;
$$;

-- 5. Single-source profile provisioning on auth.users creation
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (
    auth_user_id,
    full_name,
    college_program,
    role,
    generation_depth
  )
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
      NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
      'Cru Member'
    ),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'college_program'), ''),
    'disciple',
    1
  )
  ON CONFLICT (auth_user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

-- 6. Covering indexes for foreign keys and hot admin/dashboard queries
CREATE INDEX IF NOT EXISTS idx_profiles_discipler_id
  ON public.profiles (discipler_id)
  WHERE discipler_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_mentorship_requests_requester_status
  ON public.mentorship_requests (requester_id, status);

CREATE INDEX IF NOT EXISTS idx_mentorship_requests_assigned_discipler
  ON public.mentorship_requests (assigned_discipler_id)
  WHERE assigned_discipler_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_discipler_applications_applicant_status
  ON public.discipler_applications (applicant_id, status);

CREATE INDEX IF NOT EXISTS idx_discipler_applications_reviewed_by
  ON public.discipler_applications (reviewed_by)
  WHERE reviewed_by IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_join_inquiries_created_at
  ON public.join_inquiries (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_join_inquiries_assigned_discipler
  ON public.join_inquiries (assigned_discipler_id)
  WHERE assigned_discipler_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_ministry_projects_created_by
  ON public.ministry_projects (created_by)
  WHERE created_by IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_donations_verified_by
  ON public.donations (verified_by)
  WHERE verified_by IS NOT NULL;

-- 7. Personal subtree RPC for /dashboard/my-tree (avoids full-table scan in Node.js)
CREATE OR REPLACE FUNCTION public.get_personal_subtree(p_root_id UUID)
RETURNS SETOF public.profiles
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
STABLE
AS $$
  WITH RECURSIVE downline AS (
    SELECT p.*, 0 AS rel_depth, ARRAY[p.id] AS path
      FROM public.profiles p
     WHERE p.id = p_root_id
    UNION ALL
    SELECT c.*, d.rel_depth + 1, d.path || c.id
      FROM public.profiles c
      INNER JOIN downline d ON c.discipler_id = d.id
     WHERE d.rel_depth < 100
       AND NOT (c.id = ANY(d.path))
  )
  SELECT
    id,
    auth_user_id,
    full_name,
    avatar_url,
    college_program,
    testimony,
    favorite_verse,
    role,
    discipler_id,
    generation_depth,
    is_root_jesus,
    created_at,
    updated_at
  FROM downline
  ORDER BY generation_depth ASC, created_at ASC;
$$;

REVOKE ALL ON FUNCTION public.get_personal_subtree(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_personal_subtree(UUID) TO authenticated;
