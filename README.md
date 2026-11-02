# NestJS Docs (offline mobile app)

React Native (Expo) app that follows the supplied mockups: splash, home, documentation list,
doc reader, search, bookmarks, settings, light and dark themes.

All documentation is bundled inside the app (`src/data/docs.ts`), so it works with no network.
The Downloads tab, Downloads screen and storage/download controls from the mockups are removed,
because nothing needs to be downloaded.

## Run

```bash
npm install
npx expo start        # press a (Android), i (iOS), or scan the QR code with Expo Go
```

## Build installable apps

```bash
npm i -g eas-cli
eas build -p android --profile preview   # APK
eas build -p ios
```

## Project layout

```
App.tsx                      providers + navigation container
src/theme.ts                 dark and light palettes (accent #E0234E)
src/context/AppContext.tsx   theme, text size, bookmarks (saved on device)
src/data/docs.ts             all docs content + search function
src/navigation/              4 tabs (Home, Search, Bookmarks, More) + doc stack
src/screens/                 Splash, Home, Docs, Doc, Search, Bookmarks, Settings
src/components/ui.tsx        shared UI pieces
```

## Add or edit docs

Open `src/data/docs.ts` and add an object to a section's `pages` array.
Block types: `h` (heading), `p` (paragraph), `list`, `check`, `code`.

## Notes

- The logo is a placeholder "N" circle. Drop in your own logo asset in `src/components/ui.tsx` (`Logo`).
- Content is a compact summary written for this app. If you copy text from docs.nestjs.com, check its license first.
- Node.js 20+ is required for NestJS 11.
