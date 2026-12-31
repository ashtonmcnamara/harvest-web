# AGENTS.md — HarvestNS

## 1. Project Overview & Boundaries
- **What It Is:** HarvestNS — an independent, student-led public digital commons and iOS/Android/web app connecting Nova Scotia farms and local producers directly with consumers.
- **Repository:** Single unified Expo codebase (`origin`: `https://github.com/ashtonmcnamara/harvest-web.git`).
- **Strict Isolation:** HarvestNS is live in production. Do **NOT** import, couple, or reference code, schemas, or styles from Maritime Collective Institute (MCI), The Trawl, Tidestream, or Civic Democracy Watch.

---

## 2. Tech Stack & Commands
- **Framework:** Expo SDK 56, Expo Router (`main: "expo-router/entry"`), React 19.2, React Native 0.85, React Native Web 0.21.
- **Styling & UI:** NativeWind v4 / Tailwind 3 (`global.css`, `tailwind.config.js`), React Native Reusables (`components/ui/*`).
- **TypeScript:** `strict: true` with path alias `@/*` mapped to repo root (`tsconfig.json`).
- **Available `package.json` Scripts:** `dev`, `ios`, `android`, `web`, `clean`.
- **Typechecking:** There is currently no `typecheck` or `lint` script in `package.json`; run `npx tsc --noEmit` to verify TypeScript changes before finishing.

---

## 3. Architecture & Web/Mobile Parity Rules
- **Routing (`app/`):**
  - `app/_layout.tsx` wraps `SafeAreaProvider`, `AuthProvider`, and the web desktop phone-frame shell (`maxWidth: 448` on screens `>= 768px` for non-dashboard routes).
  - `app/(tabs)/` hosts main consumer/producer tabs (`index`, `saved`, `add`, `messages`, `pantry` for consumers, `profile` for producer/admin).
  - `app/dashboard.tsx` is the **web-only** producer/admin dashboard (redirects native users to `/(tabs)`).
- **Platform-Specific Files:**
  - Keep web vs. native differences isolated using `.web.tsx` / `.tsx` extensions (e.g., `LocationMap.web.tsx` vs `LocationMap.tsx`) or explicit `Platform.OS === 'web'` checks.
  - **Web `Alert.alert` Watchout:** Multi-button `Alert.alert` confirmation dialogs do not work reliably on `react-native-web`. Always provide a web fallback (modal or `window.confirm`) when creating or editing confirmation flows.
- **Native Directories:**
  - `android/` is committed (`com.ashtonmcnamara.HarvestNS`); do not hand-edit native Gradle/Android files unless explicitly asked.
  - `ios/` is intentionally absent (iOS builds are handled via EAS profiles in `eas.json`).
- **Geocoding / Autocomplete:** Address autocomplete uses `https://photon.komoot.io/api/` (not Google Places).

---

## 4. Backend (Self-Hosted Supabase) & Deployment
- **Supabase Instance:** Self-hosted at `https://harvest-api.maritimecollective.ca` (`lib/supabase.ts`).
- **Schema Reference:** Check `docs/supabase-schema.json` (or `docs/supabase-schema.sql`) when present before writing or modifying queries, inserts, or RLS-dependent logic.
- **Key Backend Conventions:**
  - Roles live in `profiles.role` (`consumer` | `producer` | `admin`) and are managed via `components/context/AuthContext.tsx` (supports email/password + anonymous guest login).
  - Storage uploads go to the `harvest` bucket (`supabase.storage.from('harvest')`) using `base64-arraybuffer`.
  - Realtime `postgres_changes` subscriptions are active on `messages` and `update_comments`.
  - Account deletion calls `supabase.rpc('delete_user')`.
- **Web Deployment:**
  - **Live URL:** `https://app.maritimecollective.ca`
  - **Host:** Coolify / Railpack on Oracle Cloud + Cloudflare DNS/proxy; email via Brevo SMTP.
  - **Deploy Trigger:** Pushes to `main` on `ashtonmcnamara/harvest-web.git` (Expo Metro SPA `output: "single"`).
  - **Branching Rule:** Work on feature/fix branches (`git switch -c ...`) rather than committing untested edits directly to `main`.

---

## 5. Security, Secrets & Agent Guardrails
- **Secrets (STRICT):** Never read, print, hardcode, or commit `.env`, `.env.*`, Supabase `service_role` keys, Brevo SMTP credentials, database passwords, or signing keys.
- **Client Env Vars:** Currently `lib/supabase.ts` holds the public URL and public `anon` key directly; if migrating to env vars, use only the `EXPO_PUBLIC_*` prefix and document blank variable names in `.env.example`.
- **RLS Respect:** Never bypass Supabase Auth or Row-Level Security assumptions in client code.
- **Scoped Edits & Destructive Actions:** Keep diffs narrowly focused on the requested task. Ask before deleting files, altering `eas.json` / `app.json` identifiers, removing dependencies, or refactoring unrelated screens.
- **Pre-Finish Summary:** After edits, run `npx tsc --noEmit` and explicitly call out any Supabase schema/RLS changes, web-vs-native parity caveats, or Coolify/EAS build impacts.
