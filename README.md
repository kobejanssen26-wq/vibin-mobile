# VIBIN — de app voor iPhone en Android

De app laat de website **vibin.be** zien, als echte app. Wat je op de website verandert, staat dus
meteen ook in de app. De telefoon doet zelf: meldingen, delen, bestanden opslaan, uitnodigingslinks,
de terugknop en een scherm "geen verbinding".

| Bestand | Wat |
|---|---|
| `App.tsx` | het scherm met de website |
| `bridge.ts` | wat de telefoon voor de website doet (website-kant: `src/client/lib/native.ts` in Vibin) |
| `links.ts` | wat in de app blijft en wat in de browser opent |
| `app.json`, `eas.json` | naam, iconen, toestemmingen, bouwen |

Controleren: `npm run typecheck` en `npm run doctor`.

## In de winkels krijgen

Nodig van de eigenaar:

1. **Apple Developer** account (99 dollar per jaar) en **Google Play Console** (eenmalig 25 dollar).
2. Gratis account op **expo.dev** (die bouwt de app in de cloud, een Mac is niet nodig).
3. Op de website **"Binnenkort" uitzetten** voor je de app instuurt: anders ziet de keurder alleen de wachtpagina.

Daarna:

```bash
npx eas-cli init
```

```bash
npx eas-cli build --profile production --platform all
```

```bash
npx eas-cli submit --profile production --platform all
```

Eenmalig ook:

- **Meldingen op Android:** een gratis Firebase-project; zet `google-services.json` in deze map, voeg
  `"googleServicesFile": "./google-services.json"` toe onder `expo.android` in `app.json` en geef Expo de FCM-sleutel
  (`npx eas-cli credentials -p android`).
- **Uitnodigingslinks openen de app:** zet `APPLE_TEAM_ID` en `ANDROID_CERT_SHA256` op de Cloudflare Worker `vibin`.
- Google vraagt bij een nieuw persoonlijk account eerst een test met **12 mensen gedurende 14 dagen**.

## Let op bij Apple

Apple weigert soms apps die "alleen een website" zijn (regel 4.2). De meldingen, delen en links helpen daartegen,
maar er is geen garantie.

Winkelteksten: `store/winkelteksten.md` (Nederlands, Apple en Google) en `store/play-listing.md` (Engels).
