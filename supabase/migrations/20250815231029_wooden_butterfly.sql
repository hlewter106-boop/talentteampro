/*
  # Fix table name case mismatch

  1. Changes
    - Rename 'Clients' table to 'clients' (lowercase)
    - Rename 'Client_addresses' table to 'client_addresses' (lowercase) if needed
    - Update any foreign key references to use correct casing

  2. Security
    - Maintain existing RLS policies
    - Preserve all data and relationships
*/

-- Rename tables to use lowercase naming convention
DO $$
BEGIN
  -- Check if 'Clients' table exists and rename to 'clients'
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'Clients'
  ) THEN
    ALTER TABLE "public"."Clients" RENAME TO clients;
  END IF;

  -- Check if 'Client_addresses' table exists and rename to 'client_addresses'
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'Client_addresses'
  ) THEN
    ALTER TABLE "public"."Client_addresses" RENAME TO client_addresses;
  END IF;

  -- Check if 'ClientAddresses' table exists and rename to 'client_addresses'
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'ClientAddresses'
  ) THEN
    ALTER TABLE "public"."ClientAddresses" RENAME TO client_addresses;
  END IF;
END $$;

-- Ensure foreign key constraint uses correct table names
DO $$
BEGIN
  -- Drop existing foreign key constraint if it exists with wrong casing
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name LIKE '%client_addresses_client_id_fkey%'
    AND table_name = 'client_addresses'
  ) THEN
    -- Constraint already exists with correct naming, do nothing
    NULL;
  ELSE
    -- Add the foreign key constraint if it doesn't exist
    IF EXISTS (
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'client_addresses'
    ) AND EXISTS (
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'clients'
    ) THEN
      ALTER TABLE client_addresses 
      ADD CONSTRAINT client_addresses_client_id_fkey 
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE;
    END IF;
  END IF;
END $$;