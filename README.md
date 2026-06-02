# GateMathics — GATE CS Exam Prep Platform

A competitive, gamified GATE Computer Science exam preparation platform built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

---

## 🚀 Features

- **Practice Mode** — Configurable practice sessions with topic/difficulty selection, AI-assisted hints, and detailed performance summaries
- **Ranked Mode** — Competitive ranked sessions with LP, rank progression (Bronze → Grandmaster), and draft/ban phases
- **Analytics Dashboard** — Track accuracy, streaks, topic performance, and session history
- **Authentication** — Google OAuth, Email OTP (passwordless), and Guest sessions via Supabase Auth
- **AI-Powered Hints** — Gemini-powered contextual hints during practice questions
- **Fallback Question Bank** — Supabase-backed question tables (`practice_questions`, `ranked_questions`) with local fallback
- **Profile Management** — Display name editing, rank progress, session statistics
- **SEO Optimised** — Sitemap, robots.txt, JSON-LD structured data, Open Graph meta tags

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v3 |
| Database & Auth | Supabase (PostgreSQL + Auth) |
| AI | Google Gemini via AI SDK |
| Icons | Heroicons, Lucide React |
| Charts | Recharts |
| Testing (Unit) | Jest + React Testing Library |
| Testing (E2E) | Playwright |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── practice/              # Practice Mode — config, question, summary phases
│   ├── ranked-mode-screen/    # Ranked Mode — draft/ban, question, feedback, summary
│   ├── analytics/             # Analytics dashboard
│   ├── profile/               # User profile & stats
│   ├── sign-up-login-screen/  # Auth page (Google, Email OTP, Guest)
│   ├── auth/callback/         # OAuth callback handler
│   ├── api/ai/                # AI chat completion API route
│   ├── home-dashboard/        # Home dashboard
│   └── layout.tsx             # Root layout with AuthProvider
├── components/
│   ├── AppSidebar.tsx         # Desktop sidebar navigation
│   ├── MobileBottomNav.tsx    # Mobile bottom navigation
│   └── ui/                    # Reusable UI components (Badge, Toast, Modal, etc.)
├── contexts/
│   └── AuthContext.tsx        # Auth state, Google OAuth, Email OTP, Guest session
├── lib/
│   ├── supabase/              # Supabase client (browser + server)
│   ├── questions/             # Fallback question fetching from Supabase
│   ├── ai/                    # AI client and chat completion
│   └── hooks/                 # useChat hook for AI streaming
├── __tests__/
│   ├── unit/                  # Unit tests (Jest + RTL)
│   └── setup.ts               # Jest setup file
└── types/                     # TypeScript type definitions
e2e/
├── auth.spec.ts               # E2E: Authentication flows
├── practice.spec.ts           # E2E: Practice Mode flow
└── navigation.spec.ts         # E2E: Navigation, 404s, API health, performance
```

---

## ⚙️ Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=https://your-deployed-app-url
GEMINI_API_KEY=your_gemini_api_key
```

> **Important**: Set `NEXT_PUBLIC_APP_URL` to your deployed URL (e.g. `https://mathics35409.builtwithrocket.new`) for OAuth redirects to work correctly.

---

## 🗄️ Database Migrations

Migrations are in `supabase/migrations/`. Apply them via the Supabase dashboard or CLI:

```bash
supabase db push
```

Key tables:
- `user_profiles` — User stats, rank, LP, streaks
- `practice_questions` — Practice mode question bank
- `ranked_questions` — Ranked mode question bank
- `guest_sessions` — Temporary guest session records

---

## 🔐 Authentication

Three sign-in methods are supported:

| Method | Description |
|--------|-------------|
| **Google OAuth** | One-click sign-in via Google |
| **Email OTP** | Passwordless — 6-digit code sent to email |
| **Guest** | Temporary 24-hour session, no account required |

OAuth redirect URL must be configured in your Supabase project:
- **Allowed redirect URL**: `https://your-app-url/auth/callback`

---

## 🧪 Testing

### Unit Tests (Jest + React Testing Library)

```bash
# Run all unit tests
npm test

# Run with coverage report
npm run test:coverage

# Run in watch mode
npm run test:watch
```

Coverage targets: **80%** functions, lines, and statements.

Test files are in `src/__tests__/unit/`:
- `fallbackQuestions.test.ts` — Tests for Supabase question fetching with fallback logic
- `AuthContext.test.tsx` — Tests for all auth methods (Google, Email OTP, Guest, Sign Out)
- `PracticeMode.test.tsx` — Tests for session state transitions
- `PracticeConfig.test.tsx` — Tests for config phase UI and interactions
- `authCallback.test.ts` — Tests for OAuth callback route handler

### E2E Tests (Playwright)

```bash
# Install Playwright browsers (first time)
npx playwright install

# Run all E2E tests
npm run test:e2e

# Run with UI mode
npx playwright test --ui

# Run specific spec
npx playwright test e2e/auth.spec.ts
```

E2E test files in `e2e/`:
- `auth.spec.ts` — Login page rendering, Email OTP form, Guest modal, Google OAuth
- `practice.spec.ts` — Practice config, topic selection, session start
- `navigation.spec.ts` — 404 handling, API health checks, page load performance

---

## 📦 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server on port 4028 |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Auto-fix ESLint issues |
| `npm run format` | Format code with Prettier |
| `npm test` | Run unit tests |
| `npm run test:coverage` | Run unit tests with coverage |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:e2e` | Run Playwright E2E tests |

---

## 🐛 Known Issues & Fixes Applied

| Issue | Fix |
|-------|-----|
| Practice Mode not loading | `PracticeModeClient.tsx` was a placeholder — now re-exports the real `PracticeMode.tsx` implementation |
| Profile Settings showed Email Notifications, Streak Reminders, Rank Updates toggles | Removed — these features are not implemented |
| Sign Out button used `<Link>` without calling `supabase.auth.signOut()` | Fixed to call `signOut()` and clear guest session before redirecting |
| OAuth redirects used `window.location.origin` (localhost in dev) | Fixed to use `NEXT_PUBLIC_APP_URL` env var for correct deployed URL |

---

## 🔍 Code Quality Notes

- **Async/Await**: All Supabase calls use proper `async/await` with `try/catch` error handling
- **Race Conditions**: Question loading uses a `cancelled` flag to prevent state updates on unmounted components
- **Memory Leaks**: `useEffect` cleanups return cancellation functions; Supabase auth subscriptions call `unsubscribe()` on cleanup
- **Type Safety**: All components have TypeScript interfaces; no implicit `any` in core logic
- **Fallback Strategy**: Questions fall back progressively: Supabase → local bank (never blank screen)

---

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Playwright Documentation](https://playwright.dev)
- [Jest Documentation](https://jestjs.io)
