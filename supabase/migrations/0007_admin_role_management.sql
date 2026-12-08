-- Cru-VSU Admin Role Management: Role Audit Log & Guarded Admin RPCs

-- 1. Role Audit Log Table (written exclusively by set_member_role RPC)
CREATE TABLE IF NOT EXISTS public.role_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  target_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  old_role TEXT NOT NULL CHECK (old_role IN ('seeker', 'disciple', 'discipler', 'admin')),
  new_role TEXT NOT NULL CHECK (new_role IN ('seeker', 'disciple', 'discipler', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_role_audit_log_created_at
  ON public.role_audit_log (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_role_audit_log_actor
  ON public.role_audit_log (actor_profile_id);

CREATE INDEX IF NOT EXISTS idx_role_audit_log_target
  ON public.role_audit_log (target_profile_id);

ALTER TABLE public.role_audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view role audit log" ON public.role_audit_log;
CREATE POLICY "Admins can view role audit log"
  ON public.role_audit_log FOR SELECT
  TO authenticated
  USING ((SELECT public.is_admin()));

-- 2. Admin-only RPC returning signed-in member accounts with auth.users.email
CREATE OR REPLACE FUNCTION public.get_admin_member_accounts(
  p_limit INT DEFAULT 200
)
RETURNS TABLE (
  id UUID,
  full_name TEXT,
  email TEXT,
  college_program TEXT,
  role TEXT,
  generation_depth INT,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required.'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    p.full_name,
    u.email::TEXT,
    p.college_program,
    p.role,
    p.generation_depth,
    p.created_at
  FROM public.profiles p
  INNER JOIN auth.users u ON u.id = p.auth_user_id
  WHERE p.auth_user_id IS NOT NULL
    AND p.is_root_jesus = FALSE
  ORDER BY
    CASE p.role
      WHEN 'admin' THEN 0
      WHEN 'discipler' THEN 1
      WHEN 'disciple' THEN 2
      ELSE 3
    END ASC,
    lower(p.full_name) ASC
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 200), 1), 500);
END;
$$;

REVOKE ALL ON FUNCTION public.get_admin_member_accounts(INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_admin_member_accounts(INT) TO authenticated;

-- 3. Guarded RPC to update a linked member's role and record an audit log entry
CREATE OR REPLACE FUNCTION public.set_member_role(
  p_target_profile_id UUID,
  p_new_role TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor_profile_id UUID;
  v_old_role TEXT;
  v_target_auth_user_id UUID;
  v_target_is_root BOOLEAN;
  v_admin_count INT;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required.'
      USING ERRCODE = '42501';
  END IF;

  IF p_new_role NOT IN ('disciple', 'discipler', 'admin') THEN
    RAISE EXCEPTION 'Invalid role: %', p_new_role
      USING ERRCODE = '22023';
  END IF;

  SELECT id
    INTO v_actor_profile_id
    FROM public.profiles
   WHERE auth_user_id = auth.uid()
   LIMIT 1;

  IF v_actor_profile_id IS NULL THEN
    RAISE EXCEPTION 'Admin profile was not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF p_target_profile_id = v_actor_profile_id THEN
    RAISE EXCEPTION 'You cannot change your own role.'
      USING ERRCODE = '22023';
  END IF;

  SELECT role, auth_user_id, is_root_jesus
    INTO v_old_role, v_target_auth_user_id, v_target_is_root
    FROM public.profiles
   WHERE id = p_target_profile_id
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member profile was not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF COALESCE(v_target_is_root, FALSE) OR v_target_auth_user_id IS NULL THEN
    RAISE EXCEPTION 'Only signed-in member accounts can have their role changed.'
      USING ERRCODE = '22023';
  END IF;

  IF v_old_role = p_new_role THEN
    RAISE EXCEPTION 'Member already has this role.'
      USING ERRCODE = '22023';
  END IF;

  IF v_old_role = 'admin' AND p_new_role <> 'admin' THEN
    -- Lock all signed-in non-root admin rows to prevent concurrent last-admin demotion
    PERFORM 1
      FROM public.profiles
     WHERE role = 'admin'
       AND is_root_jesus = FALSE
       AND auth_user_id IS NOT NULL
       FOR UPDATE;

    SELECT COUNT(*)
      INTO v_admin_count
      FROM public.profiles
     WHERE role = 'admin'
       AND is_root_jesus = FALSE
       AND auth_user_id IS NOT NULL;

    IF v_admin_count <= 1 THEN
      RAISE EXCEPTION 'Cannot remove the last remaining admin.'
        USING ERRCODE = '22023';
    END IF;
  END IF;

  UPDATE public.profiles
     SET role = p_new_role,
         updated_at = NOW()
   WHERE id = p_target_profile_id;

  INSERT INTO public.role_audit_log (
    actor_profile_id,
    target_profile_id,
    old_role,
    new_role
  )
  VALUES (
    v_actor_profile_id,
    p_target_profile_id,
    v_old_role,
    p_new_role
  );
END;
$$;

REVOKE ALL ON FUNCTION public.set_member_role(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_member_role(UUID, TEXT) TO authenticated;
