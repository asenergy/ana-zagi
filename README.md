# A.N.A Zagi — iOS Construction Monitor

Expo (React Native + TypeScript) mobile app matching the UX in `../UX/images/`. **iOS-first**, portrait-only, no backend in v1 (local mock data + AsyncStorage).

Uses **Expo SDK 54** so the project runs in the **App Store version of Expo Go** on a physical iPhone (SDK 56 is not on the App Store yet).

## Quick start

```bash
cd ana-zagi
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your phone (same Wi‑Fi). For web preview: `npx expo start --web`. For the iOS Simulator you need Xcode installed.

Target: **iPhone 15/16** simulator (393×852 pt). Compare side-by-side with `UX/images/**/code.html` at 390×844 viewport.

## Project structure

- `app/` — Expo Router screens (mobile only)
- `src/theme/` — Exact design tokens from `DESIGN.md`
- `src/components/ui/` — Pixel-spec chrome (TopBar 56pt, navy bottom nav, FAB 56pt)
- `src/data/mock/` — Seed data
- `src/stores/` — Zustand + AsyncStorage persistence
- `docs/ux-spec/` — Per-screen specs + QA log

## Roles

Complete onboarding and pick **Client**, **Contractor**, or **Site Admin** to route to the matching tab shell.

## App Store / compliance (v1)

- iOS 17+ deployment target
- Camera / photo library usage strings configured
- `PrivacyInfo.xcprivacy` included
- Subscription buttons labeled **Coming soon** (no fake IAP)
- Touch targets ≥ 44pt, VoiceOver labels on interactive elements

## TestFlight checklist

1. Run visual QA: `docs/ux-spec/qa-log.md`
2. Archive with EAS or Xcode after `npx expo prebuild`
3. Add Privacy Policy URL in App Store Connect
4. Screenshots from iOS simulator builds only
