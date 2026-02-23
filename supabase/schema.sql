-- Tawf Donate Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Mosques table
CREATE TABLE mosques (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  xpub TEXT NOT NULL,
  location TEXT,
  contact TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Addresses table
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mosque_id UUID NOT NULL REFERENCES mosques(id) ON DELETE CASCADE,
  address TEXT NOT NULL UNIQUE,
  derivation_index INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Donations table
CREATE TABLE donations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  address_id UUID NOT NULL REFERENCES addresses(id) ON DELETE CASCADE,
  txid TEXT NOT NULL UNIQUE,
  amount_bch DECIMAL(16, 8) NOT NULL,
  amount_idr DECIMAL(16, 2) NOT NULL,
  exchange_rate DECIMAL(16, 2) NOT NULL,
  donor_anonymous BOOLEAN DEFAULT TRUE,
  confirmed BOOLEAN DEFAULT FALSE,
  timestamp TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security Policies

-- Enable RLS
ALTER TABLE mosques ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;

-- Mosques policies
CREATE POLICY "Users can view their own mosques"
  ON mosques FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own mosques"
  ON mosques FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own mosques"
  ON mosques FOR UPDATE
  USING (auth.uid() = user_id);

-- Addresses policies
CREATE POLICY "Users can view addresses of their mosques"
  ON addresses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM mosques
      WHERE mosques.id = addresses.mosque_id
      AND mosques.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can insert addresses"
  ON addresses FOR INSERT
  WITH CHECK (true);

-- Public can view addresses for transparency
CREATE POLICY "Public can view addresses"
  ON addresses FOR SELECT
  USING (true);

-- Donations policies
CREATE POLICY "Users can view donations for their mosques"
  ON donations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM addresses
      JOIN mosques ON mosques.id = addresses.mosque_id
      WHERE addresses.id = donations.address_id
      AND mosques.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can insert donations"
  ON donations FOR INSERT
  WITH CHECK (true);

-- Public can view donations for transparency
CREATE POLICY "Public can view donations"
  ON donations FOR SELECT
  USING (true);

-- Indexes for performance
CREATE INDEX idx_addresses_mosque_id ON addresses(mosque_id);
CREATE INDEX idx_donations_address_id ON donations(address_id);
CREATE INDEX idx_donations_timestamp ON donations(timestamp DESC);
CREATE INDEX idx_mosques_user_id ON mosques(user_id);
