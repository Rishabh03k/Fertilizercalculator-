/*
# Smart Fertilizer Recommendation System — Core Schema

## Overview
Creates the data model for the Coromandel MVP: user profiles (with roles),
crops (with editable NPK recommendations), fertilizers (with NPK content,
bag weight, price), and saved calculations. Seeds the catalog with 8 crops
and 10 standard fertilizers plus sample data.

## 1. New Tables

### profiles
- `id` (uuid, PK, references auth.users) — one row per auth user
- `full_name` (text)
- `role` (text: farmer | retailer | officer | admin) default 'farmer'
- `phone` (text, nullable)
- `location` (text, nullable)
- `created_at` (timestamptz)

### crops
- `id` (uuid, PK)
- `name` (text, unique)
- `scientific_name` (text, nullable)
- `n_per_acre`, `p_per_acre`, `k_per_acre` (numeric) — recommended NPK kg/acre
- `category` (text)
- `icon` (text, nullable)
- `is_active` (boolean, default true)
- `created_at` (timestamptz)

### fertilizers
- `id` (uuid, PK)
- `name` (text, unique)
- `n_percent`, `p_percent`, `k_percent` (numeric) — NPK content %
- `bag_weight_kg` (numeric)
- `price_per_bag` (numeric) — INR
- `is_custom` (boolean, default false)
- `is_active` (boolean, default true)
- `created_at` (timestamptz)

### calculations
- `id` (uuid, PK)
- `user_id` (uuid, references auth.users, default auth.uid())
- `crop_name`, `area_value`, `area_unit`, `mode`
- `input_n`, `input_p`, `input_k` (numeric)
- `result` (jsonb) — full plan breakdown
- `label` (text, nullable)
- `created_at` (timestamptz)

## 2. Security (RLS)
- profiles: owner-scoped CRUD (authenticated) + admin read-all.
- crops: read for anon+authenticated; write for admin only.
- fertilizers: same as crops.
- calculations: owner-scoped CRUD (authenticated), user_id defaults to auth.uid().

## 3. Seed Data
- 8 crops: Paddy, Wheat, Maize, Cotton, Sugarcane, Groundnut, Tomato, Chilli.
- 10 fertilizers: Urea, DAP, MOP, SSP, 20-20-0, 28-28-0, 24-24-0, 14-35-14,
  15-15-15, 19-19-19 with realistic NPK %, 50kg bags, and INR prices.
*/

-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'farmer' CHECK (role IN ('farmer','retailer','officer','admin')),
  phone text,
  location text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "admin_select_all_profiles" ON profiles;
CREATE POLICY "admin_select_all_profiles" ON profiles FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );

-- CROPS
CREATE TABLE IF NOT EXISTS crops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  scientific_name text,
  n_per_acre numeric NOT NULL DEFAULT 0,
  p_per_acre numeric NOT NULL DEFAULT 0,
  k_per_acre numeric NOT NULL DEFAULT 0,
  category text NOT NULL DEFAULT 'cereal',
  icon text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE crops ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_crops" ON crops;
CREATE POLICY "read_crops" ON crops FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_crops" ON crops;
CREATE POLICY "admin_insert_crops" ON crops FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );
DROP POLICY IF EXISTS "admin_update_crops" ON crops;
CREATE POLICY "admin_update_crops" ON crops FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );
DROP POLICY IF EXISTS "admin_delete_crops" ON crops;
CREATE POLICY "admin_delete_crops" ON crops FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );

-- FERTILIZERS
CREATE TABLE IF NOT EXISTS fertilizers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  n_percent numeric NOT NULL DEFAULT 0,
  p_percent numeric NOT NULL DEFAULT 0,
  k_percent numeric NOT NULL DEFAULT 0,
  bag_weight_kg numeric NOT NULL DEFAULT 50,
  price_per_bag numeric NOT NULL DEFAULT 0,
  is_custom boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE fertilizers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_fertilizers" ON fertilizers;
CREATE POLICY "read_fertilizers" ON fertilizers FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_fertilizers" ON fertilizers;
CREATE POLICY "admin_insert_fertilizers" ON fertilizers FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );
DROP POLICY IF EXISTS "admin_update_fertilizers" ON fertilizers;
CREATE POLICY "admin_update_fertilizers" ON fertilizers FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );
DROP POLICY IF EXISTS "admin_delete_fertilizers" ON fertilizers;
CREATE POLICY "admin_delete_fertilizers" ON fertilizers FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );

-- CALCULATIONS
CREATE TABLE IF NOT EXISTS calculations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  crop_name text NOT NULL,
  area_value numeric NOT NULL,
  area_unit text NOT NULL DEFAULT 'acre' CHECK (area_unit IN ('acre','hectare')),
  mode text NOT NULL DEFAULT 'manual' CHECK (mode IN ('manual','automatic')),
  input_n numeric NOT NULL DEFAULT 0,
  input_p numeric NOT NULL DEFAULT 0,
  input_k numeric NOT NULL DEFAULT 0,
  result jsonb NOT NULL DEFAULT '{}'::jsonb,
  label text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE calculations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_calculations" ON calculations;
CREATE POLICY "select_own_calculations" ON calculations FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_calculations" ON calculations;
CREATE POLICY "insert_own_calculations" ON calculations FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_calculations" ON calculations;
CREATE POLICY "update_own_calculations" ON calculations FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_calculations" ON calculations;
CREATE POLICY "delete_own_calculations" ON calculations FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_calculations_user_created
  ON calculations (user_id, created_at DESC);

-- SEED: CROPS
INSERT INTO crops (name, scientific_name, n_per_acre, p_per_acre, k_per_acre, category, icon) VALUES
('Paddy', 'Oryza sativa', 80, 40, 40, 'cereal', '🌾'),
('Wheat', 'Triticum aestivum', 120, 60, 40, 'cereal', '🌾'),
('Maize', 'Zea mays', 80, 40, 40, 'cereal', '🌽'),
('Cotton', 'Gossypium hirsutum', 90, 45, 45, 'cash', '🌱'),
('Sugarcane', 'Saccharum officinarum', 150, 60, 60, 'cash', '🎋'),
('Groundnut', 'Arachis hypogaea', 30, 50, 30, 'oilseed', '🥜'),
('Tomato', 'Solanum lycopersicum', 100, 60, 60, 'vegetable', '🍅'),
('Chilli', 'Capsicum annuum', 80, 50, 50, 'vegetable', '🌶️')
ON CONFLICT (name) DO NOTHING;

-- SEED: FERTILIZERS
INSERT INTO fertilizers (name, n_percent, p_percent, k_percent, bag_weight_kg, price_per_bag, is_custom) VALUES
('Urea', 46, 0, 0, 50, 270, false),
('DAP', 18, 46, 0, 50, 1350, false),
('MOP', 0, 0, 60, 50, 1400, false),
('SSP', 0, 16, 0, 50, 450, false),
('20-20-0', 20, 20, 0, 50, 1100, false),
('28-28-0', 28, 28, 0, 50, 1300, false),
('24-24-0', 24, 24, 0, 50, 1250, false),
('14-35-14', 14, 35, 14, 50, 1500, false),
('15-15-15', 15, 15, 15, 50, 1450, false),
('19-19-19', 19, 19, 19, 50, 1550, false)
ON CONFLICT (name) DO NOTHING;
