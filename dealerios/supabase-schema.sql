-- =============================================================================
-- CARISO25M - CAR DEALERSHIP DATABASE SCHEMA
-- =============================================================================
-- Run this SQL in Supabase Dashboard > SQL Editor > New Query
-- Project: stryda4-test11
-- =============================================================================

-- ============================================
-- 1. VEHICLES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Basic Info
  year INTEGER NOT NULL,
  make VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  variant VARCHAR(200),
  price INTEGER NOT NULL,
  original_price INTEGER,
  mileage INTEGER NOT NULL DEFAULT 0,
  
  -- Specifications
  fuel VARCHAR(50) NOT NULL DEFAULT 'Petrol',
  transmission VARCHAR(50) NOT NULL DEFAULT 'Manual',
  body_type VARCHAR(50) NOT NULL DEFAULT 'Hatchback',
  color VARCHAR(100),
  doors INTEGER DEFAULT 4,
  seats INTEGER DEFAULT 5,
  engine_size VARCHAR(20),
  co2 INTEGER,
  
  -- Registration & Documentation (Irish market)
  county VARCHAR(100),
  registration VARCHAR(50),
  nct_expiry VARCHAR(20),
  taxed VARCHAR(20),
  owners INTEGER DEFAULT 1,
  warranty TEXT,
  
  -- Content
  description TEXT,
  features TEXT[] DEFAULT '{}',
  images TEXT[] DEFAULT '{}',
  
  -- Status & Flags
  condition VARCHAR(20) DEFAULT 'used' CHECK (condition IN ('used', 'new')),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'sold', 'reserved', 'pending')),
  is_featured BOOLEAN DEFAULT FALSE,
  is_on_sale BOOLEAN DEFAULT FALSE,
  
  -- EV-specific fields
  ev_range_km INTEGER,
  battery_kwh DECIMAL,
  charge_time_ac_hours DECIMAL,
  fast_charge_10_to_80_min INTEGER,
  drivetrain VARCHAR(50)
);

-- ============================================
-- 2. LEADS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Type of inquiry
  type VARCHAR(50) NOT NULL CHECK (type IN ('finance', 'contact', 'walkaround', 'sell_car')),
  
  -- Contact Info
  name VARCHAR(200) NOT NULL,
  email VARCHAR(200) NOT NULL,
  phone VARCHAR(50),
  contact_method VARCHAR(20) DEFAULT 'email',
  
  -- Content
  message TEXT,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  metadata JSONB DEFAULT '{}',
  
  -- Status
  status VARCHAR(20) DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
  notes TEXT
);

-- ============================================
-- 3. DEALER SETTINGS TABLE (Optional)
-- ============================================
CREATE TABLE IF NOT EXISTS dealer_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Business Info
  name VARCHAR(200) NOT NULL,
  trading_name VARCHAR(200),
  tagline TEXT,
  description TEXT,
  
  -- Contact
  phone VARCHAR(50),
  email VARCHAR(200),
  whatsapp VARCHAR(50),
  
  -- Address
  address_street VARCHAR(200),
  address_area VARCHAR(100),
  address_city VARCHAR(100),
  address_county VARCHAR(100),
  address_postcode VARCHAR(20),
  address_country VARCHAR(100) DEFAULT 'Ireland',
  
  -- Hours
  hours_weekday VARCHAR(100),
  hours_saturday VARCHAR(100),
  hours_sunday VARCHAR(100),
  
  -- Social
  social_facebook VARCHAR(255),
  social_instagram VARCHAR(255),
  social_twitter VARCHAR(255),
  
  -- Branding
  logo_url TEXT,
  primary_color VARCHAR(50)
);

-- ============================================
-- 4. INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_condition ON vehicles(condition);
CREATE INDEX IF NOT EXISTS idx_vehicles_make ON vehicles(make);
CREATE INDEX IF NOT EXISTS idx_vehicles_fuel ON vehicles(fuel);
CREATE INDEX IF NOT EXISTS idx_vehicles_price ON vehicles(price);
CREATE INDEX IF NOT EXISTS idx_vehicles_year ON vehicles(year);
CREATE INDEX IF NOT EXISTS idx_vehicles_featured ON vehicles(is_featured) WHERE is_featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_vehicles_sale ON vehicles(is_on_sale) WHERE is_on_sale = TRUE;
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_type ON leads(type);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);

-- ============================================
-- 5. AUTO-UPDATE TIMESTAMP TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS vehicles_updated_at ON vehicles;
CREATE TRIGGER vehicles_updated_at
  BEFORE UPDATE ON vehicles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS dealer_settings_updated_at ON dealer_settings;
