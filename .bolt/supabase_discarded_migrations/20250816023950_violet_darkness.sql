/*
  # Create client_addresses table

  1. New Tables
    - `client_addresses`
      - `id` (uuid, primary key)
      - `client_id` (uuid, foreign key to clients.id)
      - `type` (text)
      - `address` (text)
      - `is_primary` (boolean)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `client_addresses` table
    - Add policy for authenticated users to manage addresses

  3. Relationships
    - Foreign key constraint from client_addresses.client_id to clients.id
    - Index on client_id for performance
</sql>

-- Create client_addresses table
CREATE TABLE IF NOT EXISTS client_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL,
  type text NOT NULL DEFAULT 'Home',
  address text NOT NULL,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Add foreign key constraint
ALTER TABLE client_addresses 
ADD CONSTRAINT fk_client_addresses_client_id 
FOREIGN KEY (client_id) 
REFERENCES clients(id) 
ON DELETE CASCADE;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_client_addresses_client_id ON client_addresses(client_id);

-- Enable RLS
ALTER TABLE client_addresses ENABLE ROW LEVEL SECURITY;

-- Add RLS policies
CREATE POLICY "Users can view client addresses"
  ON client_addresses
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert client addresses"
  ON client_addresses
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update client addresses"
  ON client_addresses
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Users can delete client addresses"
  ON client_addresses
  FOR DELETE
  TO authenticated
  USING (true);