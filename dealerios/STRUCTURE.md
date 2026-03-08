# DealerIOS Project Structure

This document provides a detailed overview of the project structure.

## Directory Tree

```
dealerios/
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout with Navbar & Footer
│   │   ├── page.tsx                   # Homepage
│   │   ├── globals.css                # Global styles
│   │   ├── stock/
│   │   │   └── page.tsx               # Stock listing page
│   │   ├── about/
│   │   │   └── page.tsx               # About page
│   │   └── contact/
│   │       └── page.tsx               # Contact page
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx             # Main navigation component
│   │   │   ├── MobileMenu.tsx         # Mobile menu drawer
│   │   │   └── Footer.tsx             # Footer component
│   │   └── ui/                        # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── sheet.tsx
│   │       ├── card.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       ├── textarea.tsx
│   │       ├── dialog.tsx
│   │       ├── badge.tsx
│   │       └── table.tsx
│   ├── lib/
│   │   └── utils.ts                   # Utility functions (cn helper)
│   └── types/
│       └── dealer.ts                  # TypeScript types
├── public/
│   ├── logo-placeholder.svg           # Placeholder logo
│   └── placeholder-car.jpg            # Placeholder car image
├── .env.local                         # Environment variables (not in git)
├── .env.example                       # Example environment variables
├── .eslintrc.json                     # ESLint configuration
├── .gitignore                         # Git ignore rules
├── next.config.js                     # Next.js configuration
├── package.json                       # Dependencies and scripts
├── postcss.config.js                  # PostCSS configuration
├── tailwind.config.ts                 # Tailwind CSS configuration
├── tsconfig.json                      # TypeScript configuration
├── README.md                          # Main documentation
├── GETTING_STARTED.md                 # Quick start guide
└── STRUCTURE.md                       # This file
```

## Key Files Explained

### Root Layout (`src/app/layout.tsx`)
The main layout that wraps all pages. Includes:
- Navbar component
- Footer component
- Global metadata
- Font configuration

### Pages

#### Homepage (`src/app/page.tsx`)
- Hero section with CTA buttons
- Featured vehicles section (placeholder)
- Why choose us section

#### Stock Page (`src/app/stock/page.tsx`)
- Ready for vehicle listings
- Placeholder for database integration

#### About Page (`src/app/about/page.tsx`)
- Company story
- Why choose us
- Contact information

#### Contact Page (`src/app/contact/page.tsx`)
- Contact form
- Business hours
- Contact information

### Layout Components

#### Navbar (`src/components/layout/Navbar.tsx`)
- Responsive navigation
- Desktop menu
- Mobile menu trigger
- Logo/branding

#### MobileMenu (`src/components/layout/MobileMenu.tsx`)
- Slide-out drawer for mobile
- Uses shadcn/ui Sheet component
- Responsive navigation links

#### Footer (`src/components/layout/Footer.tsx`)
- Company information
- Contact details
- Quick links
- Social media links

### UI Components (`src/components/ui/`)
Pre-built shadcn/ui components:
- **button.tsx** - Button variants
- **card.tsx** - Card layouts
- **input.tsx** - Form inputs
- **label.tsx** - Form labels
- **select.tsx** - Dropdown selects
- **textarea.tsx** - Text areas
- **sheet.tsx** - Drawer/modal
- **dialog.tsx** - Modal dialogs
- **badge.tsx** - Status badges
- **table.tsx** - Data tables

### Types (`src/types/dealer.ts`)
TypeScript interfaces for:
- Dealer information
- Car/vehicle data
- Extensible for your needs

### Utilities (`src/lib/utils.ts`)
Helper functions:
- `cn()` - Tailwind class name merger

## Configuration Files

### `next.config.js`
Next.js configuration:
- Image domains
- Build settings
- Environment variables

### `tailwind.config.ts`
Tailwind CSS configuration:
- Custom colors
- Theme extensions
- Plugin configurations

### `tsconfig.json`
TypeScript configuration:
- Path aliases (@/)
- Compiler options
- Include/exclude patterns

### `package.json`
Project dependencies and scripts:
- `npm run dev` - Development server
- `npm run build` - Production build
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Adding New Pages

1. Create a new folder in `src/app/`
2. Add a `page.tsx` file
3. Export a default component
4. Add navigation link to Navbar

Example:
```typescript
// src/app/services/page.tsx
export default function ServicesPage() {
  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold">Our Services</h1>
      {/* Your content */}
    </div>
  )
}
```

## Adding New Components

1. Create file in appropriate folder
2. Use TypeScript for type safety
3. Follow existing patterns
4. Export component

Example:
```typescript
// src/components/layout/Banner.tsx
interface BannerProps {
  message: string
}

export function Banner({ message }: BannerProps) {
  return <div className="bg-primary text-white p-4">{message}</div>
}
```

## Styling Guidelines

- Use Tailwind CSS utility classes
- Follow mobile-first approach
- Use semantic color names (primary, secondary, etc.)
- Maintain consistent spacing
- Use the `cn()` utility for conditional classes

## Best Practices

1. **TypeScript** - Always define types/interfaces
2. **Components** - Keep components small and focused
3. **Naming** - Use descriptive names
4. **Imports** - Use path aliases (@/)
5. **Styling** - Prefer Tailwind over custom CSS
6. **Accessibility** - Include proper ARIA labels
7. **Performance** - Optimize images and code splitting
