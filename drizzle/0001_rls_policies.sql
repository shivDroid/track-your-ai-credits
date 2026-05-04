-- Row Level Security policies for per-user tenancy.
-- Every user-data table denies access by default and allows only rows where
-- user_id = auth.uid(). The catalog tables (platforms, plans, plan_offerings)
-- are world-readable but write-locked to the service role.

-- Required Postgres extension for encrypting account emails.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ─── User-scoped tables ─────────────────────────────────────────────────────

ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_own" ON "profiles"
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON "profiles"
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON "profiles"
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

ALTER TABLE "accounts" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "accounts_all_own" ON "accounts"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE "subscriptions" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "subscriptions_all_own" ON "subscriptions"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE "credit_logs" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "credit_logs_all_own" ON "credit_logs"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE "todos" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "todos_all_own" ON "todos"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE "reminders" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reminders_all_own" ON "reminders"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- audit_log is read-only to the owning user; writes only via service role.
ALTER TABLE "audit_log" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_log_select_own" ON "audit_log"
  FOR SELECT USING (auth.uid() = user_id);

-- ─── Catalog tables (curated, read-only to authenticated users) ─────────────

ALTER TABLE "platforms" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "platforms_select_all" ON "platforms"
  FOR SELECT TO authenticated USING (true);

ALTER TABLE "plans" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "plans_select_all" ON "plans"
  FOR SELECT TO authenticated USING (true);

ALTER TABLE "plan_offerings" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "plan_offerings_select_all" ON "plan_offerings"
  FOR SELECT TO authenticated USING (true);

-- ─── Auto-create a profile row when a new auth user is created ──────────────

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'display_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
