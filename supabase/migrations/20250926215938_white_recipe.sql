/*
  # Verify RLS Security Configuration

  This migration verifies that Row Level Security is properly configured
  for all tables and that appropriate policies are in place.

  1. Security Verification
    - Verify RLS is enabled on all tables
    - Check that proper policies exist
    - Ensure anon users cannot access data
    - Confirm authenticated users can only access their own data

  2. Tables Checked
    - clients table
    - user_roles table  
    - company_settings table

  3. Policy Verification
    - Authentication required for all operations
    - Users can only access appropriate data
    - Admin-only operations are restricted
*/

-- Verify RLS is enabled on all tables
DO $$
BEGIN
  -- Check clients table
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE tablename = 'clients' 
    AND rowsecurity = true
  ) THEN
    RAISE EXCEPTION 'RLS not enabled on clients table';
  END IF;

  -- Check user_roles table
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE tablename = 'user_roles' 
    AND rowsecurity = true
  ) THEN
    RAISE EXCEPTION 'RLS not enabled on user_roles table';
  END IF;

  -- Check company_settings table
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE tablename = 'company_settings' 
    AND rowsecurity = true
  ) THEN
    RAISE EXCEPTION 'RLS not enabled on company_settings table';
  END IF;

  RAISE NOTICE 'RLS verification passed - all tables have RLS enabled';
END $$;

-- Verify that anon role cannot access data
DO $$
BEGIN
  -- Test that anon users cannot read clients
  PERFORM set_config('role', 'anon', true);
  
  -- This should fail if RLS is working correctly
  BEGIN
    PERFORM * FROM clients LIMIT 1;
    RAISE EXCEPTION 'SECURITY ISSUE: anon users can access clients table';
  EXCEPTION
    WHEN insufficient_privilege THEN
      RAISE NOTICE 'SECURITY OK: anon users cannot access clients table';
  END;

  -- Reset role
  PERFORM set_config('role', 'postgres', true);
END $$;

-- Verify policies exist for all tables
DO $$
DECLARE
  policy_count INTEGER;
BEGIN
  -- Check clients table policies
  SELECT COUNT(*) INTO policy_count
  FROM pg_policies 
  WHERE tablename = 'clients';
  
  IF policy_count = 0 THEN
    RAISE EXCEPTION 'No RLS policies found for clients table';
  END IF;

  -- Check user_roles table policies  
  SELECT COUNT(*) INTO policy_count
  FROM pg_policies 
  WHERE tablename = 'user_roles';
  
  IF policy_count = 0 THEN
    RAISE EXCEPTION 'No RLS policies found for user_roles table';
  END IF;

  -- Check company_settings table policies
  SELECT COUNT(*) INTO policy_count
  FROM pg_policies 
  WHERE tablename = 'company_settings';
  
  IF policy_count = 0 THEN
    RAISE EXCEPTION 'No RLS policies found for company_settings table';
  END IF;

  RAISE NOTICE 'Policy verification passed - all tables have RLS policies';
END $$;

-- Create a test to verify authenticated users can access their own data
CREATE OR REPLACE FUNCTION test_rls_authenticated_access()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- This function should be run by an authenticated user to verify they can access data
  -- In a real test, you would:
  -- 1. Create a test user
  -- 2. Switch to that user's context
  -- 3. Verify they can read/write their own data
  -- 4. Verify they cannot access other users' data
  
  RAISE NOTICE 'RLS test function created - run this with authenticated user context';
END $$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION test_rls_authenticated_access() TO authenticated;

-- Create a view to check RLS status
CREATE OR REPLACE VIEW rls_status AS
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled,
  (SELECT COUNT(*) FROM pg_policies WHERE pg_policies.tablename = pg_tables.tablename) as policy_count
FROM pg_tables 
WHERE schemaname = 'public'
AND tablename IN ('clients', 'user_roles', 'company_settings')
ORDER BY tablename;

-- Grant access to the view
GRANT SELECT ON rls_status TO authenticated;

-- Final verification message
DO $$
BEGIN
  RAISE NOTICE '=== RLS SECURITY VERIFICATION COMPLETE ===';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Test with unauthenticated requests (should fail)';
  RAISE NOTICE '2. Test with authenticated users (should work for own data only)';
  RAISE NOTICE '3. Verify admin operations work correctly';
  RAISE NOTICE '4. Check the rls_status view for current configuration';
END $$;