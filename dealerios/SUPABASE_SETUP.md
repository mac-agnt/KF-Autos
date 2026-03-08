# 🗄️ Supabase Database Setup Guide

This guide will help you connect your Supabase database (`stryda4-test11`) to the car dealership template.

## Step 1: Get Your Supabase Credentials

1. Go to [supabase.com](https://supabase.com) and log in
2. Select your project: **stryda4-test11**
3. Go to **Settings** (gear icon) → **API**
4. Copy these values:
   - **Project URL** (e.g., `https://xxxxxxxxxxxx.supabase.co`)
   - **anon public** key (safe for browser)
   - **service_role** key (keep secret!)

## Step 2: Create Environment File

Create a `.env.local` file in the `dealerios` folder:

```bash
cd dealerios
cp .env.example .env.local
```

Then edit `.env.local` with your credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Site URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Step 3: Create Database Tables

Go to your Supabase Dashboard → **SQL Editor** → **New Query**

Copy and run this SQL:

```sql
-- ============================================
-- VEHICLES TABLE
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
  
  -- Registration & Documentation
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
-- LEADS TABLE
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
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_condition ON vehicles(condition);
CREATE INDEX IF NOT EXISTS idx_vehicles_make ON vehicles(make);
CREATE INDEX IF NOT EXISTS idx_vehicles_featured ON vehicles(is_featured) WHERE is_featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_type ON leads(type);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);

-- ============================================
-- AUTO-UPDATE TIMESTAMP TRIGGER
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

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Vehicles: Public can view active vehicles
CREATE POLICY "Public can view active vehicles" ON vehicles
  FOR SELECT USING (status = 'active');

-- Vehicles: Authenticated users can do everything
CREATE POLICY "Authenticated users can manage vehicles" ON vehicles
  FOR ALL USING (auth.role() = 'authenticated');

-- Leads: Anyone can insert (submit forms)
CREATE POLICY "Anyone can submit leads" ON leads
  FOR INSERT WITH CHECK (true);

-- Leads: Authenticated users can view and manage
CREATE POLICY "Authenticated users can manage leads" ON leads
  FOR ALL USING (auth.role() = 'authenticated');

-- ============================================
-- DONE!
-- ============================================
SELECT 'Database setup complete!' as message;
```

## Step 4: Set Up Image Storage

1. Go to Supabase Dashboard → **Storage**
2. Click **New Bucket**
3. Name: `vehicle-images`
4. **Check "Public bucket"** ✓
5. Click **Create bucket**

Then add a storage policy:

1. Click on `vehicle-images` bucket
2. Go to **Policies** tab
3. Click **New Policy** → **For full customization**
4. Policy name: `Allow authenticated uploads`
5. Allowed operations: `INSERT`
6. Target roles: `authenticated`
7. Policy definition: `true`
8. Click **Review** → **Save policy**

Also add public read access:
1. **New Policy** → **For full customization**
2. Policy name: `Public read access`
3. Allowed operations: `SELECT`
4. Target roles: Leave empty (public)
5. Policy definition: `true`
6. Save

## Step 5: Create Admin User

1. Go to Supabase Dashboard → **Authentication** → **Users**
2. Click **Add User** → **Create New User**
3. Enter:
   - Email: `admin@yourdealership.ie` (or your email)
   - Password: Choose a secure password
4. Click **Create User**

Now you can log in at `/admin/login` with these credentials!

### Optional: Create a Demo Admin User (Recommended for Client Demos)

This repo includes a helper script that creates (or resets) a demo user in Supabase Auth:

```bash
cd dealerios
npm run create:demo-admin
```

It creates:
- Email: `demo@dealer.com`
- Password: `demo1234`

You can override these with env vars:

```bash
DEMO_ADMIN_EMAIL=demo@dealer.com DEMO_ADMIN_PASSWORD=demo1234 npm run create:demo-admin
```

## Step 6: Enable Database Mode

Update your `site.config.ts` to use Supabase:

```typescript
// In src/config/site.config.ts
dataSource: {
  inventorySource: "supabase",  // Change from "static"
  realtimeUpdates: true,
}
```

## Step 7: Add Sample Vehicles (Optional)

Run this SQL to add a few demo vehicles:

```sql
INSERT INTO vehicles (year, make, model, variant, price, mileage, fuel, transmission, body_type, color, doors, seats, county, registration, description, features, images, condition, status, is_featured)
VALUES 
(2022, 'Toyota', 'Corolla', '1.8 Hybrid Luna', 27950, 28500, 'Hybrid', 'Automatic', 'Saloon', 'Silver Metallic', 4, 5, 'Dublin', '221-D-12345', 'Immaculate one-owner Toyota Corolla Hybrid. Full Toyota service history.', ARRAY['Toyota Safety Sense', 'Reversing Camera', 'Apple CarPlay', 'LED Headlights'], ARRAY['/placeholder-car.jpg'], 'used', 'active', true),

(2023, 'Hyundai', 'Tucson', '1.6 T-GDi Hybrid Executive', 38950, 15000, 'Hybrid', 'Automatic', 'SUV', 'Phantom Black', 5, 5, 'Dublin', '231-D-34567', 'Premium Hyundai Tucson Hybrid in Executive trim. Balance of 5-year warranty.', ARRAY['Panoramic Sunroof', 'Heated Leather Seats', '360° Camera', 'Smart Cruise Control'], ARRAY['/placeholder-car.jpg'], 'used', 'active', true),

(2022, 'Volkswagen', 'ID.4', 'Pro Performance 77kWh', 41950, 22000, 'Electric', 'Automatic', 'SUV', 'Kings Red Metallic', 5, 5, 'Dublin', '221-D-67890', 'VW ID.4 with large 77kWh battery. 520km range. Fast charging capable.', ARRAY['12" Touchscreen', 'Head-Up Display', 'Heated Seats', '125kW Rapid Charging'], ARRAY['/placeholder-car.jpg'], 'used', 'active', true),

(2021, 'BMW', '3 Series', '320d M Sport', 32950, 58000, 'Diesel', 'Automatic', 'Saloon', 'Portimao Blue', 4, 5, 'Dublin', '211-D-45678', 'Stunning BMW 3 Series in M Sport specification. Full BMW service history.', ARRAY['M Sport Bodykit', 'Harman Kardon Audio', 'Professional Navigation', 'Heated Sports Seats'], ARRAY['/placeholder-car.jpg'], 'used', 'active', true);
```

## Step 8: Test Everything

1. Restart your dev server:
   ```bash
   npm run dev
   ```

2. Check the public site - vehicles should load from database

3. Go to `/admin/login` and sign in with your admin credentials

4. Try adding a new vehicle through the admin panel

5. Submit a test lead through the website and check it appears in admin

## Troubleshooting

### "Supabase not configured" message
- Check `.env.local` exists and has correct values
- Restart the dev server after changing env vars

### Can't upload images
- Verify the `vehicle-images` bucket exists
- Check bucket is set to public
- Verify storage policies are set up

### Vehicles not showing on public site
- Check vehicles have `status = 'active'`
- Verify RLS policies are created
- Check browser console for errors

### Can't log in to admin
- Verify user was created in Supabase Auth
- Check email/password are correct
- Try resetting password in Supabase dashboard

## Quick Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Check for errors
npm run lint
```

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL from Supabase | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (secret) | For server operations |
| `NEXT_PUBLIC_SITE_URL` | Your site URL | Recommended |

---

🎉 **You're all set!** Your demo is now connected to a real database.

