# 🚗 Car Dealership Template - Setup Guide

This template provides a complete, modern car dealership website that can be quickly customized for each client. Follow this guide to clone, configure, and deploy for a new dealership.

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Repository Setup](#repository-setup)
3. [Configuration](#configuration)
4. [Database Setup (Supabase)](#database-setup-supabase)
5. [Customization Checklist](#customization-checklist)
6. [Deployment](#deployment)
7. [Maintenance](#maintenance)

---

## 🚀 Quick Start

```bash
# 1. Clone the template
git clone git@github.com:Stryda4/Cariso25M.git my-dealership
cd my-dealership/dealerios

# 2. Install dependencies
npm install

# 3. Copy environment file
cp .env.example .env.local

# 4. Edit configuration
# Open src/config/site.config.ts and update all values

# 5. Start development server
npm run dev
```

---

## 📁 Repository Setup

### For a New Client

1. **Create a new repository** for the client:
   ```bash
   # Option A: Fork on GitHub and clone
   # Option B: Clone and change remote
   git clone git@github.com:Stryda4/Cariso25M.git client-dealership
   cd client-dealership
   git remote set-url origin git@github.com:YourOrg/client-dealership.git
   git push -u origin main
   ```

2. **Update repository name** in any CI/CD configurations

---

## ⚙️ Configuration

### Primary Configuration File

All dealership-specific settings are in **`src/config/site.config.ts`**

This is the **SINGLE SOURCE OF TRUTH** - edit this file first!

```typescript
// Key sections to update:

// 1. DEALERSHIP IDENTITY
dealership: {
  name: "Your Dealership Name",
  tradingName: "Your Dealership Name",
  tagline: "Your Tagline Here",
  establishedYear: 2010,
}

// 2. CONTACT INFORMATION
contact: {
  phone: "+353 1 XXX XXXX",
  email: "sales@yourdealership.ie",
  whatsapp: "+353 87 XXX XXXX",
}

// 3. ADDRESS
address: {
  street: "123 Your Street",
  city: "Your City",
  // ... etc
}

// 4. BRANDING
branding: {
  logoPath: "/your-logo.svg",
  primaryColor: "32 45% 48%", // HSL format
}
```

### Environment Variables

Copy `.env.example` to `.env.local` and configure:

```bash
# Required for database features
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional but recommended
SUPABASE_SERVICE_ROLE_KEY=your-service-key
```

---

## 🗄️ Database Setup (Supabase)

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project (e.g., `client-dealership`)
3. Note your project URL and API keys

### 2. Create Tables

Run this SQL in the Supabase SQL Editor:

```sql
-- Vehicles table
CREATE TABLE vehicles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  year INTEGER NOT NULL,
  make VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  variant VARCHAR(200),
  price INTEGER NOT NULL,
  original_price INTEGER,
  mileage INTEGER NOT NULL,
  fuel VARCHAR(50) NOT NULL,
  transmission VARCHAR(50) NOT NULL,
  body_type VARCHAR(50) NOT NULL,
  color VARCHAR(100),
  doors INTEGER DEFAULT 4,
  seats INTEGER DEFAULT 5,
  engine_size VARCHAR(20),
  co2 INTEGER,
  county VARCHAR(100),
  registration VARCHAR(50),
  nct_expiry VARCHAR(20),
  taxed VARCHAR(20),
  owners INTEGER DEFAULT 1,
  description TEXT,
  features TEXT[],
  images TEXT[],
  condition VARCHAR(20) DEFAULT 'used',
  is_featured BOOLEAN DEFAULT FALSE,
  is_on_sale BOOLEAN DEFAULT FALSE,
  warranty TEXT,
  ev_range_km INTEGER,
  battery_kwh DECIMAL,
  charge_time_ac_hours DECIMAL,
  fast_charge_10_to_80_min INTEGER,
  drivetrain VARCHAR(50),
  status VARCHAR(20) DEFAULT 'active'
);

-- Leads table
CREATE TABLE leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  type VARCHAR(50) NOT NULL,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(200) NOT NULL,
  phone VARCHAR(50),
  contact_method VARCHAR(20),
  message TEXT,
  vehicle_id UUID REFERENCES vehicles(id),
  metadata JSONB DEFAULT '{}',
  status VARCHAR(20) DEFAULT 'new',
  notes TEXT
);

-- Enable Row Level Security
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Public read access for vehicles
CREATE POLICY "Public can view active vehicles" ON vehicles
  FOR SELECT USING (status = 'active');

-- Authenticated insert for leads
CREATE POLICY "Anyone can submit leads" ON leads
  FOR INSERT WITH CHECK (true);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER vehicles_updated_at
  BEFORE UPDATE ON vehicles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

### 3. Enable Data Source

In `site.config.ts`, change:

```typescript
dataSource: {
  inventorySource: "supabase", // Change from "static"
  realtimeUpdates: true,
}
```

---

## ✅ Customization Checklist

### Must Do (Before Launch)

- [ ] Update `site.config.ts` with all dealer info
- [ ] Replace logo in `/public/logo-placeholder.svg`
- [ ] Add real vehicle images to `/public/vehicles/`
- [ ] Configure Supabase and add environment variables
- [ ] Import dealer's vehicle inventory
- [ ] Test all contact forms
- [ ] Update favicon (`/public/favicon.ico`)
- [ ] Set up lead notification emails

### Branding

- [ ] Update primary color in `site.config.ts`
- [ ] Replace placeholder images
- [ ] Add Open Graph image (`/public/og-image.jpg`)
- [ ] Verify all text uses correct business name

### Content

- [ ] Write custom "About" page content
- [ ] Update service descriptions
- [ ] Add real testimonials (if available)
- [ ] Verify all Irish/regional settings are correct

### Technical

- [ ] Set up Google Analytics (optional)
- [ ] Configure email notifications for leads
- [ ] Test responsive design on all devices
- [ ] Run Lighthouse audit
- [ ] Test all pages for broken links

---

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd dealerios
vercel

# Add environment variables in Vercel dashboard
```

### Environment Variables for Production

Add these in your hosting platform:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SITE_URL` (your production URL)

---

## 🔧 Maintenance

### Adding New Vehicles

**Option 1: Supabase Dashboard**
1. Go to Supabase > Table Editor > vehicles
2. Insert new row with vehicle details

**Option 2: Static Data (Demo Mode)**
1. Edit `/src/data/inventory.ts`
2. Add vehicle object following existing format

### Updating Dealer Info

1. Edit `/src/config/site.config.ts`
2. Commit and deploy changes

### Common Tasks

| Task | Location |
|------|----------|
| Change dealer name | `site.config.ts` → `dealership.name` |
| Update phone number | `site.config.ts` → `contact.phone` |
| Change primary color | `site.config.ts` → `branding.primaryColor` |
| Add/remove features | `site.config.ts` → `features` |
| Modify opening hours | `site.config.ts` → `hours` |

---

## 📁 Project Structure

```
dealerios/
├── src/
│   ├── app/
│   │   ├── admin/              # 🔐 Admin Panel
│   │   │   ├── layout.tsx      # Admin layout with sidebar
│   │   │   ├── page.tsx        # Dashboard
│   │   │   ├── login/          # Admin login
│   │   │   ├── vehicles/       # Vehicle management
│   │   │   │   ├── page.tsx    # Vehicle list
│   │   │   │   ├── new/        # Add vehicle
│   │   │   │   └── [id]/       # Edit vehicle
│   │   │   ├── leads/          # Lead management
│   │   │   └── settings/       # Dealer settings
│   │   └── ...                 # Public pages
│   ├── components/             # React components
│   ├── config/
│   │   └── site.config.ts      # ⭐ MAIN CONFIG FILE
│   ├── data/
│   │   ├── dealer.ts           # Dealer info (uses site.config)
│   │   └── inventory.ts        # Static vehicle data (demo)
│   ├── lib/
│   │   ├── supabase.ts         # Database client
│   │   ├── supabase-auth.ts    # Authentication
│   │   ├── vehicles.ts         # Vehicle data service
│   │   ├── leads.ts            # Leads service
│   │   └── utils.ts            # Helper functions
│   └── types/
│       ├── dealer.ts           # TypeScript types
│       └── database.ts         # Supabase types
├── public/
│   ├── logo-placeholder.svg    # Replace with dealer logo
│   ├── vehicles/               # Vehicle images
│   └── placeholder-car.jpg     # Default image
├── .env.example                # Environment template
└── TEMPLATE_GUIDE.md           # This file
```

---

## 🔐 Admin Panel

The template includes a full admin panel for managing vehicles and leads.

### Accessing the Admin Panel

Visit `/admin` to access the admin panel.

**Demo Credentials:**
- Email: `demo@dealer.com`
- Password: `demo1234`

### Admin Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | Overview stats, quick actions, recent vehicles |
| **Vehicles** | List, search, filter all inventory |
| **Add Vehicle** | Full form with all vehicle details, image upload |
| **Edit Vehicle** | Update any vehicle details, change status |
| **Leads** | View and manage all customer inquiries |
| **Settings** | View/edit dealer information |

### Setting Up Admin Users (Supabase)

1. Go to Supabase Dashboard > Authentication > Users
2. Click "Add User" > "Create New User"
3. Enter email and password for dealership admin
4. User can now log in at `/admin/login`

### Image Upload Setup

For image uploads to work, create a Supabase Storage bucket:

1. Go to Supabase Dashboard > Storage
2. Create new bucket: `vehicle-images`
3. Set to **Public** bucket
4. Add policy: Allow `INSERT` for authenticated users

---

## 🆘 Troubleshooting

### "Supabase not configured"

Ensure `.env.local` exists with valid Supabase credentials.

### Images not loading

Check that image paths in inventory match files in `/public/`.

### Build errors after config change

Run `npm run build` locally to catch TypeScript errors.

### Leads not saving

Verify Supabase Row Level Security policies allow inserts.

---

## 📞 Support

For template issues or feature requests, contact the development team.

---

*Last updated: February 2026*

