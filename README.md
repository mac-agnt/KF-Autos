# 🚗 Cariso25M - Car Dealership Website Template

A modern, fully-featured car dealership website template built with Next.js 14, Tailwind CSS, and optional Supabase integration. Perfect for creating beautiful, high-converting dealership websites quickly.

## ✨ Features

- **🎨 Premium Dark Theme** - Ultra-modern editorial design with bronze accents
- **📱 Fully Responsive** - Beautiful on all devices
- **🔍 Vehicle Search & Filters** - Advanced inventory browsing
- **💰 Finance Calculator** - Help customers plan their purchase
- **📝 Lead Generation** - Contact forms, walkaround requests, sell-your-car
- **⚡ Electric Vehicles** - Dedicated EV section with range/charging info
- **🇮🇪 Irish Market Ready** - NCT, Eircode, EUR currency support
- **🗄️ Supabase Ready** - Optional database integration for dynamic inventory
- **🔐 Admin Panel** - Full vehicle & lead management dashboard

## 🚀 Quick Start

```bash
# Clone the repository
git clone git@github.com:Stryda4/Cariso25M.git
cd Cariso25M/dealerios

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:3000` to see the demo site.

## 📁 Project Structure

```
Cariso25M/
├── dealerios/                  # Main Next.js application
│   ├── src/
│   │   ├── app/               # Next.js 14 app router pages
│   │   ├── components/        # React components
│   │   ├── config/
│   │   │   └── site.config.ts # ⭐ MAIN CONFIGURATION
│   │   ├── data/              # Static demo data
│   │   ├── lib/               # Utilities & Supabase
│   │   └── types/             # TypeScript definitions
│   ├── public/                # Static assets
│   ├── .env.example           # Environment template
│   └── TEMPLATE_GUIDE.md      # Detailed setup guide
└── README.md                  # This file
```

## ⚙️ Configuration

All dealership customization is done in a single file:

**`dealerios/src/config/site.config.ts`**

```typescript
export const siteConfig = {
  dealership: {
    name: "Your Dealership Name",
    tagline: "Your Tagline",
    // ...
  },
  contact: {
    phone: "+353 1 XXX XXXX",
    email: "sales@yourdealership.ie",
    // ...
  },
  branding: {
    logoPath: "/your-logo.svg",
    primaryColor: "32 45% 48%", // HSL format
  },
  // ... more options
}
```

## 🗄️ Database (Optional)

For dynamic inventory management, connect to Supabase:

1. Create a Supabase project
2. Copy `.env.example` to `.env.local`
3. Add your Supabase credentials
4. Change `dataSource.inventorySource` to `"supabase"` in site.config.ts

See `TEMPLATE_GUIDE.md` for detailed database setup instructions.

## 📄 Pages Included

| Page | Description |
|------|-------------|
| `/` | Homepage with hero, featured cars, CTAs |
| `/stock` | Full vehicle inventory with filters |
| `/used-cars` | Used vehicle listings |
| `/new-cars` | New vehicle catalogue |
| `/electric` | Electric vehicles section |
| `/sale` | Special offers & discounts |
| `/vehicles/[id]` | Individual vehicle detail page |
| `/finance` | Finance information |
| `/finance-calculator` | Interactive payment calculator |
| `/sell-your-car` | Trade-in/sell form |
| `/service` | Service department |
| `/about` | About the dealership |
| `/contact` | Contact information |
| `/admin` | 🔐 Admin panel (login required) |
| `/admin/vehicles` | Vehicle management |
| `/admin/leads` | Lead/inquiry management |
| `/admin/settings` | Dealer settings |

## 🛠️ For New Clients

1. Clone this repository for the new client
2. Update `site.config.ts` with their branding
3. Replace placeholder images in `/public`
4. Set up Supabase (optional) for inventory management
5. Deploy to Vercel/Netlify

Full instructions in `dealerios/TEMPLATE_GUIDE.md`

## 🚀 Deployment

### Vercel (Recommended)

```bash
cd dealerios
vercel
```

### Environment Variables

Set these in your deployment platform:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## 📦 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + shadcn/ui patterns
- **Icons**: Lucide React
- **Database**: Supabase (optional)
- **Language**: TypeScript

## 📝 License

Private template - for authorized use only.

---

*Built with ❤️ for car dealerships*