CREATE TRIGGER dealer_settings_updated_at
  BEFORE UPDATE ON dealer_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- 6. ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE dealer_settings ENABLE ROW LEVEL SECURITY;

-- VEHICLES POLICIES
-- Public can view active vehicles
DROP POLICY IF EXISTS "Public can view active vehicles" ON vehicles;
CREATE POLICY "Public can view active vehicles" ON vehicles
  FOR SELECT USING (status = 'active');

-- Authenticated users can do everything with vehicles
DROP POLICY IF EXISTS "Authenticated users can manage vehicles" ON vehicles;
CREATE POLICY "Authenticated users can manage vehicles" ON vehicles
  FOR ALL USING (auth.role() = 'authenticated');

-- LEADS POLICIES
-- Anyone can insert leads (submit contact forms)
DROP POLICY IF EXISTS "Anyone can submit leads" ON leads;
CREATE POLICY "Anyone can submit leads" ON leads
  FOR INSERT WITH CHECK (true);

-- Authenticated users can view and manage leads
DROP POLICY IF EXISTS "Authenticated users can manage leads" ON leads;
CREATE POLICY "Authenticated users can manage leads" ON leads
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update leads" ON leads;
CREATE POLICY "Authenticated users can update leads" ON leads
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete leads" ON leads;
CREATE POLICY "Authenticated users can delete leads" ON leads
  FOR DELETE USING (auth.role() = 'authenticated');

-- DEALER SETTINGS POLICIES
-- Public can read settings
DROP POLICY IF EXISTS "Public can read settings" ON dealer_settings;
CREATE POLICY "Public can read settings" ON dealer_settings
  FOR SELECT USING (true);

-- Authenticated users can manage settings
DROP POLICY IF EXISTS "Authenticated users can manage settings" ON dealer_settings;
CREATE POLICY "Authenticated users can manage settings" ON dealer_settings
  FOR ALL USING (auth.role() = 'authenticated');

-- ============================================
-- 7. SAMPLE DATA (Optional - Remove for production)
-- ============================================

-- Insert sample vehicles
INSERT INTO vehicles (year, make, model, variant, price, mileage, fuel, transmission, body_type, color, doors, seats, county, registration, owners, description, features, images, condition, status, is_featured, warranty)
VALUES 
(2022, 'Toyota', 'Corolla', '1.8 Hybrid Luna', 27950, 28500, 'Hybrid', 'Automatic', 'Saloon', 'Silver Metallic', 4, 5, 'Dublin', '221-D-12345', 1, 
 'Immaculate one-owner Toyota Corolla Hybrid. Full Toyota service history with balance of manufacturer warranty. Exceptional fuel economy.', 
 ARRAY['Toyota Safety Sense', 'Reversing Camera', 'Apple CarPlay & Android Auto', 'LED Headlights', 'Adaptive Cruise Control', '17" Alloy Wheels'], 
 ARRAY['/placeholder-car.jpg'], 'used', 'active', true, '12 months comprehensive warranty'),

(2023, 'Hyundai', 'Tucson', '1.6 T-GDi Hybrid Executive', 38950, 15000, 'Hybrid', 'Automatic', 'SUV', 'Phantom Black', 5, 5, 'Dublin', '231-D-34567', 1,
 'Premium Hyundai Tucson Hybrid in Executive trim. Balance of 5-year manufacturer warranty. Loaded with technology and safety features.',
 ARRAY['Panoramic Sunroof', 'Heated & Ventilated Leather Seats', '360° Surround View Camera', 'Blind Spot Detection', 'Smart Cruise Control', '19" Alloy Wheels'],
 ARRAY['/placeholder-car.jpg'], 'used', 'active', true, 'Balance of 5-year manufacturer warranty'),

(2022, 'Volkswagen', 'ID.4', 'Pro Performance 77kWh', 41950, 22000, 'Electric', 'Automatic', 'SUV', 'Kings Red Metallic', 5, 5, 'Dublin', '221-D-67890', 1,
 'VW ID.4 with large 77kWh battery for extended range. Spacious family SUV with 520km range. Fast charging and premium interior.',
 ARRAY['12" Touchscreen Infotainment', 'Augmented Reality Head-Up Display', 'IQ.DRIVE Assist Package', '3-Zone Climate Control', 'Heated Seats', '20" Alloy Wheels'],
 ARRAY['/placeholder-car.jpg'], 'used', 'active', true, 'Balance of 3-year warranty'),

