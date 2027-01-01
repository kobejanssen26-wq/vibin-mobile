# Google Play — store listing (draft)

Everything here is copy you paste into the Play Console. Fill the `[OWNER]`
blanks. Nothing has been submitted.

---

## App details

| Field | Value |
|---|---|
| App name | `VIBIN` |
| Package name | `be.vibin.app` |
| Default language | English (United States) — add Dutch (Belgium) as a second listing later |
| App or game | App |
| Category | Lifestyle (alt: Social) |
| Tags | plans, friends, activities, going out, group |
| Contact email | `[OWNER]` (e.g. contact@vibin.be — it forwards to your Gmail) |
| Website | `https://vibin.be` |
| Privacy policy URL | `https://vibin.be/privacy` |

## Short description (max 80 chars)

```
Your group picks what to do — it only matches when everyone's in.
```

## Full description (max 4000 chars)

```
Planning with a group is broken. Someone suggests something, three people
react, the rest don't, and two weeks later there's still no plan.

VIBIN fixes that. Make a group, send one link, and everyone swipes through
real activities on their own phone — padel, escape rooms, brewery visits,
museums, kayaking, comedy nights, spas and more. An activity only becomes a
group match when EVERY active member has liked it. One "no" and it doesn't
count. Nobody sees who passed, so people swipe honestly instead of politely.

No date yet? VIBIN runs a quick second round to find a time that works for
everyone, then hands you the plan — place, time, price and the booking link
for the provider.

• Swipe together, decide fast — no endless group chat
• Unanimous by design — the plan is one everyone actually chose
• Real Belgian venues with honest, indicative pricing and real booking links
• A quick date vote when the group doesn't know when yet
• Group chat and match updates in one place
• Free. Made in the EU. No ads, no trackers.

The first catalogue covers Belgium — Antwerp, Brussels, Ghent, Leuven, Bruges
and around — and it's built to grow. Activity details are provided for
planning; always confirm price and availability with the provider before you
book.

VIBIN is not a dating app. It matches activities and dates for a group you
already have — it never matches people.
```

## Content rating

Fill the IARC questionnaire honestly. VIBIN has: user-generated text (group
chat, group names), links out to third-party provider sites, no violence, no
sexual content, no gambling, no user location sharing between users. Expected
outcome: **PEGI 3 / Everyone** or **PEGI 12** at most (for the open web links
+ user text). Let the questionnaire decide — don't hand-pick a rating.

## Data safety form

Declare exactly what the app does:

| Data type | Collected | Shared | Purpose | Optional? |
|---|---|---|---|---|
| Email address | Yes | No | Account management | Required |
| Name (display name) | Yes | No (shown only to your own group members) | App functionality | Required |
| Approx. location (city/postcode you type) | Yes | No | App functionality (activity radius) | Optional |
| User content (chat messages, group names, votes) | Yes | No | App functionality | Required |
| App interactions / product analytics | Yes | No | Analytics (first-party only) | Not user-toggleable |
| Device / push token | Yes | No | Push notifications | Optional (grant push permission) |
| Photos | Yes, only if you set a profile photo | No | App functionality | Optional |

- **No data is sold.**
- **No third-party advertising SDKs**, no Ad ID (the app blocks `AD_ID`).
- Data is encrypted in transit (HTTPS). Users can export or delete their
  account in the app (Profile & settings).
- Account deletion request URL: `https://vibin.be/privacy#rechten` (a public page: it explains how to delete your account, in the app or by e-mail,
  and works without signing in, which Google Play asks for)
- User-generated content (the group chat): every message has **Report** and **Block** in the app; the rules are at `https://vibin.be/terms#regels`.

## App access (for review)

The reviewer needs a working login. Create a throwaway account and put its
credentials in **App access → All functionality → Add instructions**:

```
Sign up is open (email + password, no verification gate). Or use:
  email: play-review@vibin.be
  password: [OWNER sets one]
Then: create a group → "Set the vibe" → Save & start swiping → swipe a card.
A solo group matches on the first "Yes".
```

## Screenshots — OWNER ACTION (must be real)

Play needs 2–8 phone screenshots (min 320px, 16:9 or 9:16). Take them from the
real app — do NOT mock them:

```
# install the preview build (eas build --profile preview) on an Android phone
# capture: Groups list · Set the vibe · Swipe card · It's a match ·
#          The plan · Group chat
```

On an emulator: `adb exec-out screencap -p > shot1.png`.
Optional: drop them into a device frame (e.g. the Play Console's own tool or
https://screenshots.pro) — but the content must be genuine.

## Graphics (in this folder / assets)

| Asset | File | Size |
|---|---|---|
| App icon | `assets/play-icon-512.png` | 512×512 |
| Feature graphic | `assets/play-feature-graphic.png` | 1024×500 |
| Phone screenshots | `[OWNER]` — see above | — |
