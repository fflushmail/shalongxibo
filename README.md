# 沙龙希伯 · פנגיו (Shalom Xibo / Pengyou)

A dual-mode bilingual language-learning web app (PWA) and Android app (Capacitor) for **Chinese speakers learning Hebrew** and **Hebrew speakers learning Mandarin Chinese**.

_Still a work in progress :)_

---

## Learning Modes

The app supports switching modes from the **Login** page (`🇨🇳 中文` / `🇮🇱 עברית`) as well as in **More** and **Profile**:

### 1. Hebrew Learning Mode (`learnHebrew` — Chinese UI, LTR)
- **Hebrew Alphabet & Nikud** (`/alphabet`) and **Cursive Tracing** (`/tracing`) practice.
- **Swipeable Flashcards** (`/cards`) across 14 everyday topics with Hebrew script, Latin transliteration, Chinese phonetic hints, tips, and pre-recorded native Hebrew `.m4a` audio.
- **Quizzes & Mini-Games** (`/quiz`, `/games`): multiple-choice, self-assessment, 1v1 Speed Match (vs. AI or recorded replays), and Word Marathon.
- **Practical Daily Dialogues** (`/dialogues`) for work and daily life in Israel.

### 2. Chinese Learning Mode (`learnChinese` — Hebrew RTL UI)
- **Pinyin Tones & Pronunciation Guide** (`/pinyin`): interactive 4-tone + neutral-tone pitch contours, tone-sandhi rules, and Hebrew pronunciation mappings (e.g. `c = צ`, `z = דז`, `ch = צ'`, `zh = ג'`, aspiration pairs, vowels) with live audio playback.
- **RTL Swipeable Flashcards** (`/cards`): displays Simplified Chinese (`汉字`) and Pinyin (`pinyin-pro`) on the front, with the Hebrew translation and tailored Hebrew learning tips (`src/data/explanationsHe.ts`) on the back.
- **Mandarin Chinese Audio**: multi-tier playback via same-origin `/api/tts` MP3 proxy, audio fallback, and browser `speechSynthesis` (`zh-CN`).

---

## Shared Features
- **Hybrid Authentication & Offline Guest Mode**: Firebase Auth (Email/Password + Google sign-in) with automatic fallback to local guest progress (`src/contexts/AuthContext.tsx`, `src/contexts/ProgressContext.tsx`).
- **Offline-Resilient Fonts & PWA**: Fonts bundled locally under `public/fonts/` with Vite PWA service worker caching (`vite-plugin-pwa`).
- **Daily Study Reminders**: Browser & Capacitor local notifications (`@capacitor/local-notifications`).
- **Community & Sharing**: WhatsApp study group banner, share-with-friends action, word suggestion form, and support page.

---

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite 5, Tailwind CSS 3, React Router 6, `react-swipeable`
- **Data & Linguistics:** `papaparse`, `pinyin-pro`
- **Backend / Serverless (Vercel):** `@vercel/node` (`api/tts.ts`, `api/chat.ts`)
- **Auth & Persistence:** Firebase Auth & Firestore (with IndexedDB persistence)
- **Mobile:** Capacitor 8 (`@capacitor/android`, `@capacitor/app`, `@capacitor/local-notifications`)

---

## Project Structure

```text
├── api/                     # Vercel serverless functions (tts.ts, chat.ts)
├── android/                 # Capacitor Android project
├── public/fonts/            # Locally bundled fonts (Noto Sans SC, Frank Ruhl Libre, Inter, DanaYad)
├── src/
│   ├── components/          # FlashCard, AudioPlayer, Navbar, PromoBanner, AuthGate
│   ├── contexts/            # LanguageContext, AuthContext, ProgressContext
│   ├── data/                # vocabulary.ts, explanationsHe.ts, dialogues.ts
│   ├── i18n/                # zh.ts & he.ts UI dictionaries
│   ├── pages/               # Home, Login, Flashcards, PinyinPage, AlphabetPage, CursiveTracingPage, Quiz, GamesPage, DialoguesPage, Topics, Profile, MorePage, CommunityPage, SuggestWord, SupportPage
│   ├── services/            # notificationService.ts, gameReplayService.ts
│   └── utils/               # tts.ts, audioManager.ts, topicLabel.ts
├── vercel.json              # Vercel build, SPA rewrites, and /api routing
└── vite.config.ts           # Vite + PWA configuration
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Install & Run Locally

```bash
npm install
npm run dev
```

Create a `.env.local` file with your Firebase (and optional AI chat) environment variables:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### Build

```bash
npm run build
```

---

## Deployment

### Web (Vercel)
Push to `main` — Vercel uses `vercel.json` (`npm run build`, output directory `dist`, serverless functions under `api/`).

### Android APK (Capacitor)

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.
