# Non-Negotiable Body Ritual PWA

A Progressive Web App for tracking daily body ritual sessions with guided timers and progress tracking. This app helps you prove that your body is a resilient ally that doesn't collapse under stress.

## 🎯 Philosophy

> "This ritual is less about 'fitness' and more about proving to yourself that your Body is a resilient ally that doesn't collapse under stress."

**Never zero.** Every day, no matter how chaotic, you complete at least one round of the ritual.

## ✨ Features

### 🏃‍♂️ Guided Session Player
- **25-28 minute complete ritual** with warm-up, core circuit, and mobility phases
- **Audio cues** with beep sounds for work/rest intervals
- **Progress tracking** with visual progress rings and phase indicators
- **Modification support** for push-ups (knee push-ups option)
- **Plank progression** system (20s to 45s in 5s increments)
- **Skip/Back controls** for flexible session navigation

### 📊 Daily Tracking & Analytics
- **Streak tracking** (current and best streaks)
- **Adherence metrics** (7-day and 30-day percentages)
- **Session history** with detailed logs
- **CSV export** for data analysis
- **Progress visualization** with mini charts

### ⚙️ PWA Features
- **Offline functionality** - works without internet
- **Installable** - add to home screen
- **Push notifications** for daily reminders
- **Responsive design** - works on all devices
- **Accessibility** - keyboard navigation and ARIA labels

### 🎯 Core Ritual Structure

**Total: 25-28 minutes (no equipment required)**

1. **Warm-Up (3 min)**
   - Neck rolls (20s each direction)
   - Arm circles (20s forward, 20s backward)
   - Hip circles (30s each direction)
   - High knees in place (1 min)

2. **Core Circuit (15-18 min)**
   - 45s work / 15s rest, **3 rounds** (option for 2 rounds on short days)
   - Bodyweight Squats
   - Push-ups (with knee modification toggle)
   - Glute Bridges
   - Plank Hold (progress from 20-30s to 45s)
   - Fast March / Jog in Place

3. **Mobility & Reset (5-7 min)**
   - Forward fold + deep breath (1 min)
   - Cat-cow (1 min)
   - Hip flexor stretch each side (1 min per side)
   - Shoulder/arm stretch (1 min)
   - Final breathing (1 min)

4. **Anchor Practice (2 min)**
   - Journal prompt: "Because I moved my body today, I feel …"

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd non-negotiable-body-ritual
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Run development server**
   ```bash
   pnpm dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Build for Production

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

## 📱 PWA Installation

### Desktop (Chrome/Edge)
1. Open the app in your browser
2. Click the install icon in the address bar
3. Follow the prompts to install

### Mobile (iOS Safari)
1. Open the app in Safari
2. Tap the Share button
3. Select "Add to Home Screen"

### Mobile (Android Chrome)
1. Open the app in Chrome
2. Tap the menu (three dots)
3. Select "Add to Home Screen"

## 🎯 First Run Guide

### 1. Install the App
- Follow the PWA installation instructions above
- The app will work offline once installed

### 2. Configure Settings
- Go to Settings → Session Preferences
- Choose your default rounds (2 or 3)
- Enable/disable audio cues
- Set up daily reminders (optional)

### 3. Start Your First Session
- Tap "Start Today's Ritual" on the dashboard
- Follow the guided timer through each phase
- Complete the anchor journal prompt at the end

### 4. Track Your Progress
- View your streaks and metrics on the dashboard
- Check your session history
- Export data for analysis

## 🛠️ Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: IndexedDB (with localStorage fallback)
- **PWA**: Service Worker + Web App Manifest
- **Icons**: Lucide React
- **Date Handling**: date-fns + date-fns-tz

## 📁 Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Dashboard
│   ├── session/           # Session player
│   ├── history/           # Session history
│   └── settings/          # App settings
├── components/            # Reusable components
│   ├── Timer.tsx          # Timer with progress ring
│   ├── ProgressRing.tsx   # Progress visualization
│   ├── AnchorModal.tsx    # End-of-session journal
│   ├── Navigation.tsx     # Bottom navigation
│   └── ServiceWorkerRegistration.tsx
├── lib/                   # Utility functions
│   ├── data.ts           # IndexedDB operations
│   └── ritual-data.ts    # Exercise definitions
├── types/                 # TypeScript definitions
├── public/               # Static assets
│   ├── manifest.json     # PWA manifest
│   ├── sw.js            # Service worker
│   └── icons/           # App icons
└── README.md
```

## 🧪 Testing

```bash
# Run tests
pnpm test

# Run tests in watch mode
pnpm test:watch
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

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file for environment-specific settings:

```env
# Optional: Analytics tracking
NEXT_PUBLIC_ANALYTICS_ID=your-analytics-id

# Optional: Custom timezone (default: Africa/Lagos)
NEXT_PUBLIC_DEFAULT_TIMEZONE=America/New_York
```

### Customization

#### Exercise Modifications
Edit `lib/ritual-data.ts` to modify:
- Exercise durations
- Exercise descriptions
- Warm-up sequence
- Core circuit structure
- Mobility exercises

#### Styling
- Colors: Modify `tailwind.config.js`
- Components: Edit `app/globals.css`
- Layout: Update component files

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Deploy automatically on push to main branch

### Netlify
1. Build the project: `pnpm build`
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

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Inspired by the philosophy of proving body resilience
- Built with modern web technologies for accessibility
- Designed for daily consistency and habit formation

---

**Remember: Never zero. Your body is a resilient ally.**
