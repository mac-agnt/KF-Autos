# DealerIOS - Quick Reference

## 🚀 Quick Start Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## 📁 Project Structure

```
dealerios/
├── src/app/              # Pages
├── src/components/       # React components
├── src/lib/              # Utilities
├── src/types/            # TypeScript types
└── public/               # Static files
```

## 🎨 Customization Checklist

### 1. Branding
- [ ] Replace `public/logo-placeholder.svg` with your logo
- [ ] Update dealer name in `src/components/layout/Navbar.tsx`
- [ ] Update colors in `tailwind.config.ts`

### 2. Contact Information
- [ ] Update phone number in `src/components/layout/Footer.tsx`
- [ ] Update email in `src/components/layout/Footer.tsx`
- [ ] Update address in `src/components/layout/Footer.tsx`
- [ ] Update contact page info in `src/app/contact/page.tsx`

### 3. Content
- [ ] Edit homepage hero text in `src/app/page.tsx`
- [ ] Update about page content in `src/app/about/page.tsx`
- [ ] Customize footer text in `src/components/layout/Footer.tsx`

### 4. Social Media
- [ ] Add Facebook URL in `src/components/layout/Footer.tsx`
- [ ] Add Instagram URL in `src/components/layout/Footer.tsx`

## 📄 Pages

| Page | Path | File |
|------|------|------|
| Home | `/` | `src/app/page.tsx` |
| Stock | `/stock` | `src/app/stock/page.tsx` |
| About | `/about` | `src/app/about/page.tsx` |
| Contact | `/contact` | `src/app/contact/page.tsx` |

## 🧩 Main Components

| Component | Location | Purpose |
|-----------|----------|---------|
| Navbar | `src/components/layout/Navbar.tsx` | Main navigation |
| MobileMenu | `src/components/layout/MobileMenu.tsx` | Mobile drawer |
| Footer | `src/components/layout/Footer.tsx` | Site footer |

## 🎨 Styling

### Tailwind Colors
Edit in `tailwind.config.ts`:
```typescript
colors: {
  primary: '#2563eb',    // Blue
  secondary: '#f97316',  // Orange
  // Add your colors
}
```

### Global Styles
Edit in `src/app/globals.css`

## 📝 TypeScript Types

Located in `src/types/dealer.ts`:
```typescript
interface Dealer {
  id: string
  name: string
  email: string
  phone: string
  // ...
}

interface Car {
  id: string
  make: string
  model: string
  year: number
  // ...
}
```

## 🔧 Common Tasks

### Add a New Page
1. Create folder in `src/app/`
2. Add `page.tsx` file
3. Export default component
4. Add link to Navbar

### Add a New Component
1. Create file in `src/components/`
2. Define TypeScript interface
3. Export component
4. Import where needed

### Change Primary Color
1. Open `tailwind.config.ts`
2. Update `primary` color value
3. Restart dev server

### Add Custom Font
1. Import in `src/app/layout.tsx`
2. Apply to body className
3. Update Tailwind config if needed

## 📦 Dependencies

### Core
- Next.js 14
- React 18
- TypeScript 5
- Tailwind CSS 3

### UI Components
- Radix UI (headless components)
- Lucide React (icons)
- shadcn/ui (styled components)

## 🌐 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Other Platforms
1. Run `npm run build`
2. Upload `.next` folder
3. Set Node.js version to 18+
4. Set start command: `npm start`

## 🐛 Troubleshooting

### Build Errors
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

### Type Errors
```bash
# Check TypeScript
npx tsc --noEmit
```

### Style Issues
```bash
# Rebuild Tailwind
npm run dev
```

## 📚 Documentation

- **README.md** - Overview and features
- **GETTING_STARTED.md** - Detailed setup guide
- **STRUCTURE.md** - Project structure details
- **QUICK_REFERENCE.md** - This file

## 🔗 Useful Links

- [Next.js Docs](https://nextjs.org/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [shadcn/ui Docs](https://ui.shadcn.com)
- [TypeScript Docs](https://www.typescriptlang.org/docs)

## 💡 Tips

1. **Use the `cn()` utility** for conditional classes
2. **Follow mobile-first** approach with Tailwind
3. **Keep components small** and focused
4. **Use TypeScript** for type safety
5. **Test on mobile** devices regularly

## 🎯 Next Steps

1. ✅ Install and run the project
2. ✅ Customize branding and content
3. ⏳ Add vehicle data source
4. ⏳ Implement search functionality
5. ⏳ Add admin panel
6. ⏳ Deploy to production

---

**Need Help?** Check the detailed guides in README.md and GETTING_STARTED.md
