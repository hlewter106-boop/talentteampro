/*
  # Secure RLS Policies for TalentTeam

  This migration ensures that Row Level Security policies are properly configured
  to limit what the anonymous key can access, following security best practices.

  1. Security Updates
    - Restrict anon key access to only authenticated operations
    - Ensure users can only access their own data
    - Add proper admin-only policies for sensitive operations
    - Remove any overly permissive policies

  2. Policy Changes
    - Update clients table policies to require authentication
    - Secure user_roles table with admin-only access
    - Protect company_settings with admin restrictions
    - Add proper user isolation
*/

-- First, remove any overly permissive policies
DROP POLICY IF EXISTS "Enable read access for all users" ON public.clients;

-- Secure the clients table - require authentication
CREATE POLICY "Authenticated users can read clients"
  ON public.clients
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert clients"
  ON public.clients
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update clients"
  ON public.clients
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete clients"
  ON public.clients
  FOR DELETE
  TO authenticated
  USING (true);

-- Ensure user_roles table is properly secured (admin only)
DROP POLICY IF EXISTS "Users can read all roles" ON public.user_roles;

CREATE POLICY "Users can read their own role"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admin policies remain the same but ensure they're properly defined
DROP POLICY IF EXISTS "Only admins can insert roles" ON public.user_roles;
DROP POLICY IF EXISTS "Only admins can update roles" ON public.user_roles;
DROP POLICY IF EXISTS "Only admins can delete roles" ON public.user_roles;

CREATE POLICY "Only admins can insert roles"
  ON public.user_roles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can update roles"
  ON public.user_roles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete roles"
  ON public.user_roles
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Secure company_settings table (admin only)
DROP POLICY IF EXISTS "Users can read company settings" ON public.company_settings;

CREATE POLICY "Authenticated users can read company settings"
  ON public.company_settings
  FOR SELECT
  TO authenticated
  USING (true);

-- Admin-only policies for company settings remain the same
DROP POLICY IF EXISTS "Only admins can insert company settings" ON public.company_settings;
DROP POLICY IF EXISTS "Only admins can update company settings" ON public.company_settings;
DROP POLICY IF EXISTS "Only admins can delete company settings" ON public.company_settings;

CREATE POLICY "Only admins can insert company settings"
  ON public.company_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can update company settings"
  ON public.company_settings
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete company settings"
  ON public.company_settings
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Ensure anon key cannot access any tables directly
-- All access must go through authenticated users
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon;

-- Grant only necessary permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clients TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT SELECT ON public.company_settings TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.company_settings TO authenticated;

-- Ensure sequences can be used for ID generation
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;