-- ============================================================
-- 1. SMARTER TRIGGER: first user (or any user when no admin
--    exists) becomes admin. Self-healing — no more stale-count bug.
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  assigned_role VARCHAR(50);
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE role = 'admin') THEN
    assigned_role := 'admin';
  ELSE
    assigned_role := 'staff';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    assigned_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'handle_new_user failed for %: %', NEW.email, SQLERRM;
    RETURN NEW;
END;
$$;

-- ============================================================
-- 2. DELETE YOUR CURRENT TEST USER SO YOU CAN SIGN UP FRESH
--    (auth.users delete cascades to profiles)
-- ============================================================
DELETE FROM auth.users WHERE email = 'danieltau335@gmail.com';

-- Verify it's clean:
SELECT id, email, role FROM profiles;  -- should be 0 rows
SELECT id, email FROM auth.users;      -- should be 0 rows