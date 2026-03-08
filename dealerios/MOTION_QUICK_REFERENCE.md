# 🎨 Motion Design Quick Reference

## Available Motion Tokens

```css
/* Durations */
var(--dur-instant)  /* 80ms  - Button press, micro-interactions */
var(--dur-fast)     /* 140ms - Color changes, opacity */
var(--dur-base)     /* 180ms - Standard transitions */
var(--dur-panel)    /* 240ms - Panels, larger movements */

/* Easing Functions */
var(--ease-out)      /* cubic-bezier(0.16, 1, 0.3, 1) - Snappy exits */
var(--ease-in)       /* cubic-bezier(0.7, 0, 0.84, 0) - Smooth entries */
var(--ease-standard) /* cubic-bezier(0.2, 0.8, 0.2, 1) - Balanced */
```

## Utility Classes

```tsx
// Smooth transitions (140ms)
className="transition-smooth hover:opacity-80"

// Base transitions (180ms) 
className="transition-smooth-base hover:shadow-lg"

// Press feedback (scales to 98% on click)
className="press-feedback"

// Page entry animation
<div className="page-transition-wrapper">
```

## Common Patterns

### Button with Press Feedback
```tsx
<button className="press-feedback transition-smooth hover:bg-primary/90">
  Click Me
</button>
```

### Interactive Card
```tsx
<div className="transition-smooth-base hover:shadow-xl">
  <img className="transition-smooth-base hover:scale-105" />
</div>
```

### Navigation Link
```tsx
<Link className="transition-smooth hover:text-primary">
  Link
</Link>
```

### Icon with Hover Scale
```tsx
<Icon className="transition-smooth hover:scale-110" />
```

### Feature on Hover Translate
```tsx
<div className="transition-smooth hover:translate-x-1">
  Feature Item
</div>
```

## CSS Animation Example

```css
.custom-animation {
  transition: transform var(--dur-base) var(--ease-out),
              opacity var(--dur-fast) var(--ease-out);
}

.custom-animation:hover {
  transform: scale(1.02);
  opacity: 0.9;
}

/* Respect user preferences */
@media (prefers-reduced-motion: reduce) {
  .custom-animation {
    transition: none;
  }
}
```

## Best Practices

✅ **DO:**
- Use motion tokens from globals.css
- Animate only transform and opacity
- Add press-feedback to all buttons
- Use transition-smooth for hover states
- Support prefers-reduced-motion

❌ **DON'T:**
- Animate width, height, margin (causes layout shift)
- Use arbitrary duration values
- Create animations longer than 300ms
- Animate without reduced-motion support
- Use ease-in for exits (feels sluggish)

## Component Checklist

When creating new interactive components:

- [ ] Uses motion tokens (no magic numbers)
- [ ] Has smooth hover state
- [ ] Buttons have press-feedback
- [ ] Animates GPU-friendly properties only
- [ ] Includes reduced-motion support
- [ ] Consistent with existing components
- [ ] Feels smooth on mobile

## Performance Tips

1. **Stick to GPU-accelerated properties:**
   - ✅ transform (translate, scale, rotate)
   - ✅ opacity
   - ❌ width, height, margin, padding

2. **Keep durations short:**
   - Most interactions: 80-180ms
   - Large movements: 240ms max

3. **Use will-change sparingly:**
   - Only for animations you know will repeat
   - Remove after animation completes

## Debugging Slow Animations

1. Check DevTools Performance tab
2. Look for layout thrashing (orange bars)
3. Ensure you're using transform not position
4. Verify you're using motion tokens
5. Test on slower devices

## Quick Wins

Want to make something feel premium instantly?

```tsx
// Before
<div className="hover:bg-gray-100">

// After  
<div className="transition-smooth hover:bg-gray-100">
```

```tsx
// Before
<button onClick={...}>

// After
<button className="press-feedback" onClick={...}>
```

That's it! Your site now feels 10x more polished.
