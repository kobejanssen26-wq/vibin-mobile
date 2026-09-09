<div align="center">

# VIBIN — mobile (iOS + Android)

**One VIBIN product, three clients.** The native apps talk to the *same*
Cloudflare Worker + D1 backend as [vibin.be](https://vibin.be) — same accounts,
groups, activities, matches, plans. This repo is only the mobile client.

</div>

---

## Architecture

| | |
|---|---|
| Framework | **Expo (React Native)** + **expo-router** (file-based routing, native deep links) |
| Language | TypeScript, strict |
| Backend | **unchanged** — `https://vibin.be/api` (the vibin-web repo). No second database. |
| Auth | Bearer token (`Authorization: Bearer <token>`) in **expo-secure-store**. The web keeps its cookie session; the backend accepts both. Native requests send `X-Vibin-Client: mobile`, which also skips CSRF (no ambient credential to forge). |
| Realtime | Polling (4–12 s), foreground-only — mirrors the web. Swap for a socket later without touching screens. |
| Push | **expo-notifications** → Expo push service (no APNs/FCM key in the app). Device token registered at `POST /api/me/push-tokens` after first sign-in. Permission is asked *after* login, never at cold start. |
| Deep links | `vibin://` scheme + Universal Links / App Links via `https://vibin.be/.well-known/{apple-app-site-association,assetlinks.json}` (served by the Worker). Handles `/join/<code>`, `/reset-password`, `/verify-email`. |
| Gestures | `react-native-gesture-handler` + `react-native-reanimated` for the swipe-card physics, with `expo-haptics` on threshold cross + match. |

### Screens (`app/`)

```
(auth)/  landing · login · signup · forgot          — bearer sign-in
(tabs)/  index (Groups) · plans · profile           — bottom tab bar
group/[id]/  index · configure · swipe · date · plan · chat
join/[code]                                          — invite deep link
reset-password                                       — email deep link
```

The core flow — **group → filter → swipe → unanimous match → date match →
plan → book** — is the same as the web, tuned for thumbs (big targets, bottom
sheet-style actions, gesture-first swipe, native share for invites, in-app
browser for booking).

---

## Run it

```bash
npm install
npx expo start            # scan the QR with Expo Go, or press i / a
```

Point at a **local backend** instead of production:

```bash
EXPO_PUBLIC_API_BASE="http://<your-lan-ip>:8788/api" npx expo start
```

Type-check / lint:

```bash
npm run typecheck
npm run lint
```

---

## Builds (EAS) — OWNER ACTION REQUIRED

Local native builds need Xcode (macOS) / Android SDK. Use **EAS Build** (cloud):

```bash
npm i -g eas-cli
eas login                 # your Expo account  (OWNER)
eas init                  # creates the EAS project, fills extra.eas.projectId  (OWNER)
eas build --profile preview   --platform android   # internal APK
eas build --profile production --platform all       # store builds
eas submit --profile production --platform ios      # -> App Store Connect  (OWNER: Apple Developer, $99/yr)
eas submit --profile production --platform android  # -> Play Console        (OWNER: Google Play, $25 once)
```

`eas.json` already has `development` / `preview` / `production` profiles, all
pinned to `EXPO_PUBLIC_API_BASE=https://vibin.be/api`.

---

## OWNER ACTION REQUIRED (checklist)

1. **Expo account** — `eas login`, then `eas init` (writes the real
   `extra.eas.projectId` into `app.config.ts`; the placeholder zeros are fine
   for `expo start` in Expo Go but push + builds need the real id).
2. **Apple Developer Program** ($99/yr) — bundle id `be.vibin.app`, an App
   Store Connect app record. `eas` handles signing certs.
   - Then set **`APPLE_TEAM_ID`** as a var on the `vibin` Worker so the AASA
     file at `vibin.be/.well-known/apple-app-site-association` has the real
     `<TEAMID>.be.vibin.app` (currently `TEAMID.be.vibin.app`).
3. **Google Play Console** ($25 once) — package `be.vibin.app`.
   - After the first EAS build, take its **SHA-256 signing fingerprint** and
     set **`ANDROID_CERT_SHA256`** on the `vibin` Worker (updates
     `assetlinks.json`).
4. **Push credentials** — `eas credentials` walks you through the APNs key
   (iOS) and FCM v1 service account (Android). Expo stores them; the app and
   backend need no key.
5. **Store listing assets** — screenshots (real screens, no mockups),
   descriptions, keywords, privacy-nutrition / data-safety forms, age rating,
   support + privacy-policy URLs (`https://vibin.be/privacy`,
   `https://vibin.be/terms`). Draft copy is in the marketing kit.
6. **Legal** — the store forms ask what data you collect: account email,
   display name, optional profile fields, push device token, and product
   analytics (no ad SDKs, no precise background location). Keep the Privacy
   Policy in sync.

Nothing above is done automatically. No build has been submitted.

---

## What the backend gained for mobile (in the vibin-web repo)

- `withSession` accepts `Authorization: Bearer` + skips CSRF for it.
- `POST/DELETE /api/me/push-tokens`, `push_tokens` table (migration 0003).
- `lib/push.ts` — Expo push fan-out wired into `notifyUsers` (best-effort).
- `GET /api/me/plans` — cross-group plan list for the Plans tab.
- `GET /.well-known/apple-app-site-association` + `/assetlinks.json`.

All additive — the web app is byte-identical and its full test suite
(114 checks) stays green.
