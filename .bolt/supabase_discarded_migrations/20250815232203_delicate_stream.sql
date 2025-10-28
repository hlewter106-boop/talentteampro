/*
  # Add foreign key relationship between clients and client_addresses

  1. Foreign Key Constraints
    - Add foreign key constraint from `client_addresses.client_id` to `clients.id`
    - Enable CASCADE delete to maintain data integrity

  2. Index Creation
    - Add index on `client_id` column for better query performance

  3. Data Integrity
    - Ensure referential integrity between tables
    - Allow Supabase to properly join tables in queries
*/

-- Add foreign key constraint to establish relationship
ALTER TABLE IF EXISTS public.client_addresses
ADD CONSTRAINT IF NOT EXISTS fk_client_addresses_client_id
FOREIGN KEY (client_id)
REFERENCES public.clients(id)
ON DELETE CASCADE;

-- Add index on client_id for better performance
CREATE INDEX IF NOT EXISTS idx_client_addresses_client_id 
ON public.client_addresses(client_id);

-- Ensure RLS is enabled on client_addresses table
ALTER TABLE public.client_addresses ENABLE ROW LEVEL SECURITY;

-- Add RLS policy for client_addresses if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'client_addresses' 
    AND policyname = 'Users can manage their client addresses'
  ) THEN
    CREATE POLICY "Users can manage their client addresses"
      ON public.client_addresses
      FOR ALL
      TO authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;