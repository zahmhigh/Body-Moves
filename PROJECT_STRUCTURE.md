# Non-Negotiable Body Ritual PWA - Project Structure

## 📁 Complete File Structure

```
non-negotiable-body-ritual/
├── 📄 package.json                    # Dependencies and scripts
├── 📄 next.config.js                  # Next.js configuration
├── 📄 tailwind.config.js              # Tailwind CSS configuration
├── 📄 postcss.config.js               # PostCSS configuration
├── 📄 tsconfig.json                   # TypeScript configuration
├── 📄 jest.config.js                  # Jest testing configuration
├── 📄 jest.setup.js                   # Jest setup and mocks
├── 📄 .gitignore                      # Git ignore rules
├── 📄 README.md                       # Comprehensive documentation
├── 📄 PROJECT_STRUCTURE.md            # This file
│
├── 📁 app/                            # Next.js App Router
│   ├── 📄 globals.css                 # Global styles with Tailwind
│   ├── 📄 layout.tsx                  # Root layout with PWA metadata
│   ├── 📄 page.tsx                    # Dashboard page
│   ├── 📁 session/
│   │   └── 📄 page.tsx                # Session player page
│   ├── 📁 history/
│   │   └── 📄 page.tsx                # Session history page
│   └── 📁 settings/
│       └── 📄 page.tsx                # Settings page
│
├── 📁 components/                     # Reusable React components
│   ├── 📄 Timer.tsx                   # Timer with progress ring
│   ├── 📄 ProgressRing.tsx            # Progress visualization
│   ├── 📄 AnchorModal.tsx             # End-of-session journal
│   ├── 📄 Navigation.tsx              # Bottom navigation
│   └── 📄 ServiceWorkerRegistration.tsx # PWA service worker
│
├── 📁 lib/                           # Utility functions and data layer
│   ├── 📄 data.ts                    # IndexedDB operations
│   └── 📄 ritual-data.ts             # Exercise definitions
│
├── 📁 types/                         # TypeScript type definitions
│   └── 📄 index.ts                   # All app types
│
├── 📁 public/                        # Static assets
│   ├── 📄 manifest.json              # PWA manifest
│   ├── 📄 sw.js                      # Service worker
│   ├── 📄 icon.svg                   # Base icon (SVG)
│   ├── 📄 favicon.ico                # Favicon (placeholder)
│   └── 📁 icons/                     # PNG icons (to be generated)
│       ├── icon-72x72.png
│       ├── icon-96x96.png
│       ├── icon-128x128.png
│       ├── icon-144x144.png
│       ├── icon-152x152.png
│       ├── icon-192x192.png
│       ├── icon-384x384.png
│       └── icon-512x512.png
│
├── 📁 scripts/                       # Build and utility scripts
│   └── 📄 generate-icons.js          # Icon generation helper
│
└── 📁 __tests__/                     # Test files
    └── 📁 lib/
        ├── 📄 data.test.ts           # Data layer tests
        └── 📄 ritual-data.test.ts    # Ritual data tests
```

## 🏗️ Architecture Overview

### Frontend Framework
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Lucide React** for icons

### Data Layer
- **IndexedDB** (primary storage)
- **localStorage** (fallback)
- **idb** library for IndexedDB operations

### PWA Features
- **Service Worker** for offline functionality
- **Web App Manifest** for installation
- **Push Notifications** for reminders
- **Responsive Design** for all devices

### Testing
- **Jest** for unit testing
- **React Testing Library** for component testing
- **jsdom** for DOM simulation

## 🎯 Core Features Implemented

### ✅ Complete Features
1. **Dashboard** - KPIs, streaks, quick start
2. **Session Player** - Guided timer with all phases
3. **History** - Session logs with filtering and export
4. **Settings** - Preferences and data management
5. **PWA** - Offline support and installation
6. **Audio Cues** - Beep sounds for intervals
7. **Progress Tracking** - Visual progress indicators
8. **Data Persistence** - IndexedDB with fallback
9. **Responsive Design** - Mobile-first approach
10. **Accessibility** - ARIA labels and keyboard navigation

### ✅ Technical Implementation
1. **Type Safety** - Full TypeScript coverage
2. **State Management** - React hooks and context
3. **Data Validation** - Type-safe data operations
4. **Error Handling** - Graceful fallbacks
5. **Performance** - Optimized components
6. **Testing** - Unit tests for core functions
7. **Documentation** - Comprehensive README
8. **Build System** - Production-ready configuration

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- pnpm (recommended) or npm

### Quick Start
```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Open http://localhost:3000
```

### Build for Production
```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

## 📱 PWA Installation

The app is fully PWA-ready with:
- ✅ Service worker for offline functionality
- ✅ Web app manifest for installation
- ✅ Responsive design for all screen sizes
- ✅ Push notification support
- ✅ App icons (SVG base provided)

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage
```

## 📊 Data Model

### Session Entry
```typescript
{
  id: string;
  dateISO: string;         // YYYY-MM-DD in Africa/Lagos timezone
  roundsCompleted: 2 | 3;
  totalDurationSec: number;
  plankTargetSec: number;
  plankAchievedSec: number;
  modifiedPushups: boolean;
  anchorLine: string;      // "Because I moved my body today, I feel …"
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
```

### Settings
```typescript
{
  defaultRounds: 2 | 3;
  audioEnabled: boolean;
  timezone: string;        // Default: "Africa/Lagos"
  reminder?: {
    hour: number;
    minute: number;
    enabled: boolean;
  };
}
```

## 🎯 Ritual Structure

### Complete Session (25-28 minutes)
1. **Warm-Up** (3 min) - Neck rolls, arm circles, hip circles, high knees
2. **Core Circuit** (15-18 min) - 5 exercises × (45s work + 15s rest) × 3 rounds
3. **Mobility & Reset** (5-7 min) - Stretching and breathing
4. **Anchor Practice** (2 min) - Journal reflection

### Short Day Option (10-12 minutes)
- 1 round of core circuit only
- Still counts as success ("Never zero")

## 🔧 Customization

### Exercise Modifications
Edit `lib/ritual-data.ts` to modify:
- Exercise durations and descriptions
- Warm-up sequence
- Core circuit structure
- Mobility exercises

### Styling
- Colors: Modify `tailwind.config.js`
- Components: Edit `app/globals.css`
- Layout: Update component files

## 🚀 Deployment

### Vercel (Recommended)
1. Connect GitHub repository to Vercel
2. Automatic deployment on push to main

### Netlify
1. Build: `pnpm build`
2. Deploy the `out` directory

### Static Export
```bash
# Add to next.config.js
const nextConfig = {
  output: 'export',
  trailingSlash: true,
};

# Build static files
pnpm build
```

## 📈 Next Steps

### Potential Enhancements
1. **Coach Tips** - Exercise guidance toggles
2. **Vibration Cues** - Mobile vibration support
3. **Backup/Restore** - JSON import/export
4. **Social Features** - Share progress
5. **Advanced Analytics** - Detailed charts
6. **Custom Exercises** - User-defined modifications

### Performance Optimizations
1. **Code Splitting** - Lazy load components
2. **Image Optimization** - Next.js Image component
3. **Bundle Analysis** - Webpack bundle analyzer
4. **Caching Strategy** - Service worker optimization

---

**The app is production-ready and fully functional! 🎉**

Remember: **Never zero. Your body is a resilient ally.**
