-- ============================================================
-- CMCA PAYMENT APP - FULL DATABASE SCHEMA (v2)
-- Ok Tedi Mining Limited - CR&S Department
-- ============================================================

-- Enable UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. BASE TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS region (
  id SERIAL PRIMARY KEY,
  region_name VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS village (
  id SERIAL PRIMARY KEY,
  village_code INTEGER NOT NULL,
  village_name VARCHAR(255) NOT NULL,
  region_id INTEGER REFERENCES region(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(village_code)
);

CREATE TABLE IF NOT EXISTS households (
  id SERIAL PRIMARY KEY,
  dwelling_number INTEGER NOT NULL,
  household_number INTEGER NOT NULL,
  village_id INTEGER REFERENCES village(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(village_id, dwelling_number, household_number)
);

CREATE TABLE IF NOT EXISTS people (
  id SERIAL PRIMARY KEY,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  sex VARCHAR(1),
  relationship VARCHAR(255),
  age_group VARCHAR(50),
  dob DATE,
  household_id INTEGER REFERENCES households(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bank accounts - matches actual source data structure
-- Source columns: ID, ACCOUNT_NAME, ACCOUNT_NUMBER, BANK, HOUSEHOLD_ID
-- Note: ID in source matches HOUSEHOLD_ID (1:1 relationship)
CREATE TABLE IF NOT EXISTS bank_accounts (
  id SERIAL PRIMARY KEY,
  account_name VARCHAR(255) NOT NULL,
  account_number VARCHAR(255) NOT NULL,
  bank VARCHAR(255) DEFAULT 'BSP',
  branch_code VARCHAR(50),              -- Optional - not in source data, can be added via UI
  household_id INTEGER REFERENCES households(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'valid',   -- valid, invalid, missing, closed
  notes TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(household_id)                  -- One bank account per household
);

-- ============================================================
-- 2. PAYMENT TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS payment_years (
  id SERIAL PRIMARY KEY,
  year INTEGER NOT NULL UNIQUE,
  total_budget NUMERIC(18,2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'draft', -- draft, active, closed
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS region_distributions (
  id SERIAL PRIMARY KEY,
  payment_year_id INTEGER REFERENCES payment_years(id) ON DELETE CASCADE,
  region_id INTEGER REFERENCES region(id) ON DELETE CASCADE,
  total_distribution_amount NUMERIC(18,2) NOT NULL,
  total_region_population INTEGER DEFAULT 0,
  per_capita_rate NUMERIC(18,6) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'pending', -- pending, calculated, distributed
  calculated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(payment_year_id, region_id)
);

CREATE TABLE IF NOT EXISTS payment_distributions (
  id SERIAL PRIMARY KEY,
  payment_year_id INTEGER REFERENCES payment_years(id) ON DELETE CASCADE,
  region_id INTEGER REFERENCES region(id),
  village_id INTEGER REFERENCES village(id),
  household_id INTEGER REFERENCES households(id),
  person_id INTEGER REFERENCES people(id), -- household head
  household_population INTEGER DEFAULT 0,
  per_capita_rate NUMERIC(18,6) DEFAULT 0,
  total_amount NUMERIC(18,2) DEFAULT 0,
  account_name VARCHAR(255),
  account_number VARCHAR(255),
  bank VARCHAR(255),
  branch_code VARCHAR(50),
  account_status VARCHAR(50) DEFAULT 'valid',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(payment_year_id, household_id)
);

CREATE TABLE IF NOT EXISTS payment_batches (
  id SERIAL PRIMARY KEY,
  batch_number VARCHAR(50) NOT NULL UNIQUE,
  payment_year_id INTEGER REFERENCES payment_years(id),
  batch_type VARCHAR(50) DEFAULT 'regular', -- regular, outstanding, deceased
  description TEXT,
  total_payments INTEGER DEFAULT 0,
  total_amount NUMERIC(18,2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'draft', -- draft, submitted, processing, completed, failed
  submitted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  payment_year_id INTEGER REFERENCES payment_years(id),
  batch_id INTEGER REFERENCES payment_batches(id) ON DELETE SET NULL,
  distribution_id INTEGER REFERENCES payment_distributions(id),
  household_id INTEGER REFERENCES households(id),
  person_id INTEGER REFERENCES people(id),
  account_name VARCHAR(255),
  account_number VARCHAR(255),
  bank VARCHAR(255),
  branch_code VARCHAR(50),
  amount NUMERIC(18,2) NOT NULL,
  payment_status VARCHAR(50) DEFAULT 'pending', -- pending, paid, failed, returned, cancelled
  payment_date TIMESTAMPTZ,
  failure_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payment_returns (
  id SERIAL PRIMARY KEY,
  payment_id INTEGER REFERENCES payments(id) ON DELETE CASCADE,
  batch_id INTEGER REFERENCES payment_batches(id),
  return_reason TEXT,
  return_date TIMESTAMPTZ DEFAULT NOW(),
  amount NUMERIC(18,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'received', -- received, reissued, written_off
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES auth.users(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payment_issues (
  id SERIAL PRIMARY KEY,
  payment_year_id INTEGER REFERENCES payment_years(id),
  household_id INTEGER REFERENCES households(id),
  issue_type VARCHAR(100), -- wrong_account, deceased, missing_details, dispute, other
  description TEXT,
  reported_by VARCHAR(255),
  contact_phone VARCHAR(50),
  status VARCHAR(50) DEFAULT 'open', -- open, investigating, resolved, closed
  priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent
  assigned_to UUID REFERENCES auth.users(id),
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. AUTH & SETTINGS
-- ============================================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255),
  full_name VARCHAR(255),
  role VARCHAR(50) DEFAULT 'staff', -- admin, staff
  phone VARCHAR(50),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  last_sign_in_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS settings (
  id SERIAL PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100),
  entity_id INTEGER,
  old_data JSONB,
  new_data JSONB,
  ip_address VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_village_region ON village(region_id);
CREATE INDEX IF NOT EXISTS idx_households_village ON households(village_id);
CREATE INDEX IF NOT EXISTS idx_people_household ON people(household_id);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_household ON bank_accounts(household_id);
CREATE INDEX IF NOT EXISTS idx_payments_batch ON payments(batch_id);
CREATE INDEX IF NOT EXISTS idx_payments_year ON payments(payment_year_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_payment_returns_payment ON payment_returns(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_issues_household ON payment_issues(household_id);
CREATE INDEX IF NOT EXISTS idx_payment_issues_status ON payment_issues(status);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- ============================================================
-- 5. VIEWS
-- ============================================================

-- Client view: full household info with bank details
CREATE OR REPLACE VIEW v_clients AS
SELECT
  h.id AS household_id,
  h.dwelling_number,
  h.household_number,
  v.id AS village_id,
  v.village_name,
  v.village_code,
  r.id AS region_id,
  r.region_name,
  p.id AS head_person_id,
  p.first_name,
  p.last_name,
  p.sex,
  p.relationship,
  p.dob,
  COALESCE(pop.household_population, 0) AS household_population,
  b.account_name,
  b.account_number,
  b.bank,
  b.branch_code,
  COALESCE(b.status, 'valid') AS account_status,
  b.id AS bank_account_id
FROM households h
JOIN village v ON h.village_id = v.id
JOIN region r ON v.region_id = r.id
LEFT JOIN LATERAL (
  SELECT * FROM people
  WHERE people.household_id = h.id
    AND (people.relationship ILIKE '%head%' OR people.relationship = 'Head')
  LIMIT 1
) p ON TRUE
LEFT JOIN LATERAL (
  SELECT COUNT(*) AS household_population
  FROM people
  WHERE people.household_id = h.id
) pop ON TRUE
LEFT JOIN LATERAL (
  SELECT * FROM bank_accounts
  WHERE bank_accounts.household_id = h.id
  LIMIT 1
) b ON TRUE;

-- Payment summary by year
CREATE OR REPLACE VIEW v_payment_summary AS
SELECT
  py.year AS payment_year,
  py.status AS year_status,
  COUNT(DISTINCT pd.id) AS total_households,
  COALESCE(SUM(pd.total_amount), 0) AS total_amount,
  COALESCE(SUM(CASE WHEN p.payment_status = 'paid' THEN p.amount ELSE 0 END), 0) AS paid_amount,
  COALESCE(SUM(CASE WHEN p.payment_status = 'pending' THEN p.amount ELSE 0 END), 0) AS pending_amount,
  COALESCE(SUM(CASE WHEN p.payment_status = 'returned' THEN p.amount ELSE 0 END), 0) AS returned_amount
FROM payment_years py
LEFT JOIN payment_distributions pd ON pd.payment_year_id = py.id
LEFT JOIN payments p ON p.distribution_id = pd.id
GROUP BY py.id, py.year, py.status;

-- Dashboard stats - FIXED: uses total_budget (not total_amount)
CREATE OR REPLACE VIEW v_dashboard_stats AS
SELECT
  (SELECT COUNT(*) FROM households) AS total_households,
  (SELECT COUNT(*) FROM people) AS total_people,
  (SELECT COUNT(*) FROM village) AS total_villages,
  (SELECT COUNT(*) FROM region) AS total_regions,
  (SELECT COUNT(*) FROM payment_batches WHERE status = 'submitted') AS pending_batches,
  (SELECT COUNT(*) FROM payment_issues WHERE status = 'open') AS open_issues,
  (SELECT COUNT(*) FROM payment_returns WHERE status = 'received') AS pending_returns,
  (SELECT COALESCE(SUM(total_budget), 0) FROM payment_years WHERE status = 'active') AS active_budget;

-- ============================================================
-- 6. TRIGGERS & FUNCTIONS
-- ============================================================

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_count INTEGER;
  assigned_role VARCHAR(50);
BEGIN
  -- First user becomes admin, others become staff
  SELECT COUNT(*) INTO user_count FROM profiles;
  IF user_count = 0 THEN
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
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_bank_accounts_updated_at BEFORE UPDATE ON bank_accounts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_payment_batches_updated_at BEFORE UPDATE ON payment_batches
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_payments_updated_at BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_payment_issues_updated_at BEFORE UPDATE ON payment_issues
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_payment_years_updated_at BEFORE UPDATE ON payment_years
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Audit log function
CREATE OR REPLACE FUNCTION public.log_audit()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_data, new_data)
  VALUES (
    auth.uid(),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    to_jsonb(OLD),
    to_jsonb(NEW)
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER audit_profiles AFTER INSERT OR UPDATE OR DELETE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.log_audit();
CREATE TRIGGER audit_bank_accounts AFTER INSERT OR UPDATE OR DELETE ON bank_accounts
  FOR EACH ROW EXECUTE FUNCTION public.log_audit();
CREATE TRIGGER audit_payment_batches AFTER INSERT OR UPDATE OR DELETE ON payment_batches
  FOR EACH ROW EXECUTE FUNCTION public.log_audit();
CREATE TRIGGER audit_payments AFTER INSERT OR UPDATE OR DELETE ON payments
  FOR EACH ROW EXECUTE FUNCTION public.log_audit();

-- ============================================================
-- 7. ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE region ENABLE ROW LEVEL SECURITY;
ALTER TABLE village ENABLE ROW LEVEL SECURITY;
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE people ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE region_distributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_distributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read for base data
CREATE POLICY "Public read regions" ON region FOR SELECT USING (true);
CREATE POLICY "Public read villages" ON village FOR SELECT USING (true);
CREATE POLICY "Public read households" ON households FOR SELECT USING (true);
CREATE POLICY "Public read people" ON people FOR SELECT USING (true);
CREATE POLICY "Public read bank_accounts" ON bank_accounts FOR SELECT USING (true);

-- Authenticated read for payment data
CREATE POLICY "Auth read payment_years" ON payment_years FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth read region_distributions" ON region_distributions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth read payment_distributions" ON payment_distributions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth read payment_batches" ON payment_batches FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth read payments" ON payments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth read payment_returns" ON payment_returns FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth read payment_issues" ON payment_issues FOR SELECT TO authenticated USING (true);

-- Write policies (staff and admin)
CREATE POLICY "Staff write bank_accounts" ON bank_accounts FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff write payment_issues" ON payment_issues FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff write payment_returns" ON payment_returns FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff write payments" ON payments FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff write payment_batches" ON payment_batches FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff write payment_distributions" ON payment_distributions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff write region_distributions" ON region_distributions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Staff write payment_years" ON payment_years FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Profile policies
CREATE POLICY "Users view own profile" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Settings
CREATE POLICY "Auth read settings" ON settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin write settings" ON settings FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Audit logs - read only for admin
CREATE POLICY "Admin read audit_logs" ON audit_logs FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================================
-- 8. GRANTS
-- ============================================================

GRANT SELECT ON region TO authenticated, anon;
GRANT SELECT ON village TO authenticated, anon;
GRANT SELECT ON households TO authenticated, anon;
GRANT SELECT ON people TO authenticated, anon;
GRANT ALL ON bank_accounts TO authenticated;
GRANT ALL ON payment_years TO authenticated;
GRANT ALL ON region_distributions TO authenticated;
GRANT ALL ON payment_distributions TO authenticated;
GRANT ALL ON payment_batches TO authenticated;
GRANT ALL ON payments TO authenticated;
GRANT ALL ON payment_returns TO authenticated;
GRANT ALL ON payment_issues TO authenticated;
GRANT SELECT ON profiles TO authenticated;
GRANT UPDATE (full_name, phone, avatar_url) ON profiles TO authenticated;
GRANT SELECT ON settings TO authenticated;
GRANT SELECT ON audit_logs TO authenticated;
GRANT SELECT ON v_clients TO authenticated;
GRANT SELECT ON v_payment_summary TO authenticated;
GRANT SELECT ON v_dashboard_stats TO authenticated;

-- ============================================================
-- 9. DEFAULT SETTINGS
-- ============================================================

INSERT INTO settings (key, value, description) VALUES
  ('app_name', 'Payment App', 'Application name'),
  ('org_name', 'Ok Tedi Mining Limited', 'Organization name'),
  ('department', 'CR&S Department', 'Department name'),
  ('default_bank', 'BSP', 'Default bank code'),
  ('finance_email', 'finance@otml.com.pg', 'Finance department email'),
  ('support_email', 'crs@otml.com.pg', 'Support email'),
  ('currency', 'PGK', 'Currency code'),
  ('currency_symbol', 'K', 'Currency symbol')
ON CONFLICT (key) DO NOTHING;

-- ============================================================
-- 10. VERIFICATION
-- ============================================================
-- After running this schema, verify with:
-- SELECT * FROM v_dashboard_stats;
-- SELECT * FROM v_clients LIMIT 5;
-- SELECT * FROM v_payment_summary;