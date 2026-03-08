# Getting Started with DealerIOS

Welcome to DealerIOS - a clean, modern car dealership website template.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## What's Included

### Pages
- **Home** (`/`) - Hero section, featured vehicles, and why choose us
- **Stock** (`/stock`) - Vehicle inventory (ready for your data)
- **About** (`/about`) - About your dealership
- **Contact** (`/contact`) - Contact form and business info

### Components
- **Navbar** - Responsive navigation with mobile menu
- **Footer** - Contact info and quick links
- **MobileMenu** - Slide-out drawer for mobile devices
- **UI Components** - Pre-built shadcn/ui components (buttons, cards, forms, etc.)

## Customization Guide

### 1. Update Dealer Information

**Navbar** (`src/components/layout/Navbar.tsx`):
```typescript
<Navbar dealerName="Your Dealership Name" logoUrl="/your-logo.png" />
```

**Footer** (`src/components/layout/Footer.tsx`):
```typescript
<Footer 
  dealerName="Your Dealership"
  phone="555-1234"
  email="info@yourdealership.com"
  address="123 Main St, City, State 12345"
  facebookUrl="https://facebook.com/yourpage"
  instagramUrl="https://instagram.com/yourpage"
/>
```

### 2. Add Your Logo

Replace `public/logo-placeholder.svg` with your logo file.

### 3. Customize Colors

Edit `tailwind.config.ts` to change the color scheme:

```typescript
theme: {
  extend: {
    colors: {
      primary: {
        DEFAULT: '#your-color',
        // ... other shades
      }
    }
  }
}
```

### 4. Add Vehicle Data

The stock page is ready for your vehicle data. You can:

- Connect to a database (PostgreSQL, MongoDB, etc.)
- Use an API to fetch vehicle data
- Add a CMS (Contentful, Sanity, etc.)

Example structure in `src/types/dealer.ts`:

```typescript
interface Car {
  id: string
  make: string
  model: string
  year: number
  price: number
  mileage: number
  condition: 'new' | 'used' | 'certified'
  bodyType: string
  transmission: string
  fuelType: string
  images: string[]
  description?: string
}
```

## Project Structure

```
dealerios/
├── src/
│   ├── app/                    # Next.js pages
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Homepage
│   │   ├── stock/
│   │   ├── about/
│   │   └── contact/
│   ├── components/
│   │   ├── layout/            # Layout components
│   │   └── ui/                # shadcn/ui components
│   ├── lib/
│   │   └── utils.ts           # Utility functions
│   └── types/
│       └── dealer.ts          # TypeScript types
├── public/                     # Static assets
└── package.json
```

## Building for Production

```bash
npm run build
npm start
```

## Next Steps

1. **Add a Database** - Store vehicle and lead data
2. **Implement Search** - Add filtering and search functionality
3. **Add Image Upload** - Allow uploading vehicle photos
4. **Contact Form Backend** - Connect to email service or database
5. **SEO** - Add metadata and structured data
6. **Analytics** - Add Google Analytics or similar

## Support

For issues or questions, refer to:
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)

## License

MIT
