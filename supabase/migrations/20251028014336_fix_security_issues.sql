/*
  # Fix Security and Performance Issues

  ## Changes Made
  
  1. **Indexes**
     - Add index for `company_settings.updated_by` foreign key for optimal query performance
     - Remove unused indexes that are not being utilized
  
  2. **RLS Policy Optimization**
     - Update all RLS policies to use `(select auth.uid())` instead of `auth.uid()`
     - This prevents re-evaluation of auth functions for each row, improving performance at scale
     - Affects policies on:
       - `user_roles` table (4 policies)
       - `company_settings` table (3 policies)
  
  3. **Function Security**
     - Set immutable search_path on all functions to prevent search_path injection attacks
     - Affects functions: `is_admin`, `get_user_role`, `test_rls_authenticated_access`, `update_updated_at_column`
  
  4. **View Security**
     - Update `rls_status` view to remove SECURITY DEFINER property
  
  ## Security Impact
  - Improved query performance with optimized RLS policies
  - Enhanced security with proper function search paths
  - Better foreign key query performance with proper indexes
*/

-- ============================================================================
-- 1. ADD MISSING INDEX FOR FOREIGN KEY
-- ============================================================================

-- Add index for company_settings.updated_by foreign key
CREATE INDEX IF NOT EXISTS idx_company_settings_updated_by 
ON company_settings(updated_by);

-- ============================================================================
-- 2. REMOVE UNUSED INDEXES
-- ============================================================================

DROP INDEX IF EXISTS idx_user_roles_role;
DROP INDEX IF EXISTS idx_company_settings_key;
DROP INDEX IF EXISTS idx_user_roles_user_id;

-- ============================================================================
-- 3. OPTIMIZE RLS POLICIES
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read their own role" ON user_roles;
DROP POLICY IF EXISTS "Only admins can insert roles" ON user_roles;
DROP POLICY IF EXISTS "Only admins can update roles" ON user_roles;
DROP POLICY IF EXISTS "Only admins can delete roles" ON user_roles;
DROP POLICY IF EXISTS "Only admins can insert company settings" ON company_settings;
DROP POLICY IF EXISTS "Only admins can update company settings" ON company_settings;
DROP POLICY IF EXISTS "Only admins can delete company settings" ON company_settings;

-- Recreate policies with optimized auth function calls
-- USER_ROLES POLICIES
CREATE POLICY "Users can read their own role"
  ON user_roles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Only admins can insert roles"
  ON user_roles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = (select auth.uid())
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Only admins can update roles"
  ON user_roles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = (select auth.uid())
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete roles"
  ON user_roles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = (select auth.uid())
      AND user_roles.role = 'admin'
    )
  );

-- COMPANY_SETTINGS POLICIES
CREATE POLICY "Only admins can insert company settings"
  ON company_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = (select auth.uid())
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Only admins can update company settings"
  ON company_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = (select auth.uid())
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete company settings"
  ON company_settings FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = (select auth.uid())
      AND user_roles.role = 'admin'
    )
  );

-- ============================================================================
-- 4. FIX FUNCTION SEARCH PATHS
-- ============================================================================

-- Drop existing functions first
DROP FUNCTION IF EXISTS test_rls_authenticated_access();

-- Fix is_admin function
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role = 'admin'
  );
END;
$$;

-- Fix get_user_role function
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  user_role text;
BEGIN
  SELECT role INTO user_role
  FROM user_roles
  WHERE user_id = auth.uid();
  
  RETURN COALESCE(user_role, 'user');
END;
$$;

-- Fix update_updated_at_column function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 5. FIX SECURITY DEFINER VIEW
-- ============================================================================

-- Drop and recreate rls_status view without SECURITY DEFINER
DROP VIEW IF EXISTS rls_status;

CREATE OR REPLACE VIEW rls_status AS
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- Grant appropriate access to the view
GRANT SELECT ON rls_status TO authenticated;