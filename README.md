<div align="center">

# VIBIN — Android app

**One VIBIN product, two clients.** The app talks to the *same* Cloudflare
Worker + D1 backend as [vibin.be](https://vibin.be) — same accounts, groups,
activities, matches, plans. This repo is only the Android client.

**Target: Google Play.** iOS is not built or submitted — the code is
cross-platform (Expo), so an App Store build is a config-only step later, but
nothing here assumes it.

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
| Push | **expo-notifications** → Expo push service (Expo relays to FCM; no FCM key in the app). Device token registered at `POST /api/me/push-tokens` after first sign-in. Permission is asked *after* login (`POST_NOTIFICATIONS`), never at cold start. |
| Deep links | `vibin://` scheme + **Android App Links** verified against `https://vibin.be/.well-known/assetlinks.json` (served by the Worker). Handles `/join/<code>`, `/reset-password`, `/verify-email`. |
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

## Build & ship to Google Play — OWNER ACTIONS

No Mac needed. **EAS Build** runs the Android build in the cloud; you approve
each account step.

```bash
npm i -g eas-cli
eas login                                           # your Expo account
eas init                                             # writes the real extra.eas.projectId into app.config.ts
eas credentials -p android                           # let EAS create the upload keystore + FCM v1 key
eas build   --profile preview    --platform android  # internal .apk to test on a device
eas build   --profile production --platform android  # .aab for the Play Console
eas submit  --profile production --platform android  # uploads the .aab (needs play-service-account.json)
```

`eas.json`: `preview` builds an APK, `production` an app-bundle (`.aab`), and
`submit.production.android` targets the **internal** track as a **draft** —
change `track`/`releaseStatus` when you're ready for closed/open testing or
production. All profiles pin `EXPO_PUBLIC_API_BASE=https://vibin.be/api`.

### Checklist

1. **Expo account** — `eas login` + `eas init`. The placeholder `projectId`
   in `app.config.ts` is fine for `expo start` in Expo Go, but push + builds
   need the real one that `eas init` writes.
2. **Google Play Console** — one-time **$25**. Create the app, package
   `be.vibin.app`. Complete: Store listing, Content rating (IARC), Data
   safety, App access (a review login), Target audience, Ads = *No*.
   Draft copy + the data-safety table are in [`store/play-listing.md`](store/play-listing.md).
3. **Play service account** — in Play Console → Setup → API access, create a
   service account with *Release manager* rights, download its JSON to
   `vibin-mobile/play-service-account.json` (git-ignored) so `eas submit`
   can upload builds.
4. **App Links verification** — after the first `eas build`, copy its
   **SHA-256 signing-cert fingerprint** (shown by `eas credentials -p android`
   → *Keystore*) and set it as **`ANDROID_CERT_SHA256`** on the `vibin`
   Worker (`npx wrangler secret put ANDROID_CERT_SHA256 --name vibin`). Until
   then `vibin.be/.well-known/assetlinks.json` serves a placeholder and
   `vibin.be/join/...` links open the browser instead of the app.
5. **Push** — `eas credentials -p android` sets up the FCM v1 service account.
   Expo stores it; the app and backend need no key.
6. **Screenshots** — take 2–8 real phone screenshots (`store/play-listing.md`
   has the exact steps). Do not mock them.
7. **Legal** — keep `https://vibin.be/privacy` in sync with the Data safety
   form. No ad SDKs, no Ad ID (blocked in `app.config.ts`), no background
   location.

Nothing above happens automatically. No build has been made or submitted.

### Assets in this repo

| | file | size |
|---|---|---|
| Play app icon | `assets/play-icon-512.png` | 512×512 |
| Feature graphic | `assets/play-feature-graphic.png` | 1024×500 |
| App icon / adaptive / splash / notification | `assets/*.png` | generated from the VIBIN mark |

---

## What the backend gained for the app (in the vibin-web repo, already deployed)

- `withSession` accepts `Authorization: Bearer` + skips CSRF for it.
- `POST/DELETE /api/me/push-tokens`, `push_tokens` table (migration 0003).
- `lib/push.ts` — Expo push fan-out wired into `notifyUsers` (best-effort).
- `GET /api/me/plans` — cross-group plan list for the Plans tab.
- `GET /.well-known/assetlinks.json` (+ an inert `apple-app-site-association`).

All additive — the web app is byte-identical and its full test suite
(114 checks) stays green.
