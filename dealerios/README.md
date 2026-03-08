# DealerIOS - Car Dealership Website Template

A modern, premium car dealership website template built with Next.js 14, TypeScript, Tailwind CSS, and optional Supabase integration.

## ✨ Features

- 🚗 Premium dark theme with editorial design
- 📱 Fully responsive with mobile-optimized navigation
- 🎨 Built with Radix UI + shadcn/ui components
- ⚡ Fast and optimized with Next.js 14 App Router
- 🔍 Advanced vehicle search & filtering
- 💰 Interactive finance calculator
- 📝 Lead capture forms (contact, walkaround, sell-your-car)
- ⚡ Electric vehicle section with EV-specific details
- 🗄️ Supabase integration for dynamic inventory
- 🇮🇪 Irish market ready (NCT, Eircode, EUR)
- **🔐 Full Admin Panel** - Manage vehicles, leads, and settings

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the demo.

## ⚙️ Configuration

### Single Configuration File

All dealership customization is centralized in:

**`src/config/site.config.ts`**

This is the **SINGLE SOURCE OF TRUTH** for:
- Dealership name, tagline, description
- Contact information (phone, email, WhatsApp)
- Address and opening hours
- Social media links
- Branding (colors, logo)
- Feature toggles
- Regional settings (currency, locale)
- Finance defaults
- SEO metadata

### Environment Variables

Copy `.env.example` to `.env.local` and configure:

```bash
# Supabase (for dynamic inventory)
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
```

## 🔐 Admin Panel

Access the admin panel at `/admin` to manage your dealership.

**Demo Login:** `demo@dealer.com` / `demo1234`

### Admin Features
- **Dashboard** - Stats overview, quick actions
- **Vehicles** - Add, edit, delete vehicles with image uploads
- **Leads** - Manage customer inquiries, update status
- **Settings** - Configure dealer information

See `TEMPLATE_GUIDE.md` for setup instructions.

---

## 📁 Project Structure

```
dealerios/
├── src/
│   ├── app/
│   │   ├── admin/                # 🔐 Admin panel
│   │   ├── page.tsx              # Homepage
│   │   ├── stock/                # Full inventory
│   │   ├── used-cars/            # Used vehicles
│   │   ├── new-cars/             # New vehicles
│   │   ├── electric/             # Electric vehicles
│   │   ├── sale/                 # Special offers
│   │   ├── vehicles/[id]/        # Vehicle detail
│   │   ├── finance/              # Finance info
│   │   ├── finance-calculator/   # Payment calculator
│   │   ├── sell-your-car/        # Sell your car
│   │   ├── service/              # Service dept
│   │   ├── about/                # About page
│   │   └── contact/              # Contact page
│   ├── components/
│   │   ├── layout/               # Navbar, Footer, etc.
│   │   ├── vehicles/             # Vehicle cards, filters
│   │   ├── leads/                # Lead capture modals
│   │   ├── trust/                # Trust badges
│   │   └── ui/                   # Base UI components
│   ├── config/
│   │   └── site.config.ts        # ⭐ MAIN CONFIG
│   ├── data/
│   │   ├── dealer.ts             # Dealer info (from config)
│   │   └── inventory.ts          # Static demo inventory
│   ├── lib/
│   │   ├── supabase.ts           # Database client
│   │   ├── vehicles.ts           # Vehicle data service
│   │   ├── leads.ts              # Lead submission
│   │   ├── finance.ts            # Finance calculations
│   │   └── utils.ts              # Utilities
│   └── types/
│       ├── dealer.ts             # Dealer types
│       └── database.ts           # Supabase types
├── public/
│   ├── logo-placeholder.svg      # Replace with logo
│   ├── placeholder-car.jpg       # Default vehicle image
│   └── vehicles/                 # Vehicle images
├── .env.example                  # Environment template
├── TEMPLATE_GUIDE.md             # Full setup guide
└── package.json
```

## 🗄️ Data Sources

The template supports three data sources:

### 1. Static (Demo Mode)
Default mode - uses `src/data/inventory.ts`

```typescript
// site.config.ts
dataSource: {
  inventorySource: "static"
}
```

### 2. Supabase (Recommended for Production)
Dynamic inventory from Supabase database

```typescript
dataSource: {
  inventorySource: "supabase",
  realtimeUpdates: true
}
```

### 3. External API
Fetch from any REST API

```typescript
dataSource: {
  inventorySource: "api",
  apiEndpoint: "https://your-api.com/vehicles"
}
```

## 🎨 Customization

### Branding

```typescript
// site.config.ts
branding: {
  logoPath: "/your-logo.svg",
  primaryColor: "32 45% 48%",  // HSL format
  themePreset: "dark-bronze",  // or dark-blue, dark-emerald
}
```

### Enable/Disable Features

```typescript
features: {
  financeCalculator: true,
  sellYourCar: true,
  walkaroundRequests: true,
  electricVehicles: true,
  liveChat: false,
}
```

## 📝 For New Clients

See **`TEMPLATE_GUIDE.md`** for complete instructions on:

1. Cloning for a new client
2. Configuration checklist
3. Supabase database setup
4. Deployment process
5. Ongoing maintenance

## 🚀 Deployment

### Vercel (Recommended)

```bash
vercel
```

Add environment variables in Vercel dashboard.

### Build

```bash
npm run build
npm start
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI**: Radix UI + shadcn/ui patterns
- **Icons**: Lucide React
- **Database**: Supabase (optional)
- **Animations**: Tailwind CSS transitions

## 📄 License

Private template - for authorized use only.
