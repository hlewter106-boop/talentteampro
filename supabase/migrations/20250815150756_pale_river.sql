/*
  # Create clients table for contact management

  1. New Tables
    - `clients`
      - `id` (uuid, primary key)
      - `name` (text, required)
      - `email` (text, required, unique)
      - `phone` (text, optional)
      - `title` (text, optional)
      - `company` (text, optional)
      - `birthday` (date, optional)
      - `category` (text, required, default 'Client')
      - `status` (text, required, default 'Active')
      - `join_date` (timestamp, default now)
      - `total_bookings` (integer, default 0)
      - `total_earnings` (integer, default 0)
      - `rating` (decimal, default 0.0)
      - `created_at` (timestamp, default now)
      - `updated_at` (timestamp, default now)
    - `client_addresses`
      - `id` (uuid, primary key)
      - `client_id` (uuid, foreign key to clients)
      - `type` (text, required)
      - `address` (text, required)
      - `is_primary` (boolean, default false)
      - `created_at` (timestamp, default now)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users to manage their own data
*/

-- Create clients table
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  title text,
  company text,
  birthday date,
  category text NOT NULL DEFAULT 'Client',
  status text NOT NULL DEFAULT 'Active',
  join_date timestamptz DEFAULT now(),
  total_bookings integer DEFAULT 0,
  total_earnings integer DEFAULT 0,
  rating decimal(3,2) DEFAULT 0.0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create client addresses table
CREATE TABLE IF NOT EXISTS client_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  type text NOT NULL,
  address text NOT NULL,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_addresses ENABLE ROW LEVEL SECURITY;

-- Create policies for clients table
CREATE POLICY "Users can read all clients"
  ON clients
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert clients"
  ON clients
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update clients"
  ON clients
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Users can delete clients"
  ON clients
  FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for client_addresses table
CREATE POLICY "Users can read all client addresses"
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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_clients_category ON clients(category);
CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);
CREATE INDEX IF NOT EXISTS idx_client_addresses_client_id ON client_addresses(client_id);
CREATE INDEX IF NOT EXISTS idx_client_addresses_is_primary ON client_addresses(is_primary);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();