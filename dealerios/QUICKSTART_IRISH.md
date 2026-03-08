# 🚀 Quick Start - Irish Car Dealership Website

## What You Have

A complete, professional Irish car dealership website with:
- ✅ **35 realistic vehicles** (3 on sale, 23 used, 9 new)
- ✅ **Irish market formatting** (€, km, road tax, NCT)
- ✅ **9 fully functional pages** (Home, Sale, Used, New, Details, Service, Finance, About, Contact)
- ✅ **Professional design** inspired by Joe Duffy
- ✅ **Mobile responsive** with modern UI
- ✅ **Ready to deploy**

## Run the Website

```bash
# In the dealerios folder
cd dealerios

# Install dependencies (if not done)
npm install

# Start development server
npm run dev

# Open browser to http://localhost:3000
```

## Browse the Pages

1. **Home** - http://localhost:3000
2. **Sale** - http://localhost:3000/sale (3 special offers)
3. **Used Cars** - http://localhost:3000/used-cars (23 vehicles)
4. **New Cars** - http://localhost:3000/new-cars (9 electric/hybrid)
5. **Vehicle Details** - http://localhost:3000/vehicles/1 (35 pages)
6. **Service** - http://localhost:3000/service
7. **Finance** - http://localhost:3000/finance (calculator)
8. **About** - http://localhost:3000/about
9. **Contact** - http://localhost:3000/contact

## Customize Your Dealership

### 1. Update Dealer Information
Edit `src/data/dealer.ts`:
```typescript
export const dealerInfo = {
  name: "YOUR DEALERSHIP NAME",
  tagline: "Your tagline here",
  contact: {
    phone: "+353 1 XXX XXXX",
    email: "sales@yourdealership.ie",
    whatsapp: "+353 87 XXX XXXX",
  },
  address: {
    street: "Your Street",
    area: "Your Area",
    city: "Your City",
    // ... etc
  },
  // ... more settings
}
```

### 2. Add Your Logo
Replace `/public/logo-placeholder.svg` with your logo

### 3. Add Real Vehicle Photos
Replace `/public/placeholder-car.jpg` with actual vehicle photos
Update image paths in `src/data/inventory.ts`

### 4. Customize Colors
Edit `tailwind.config.ts` to change the primary color:
```typescript
colors: {
  primary: {
    DEFAULT: '#YOUR_COLOR',
  }
}
```

## Key Features

### Vehicle Listings
- **Filtering**: By make, fuel type, transmission
- **Sorting**: By price, year, mileage
- **Search**: By make, model, year
- **Categories**: Sale, Used, New

### Vehicle Details
Each of 35 vehicles has:
- Full specifications
- Irish road tax & NCT info
- Finance calculator
- Contact CTAs (phone, email, WhatsApp)
- High-quality placeholders

### Service Pages
- **Service**: Packages from €89
- **Finance**: Interactive calculator
- **Contact**: Form and details

## File Structure

```
src/
├── data/
│   ├── dealer.ts          # 👈 Update this with your info
│   └── inventory.ts       # 35 vehicles (customize or replace)
├── lib/
│   └── format.ts          # Irish formatting functions
├── components/
│   ├── vehicles/          # Vehicle cards, grid, filters
│   └── layout/            # Navbar, footer, mobile menu
└── app/
    ├── page.tsx           # Homepage
    ├── sale/              # Special offers
    ├── used-cars/         # Used inventory
    ├── new-cars/          # New vehicles
    ├── vehicles/[id]/     # Vehicle details
    ├── service/           # Service packages
    ├── finance/           # Finance calculator
    ├── about/             # About page
    └── contact/           # Contact page
```

## Deploy to Production

### Option 1: Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Option 2: Build Manually
```bash
npm run build
npm start
```

## Next Steps

1. ✅ **Test locally** - Browse all pages
2. ✅ **Customize dealer info** - Update `src/data/dealer.ts`
3. ✅ **Add real photos** - Replace placeholders
4. ✅ **Customize colors** - Edit Tailwind config
5. ✅ **Deploy** - Push to Vercel or your host

## Vehicle Data

35 vehicles included:
- **Sale**: VW Golf (€18,950), Hyundai Tucson (€21,995), Ford Focus (€16,750)
- **Used**: Toyota Corolla Hybrid, BMW 3 Series, Audi A4, Nissan Qashqai, and 19 more
- **New**: VW ID.4, Hyundai Ioniq 5, Kia EV6, Toyota Corolla Hybrid, and 5 more

All with realistic:
- Irish pricing (€12,950 - €48,950)
- Mileage in km
- Road tax (€120 - €280)
- NCT status
- Full specifications

## Need Help?

Check the documentation:
- `README.md` - Project overview
- `GETTING_STARTED.md` - Detailed setup
- `STRUCTURE.md` - Code structure
- `QUICK_REFERENCE.md` - Quick tips
- `IRISH_DEALERSHIP_COMPLETE.md` - Full implementation details

## Technologies Used

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Lucide React** - Icons

---

**🎉 Your Irish car dealership website is ready to go!**

Start the dev server with `npm run dev` and visit http://localhost:3000