(2021, 'BMW', '3 Series', '320d M Sport', 32950, 58000, 'Diesel', 'Automatic', 'Saloon', 'Portimao Blue', 4, 5, 'Dublin', '211-D-45678', 1,
 'Stunning BMW 3 Series in M Sport specification. Full BMW service history. Outstanding drivers car combining performance and luxury.',
 ARRAY['M Sport Bodykit', '19" M Sport Alloy Wheels', 'Harman Kardon Surround Sound', 'Professional Navigation', 'Heated Front Sports Seats', 'Head-Up Display'],
 ARRAY['/placeholder-car.jpg'], 'used', 'active', true, NULL),

(2023, 'Hyundai', 'IONIQ 5', 'Premium 73kWh', 46950, 12000, 'Electric', 'Automatic', 'SUV', 'Cyber Grey', 5, 5, 'Dublin', '231-D-56789', 1,
 'Stunning Hyundai IONIQ 5 with 73kWh battery. Ultra-fast 800V charging and 450km+ range. Balance of 5-year warranty.',
 ARRAY['800V Ultra-Fast Charging', 'Dual 12" Digital Displays', 'Vehicle-to-Load (V2L)', 'Relaxation Seats', 'Highway Driving Assist 2', '20" Alloy Wheels'],
 ARRAY['/placeholder-car.jpg'], 'used', 'active', true, 'Balance of 5-year manufacturer warranty'),

(2021, 'Kia', 'Sportage', '1.6 CRDi K3', 31950, 35000, 'Diesel', 'Manual', 'SUV', 'Gravity Grey', 5, 5, 'Dublin', '211-D-56789', 1,
 'Excellent Kia Sportage with balance of Kia industry-leading 7-year warranty. High K3 specification with premium features.',
 ARRAY['Reversing Camera', 'Heated Seats & Steering Wheel', 'Dual Zone Climate Control', 'Cruise Control', '17" Alloy Wheels'],
 ARRAY['/placeholder-car.jpg'], 'used', 'active', false, 'Balance of 7-year Kia warranty'),

(2020, 'Ford', 'Focus', '1.5 TDCI Titanium', 16950, 72000, 'Diesel', 'Manual', 'Hatchback', 'Moondust Silver', 5, 5, 'Dublin', '201-D-78901', 2,
 'Reduced for quick sale! Ford Focus Titanium with excellent spec. Full service history.',
 ARRAY['Sync 3 Touchscreen', 'Rear Parking Camera', 'Cruise Control', 'Dual Zone Climate', '17" Alloys'],
 ARRAY['/placeholder-car.jpg'], 'used', 'active', false, NULL),

(2022, 'Nissan', 'Leaf', 'e+ Tekna', 28950, 18500, 'Electric', 'Automatic', 'Hatchback', 'Pearl White', 5, 5, 'Dublin', '221-D-45678', 1,
 'Exceptional Nissan Leaf e+ with extended range battery. Perfect for Irish driving with real-world range of 350km+.',
 ARRAY['ProPILOT Assist', 'Around View Monitor', 'Heated Seats & Steering Wheel', 'Bose Premium Audio', 'e-Pedal Driving Mode', 'Rapid Charging Capable'],
 ARRAY['/placeholder-car.jpg'], 'used', 'active', true, '12 months comprehensive warranty');

-- Update EV-specific fields for electric vehicles
UPDATE vehicles SET 
  ev_range_km = 520, battery_kwh = 77, charge_time_ac_hours = 7.5, fast_charge_10_to_80_min = 38, drivetrain = 'Rear-Wheel Drive'
WHERE make = 'Volkswagen' AND model = 'ID.4';

UPDATE vehicles SET 
  ev_range_km = 481, battery_kwh = 73, charge_time_ac_hours = 6.5, fast_charge_10_to_80_min = 18, drivetrain = 'Rear-Wheel Drive'
WHERE make = 'Hyundai' AND model = 'IONIQ 5';

UPDATE vehicles SET 
  ev_range_km = 385, battery_kwh = 62, charge_time_ac_hours = 11.5, fast_charge_10_to_80_min = 60, drivetrain = 'Front-Wheel Drive'
WHERE make = 'Nissan' AND model = 'Leaf';

-- Mark one vehicle as on sale
UPDATE vehicles SET is_on_sale = true, original_price = 18950 WHERE make = 'Ford' AND model = 'Focus';

-- ============================================
-- DONE!
-- ============================================
SELECT 
  'Database setup complete!' as status,
  (SELECT COUNT(*) FROM vehicles) as vehicles_created,
  (SELECT COUNT(*) FROM leads) as leads_created;

