<div align="center">

<img src="assets/nestjs-mark.png" alt="NestJS Docs logo" width="96" />

# NestJS Docs

**Learn. Build. Grow.** — The complete official NestJS documentation, offline on your phone.

[![CI](https://github.com/yared2124/nestjs-docs/actions/workflows/ci.yml/badge.svg)](https://github.com/yared2124/nestjs-docs/actions/workflows/ci.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Offline First](https://img.shields.io/badge/Offline-Ready-E0234E)

</div>

## Download

Want to try the app? Get it from Telegram:

[![Download on Telegram](https://img.shields.io/badge/Download-Telegram-26A5E4?logo=telegram&logoColor=white&style=for-the-badge)](https://t.me/Techyada21/275)

## Screenshots

<div align="center">
  <img src="assets/screenshots/splash.jpg" alt="Splash screen" width="230" />
  <img src="assets/screenshots/home.jpg" alt="Home screen" width="230" />
  <img src="assets/screenshots/documentation.jpg" alt="Documentation sections" width="230" />
</div>

<p align="center"><sub>Splash · Home · Documentation sections</sub></p>

<p align="center">
  <a href="#download">Download</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#overview">Overview</a> ·
  <a href="#documentation-topics">Topics</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#troubleshooting">Troubleshooting</a>
</p>

## Overview

NestJS Docs is an offline-first mobile reference app for learning and looking up
NestJS concepts. It is built with React Native and Expo and is designed for
reading concise explanations, practical examples, and code snippets on a phone.

The app is a learning companion, not a NestJS project generator or a server. It
does not run NestJS applications. Its documentation is packaged with the app, so
you can browse and search the included content without an internet connection
after installation.

## What the app includes

- **A topic-based documentation library** with short explanations, checklists,
  lists, and TypeScript code samples.
- **Official diagrams and illustrations** bundled with the documentation for
  offline reading.
- **Search across the bundled content**, including page titles, summaries,
  examples, and other page text.
- **Bookmarks** to save useful pages and return to them later.
- **Reading controls**, including adjustable text size and previous/next page
  navigation.
- **Dark and light themes** for different reading environments.
- **Local preferences**: theme, text size, and bookmarks are saved on the
  device using AsyncStorage.
- **An offline-first experience**: there is no documentation server or
  account/login requirement.

## Documentation topics

The app bundles the official NestJS documentation based on the source
repository's current navigation and chapters.

| Section | Topics & Coverage |
| --- | --- |
| Introduction | Overview, getting started, and introduction |
| Overview | First steps, controllers, providers, modules, middleware, exception filters, pipes, guards, interceptors, custom decorators |
| Fundamentals | Custom providers, async providers, dynamic modules, injection scopes, circular dependency, module ref, lazy-loading, execution context, lifecycle events, discovery, testing |
| Application | Configuration, validation, serialization, logging, events, task scheduling, queues, HTTP client, i18n, mail, file storage |
| Data | Overview, TypeORM, Drizzle, MongoDB, Prisma, MikroORM, Sequelize, Caching |
| Security | Authentication, authorization, encryption/hashing, security headers (Helmet), CORS, CSRF protection, rate limiting |
| HTTP | Versioning, cookies, sessions, file upload/streaming, compression, Server-Sent Events, MVC, adapters, webhooks |
| Observability | Overview, SDK, manual instrumentation, distributed tracing, error monitoring, dashboard, MCP server, OpenTelemetry |
| Reliability | Resilience, idempotency keys, transactional outbox, durable workflows, distributed locks, health checks (Terminus) |
| GraphQL | Quick start, resolvers, mutations, subscriptions, scalars, directives, interfaces, unions/enums, field middleware, mapped types, plugins, federation |
| WebSockets | Gateways, exception filters, pipes, guards, interceptors, adapters |
| MCP | Model Context Protocol server integration |
| AI | AI integrations and related packages |
| Microservices | Redis, MQTT, NATS, RabbitMQ, Kafka, gRPC, custom transporters, exception filters, pipes, guards, interceptors |
| Deployment | Production deployment recommendations and environments |
| Standalone apps | Running standalone background applications |
| CLI | Overview, workspaces, libraries, usage, scripts |
| OpenAPI | Swagger setup, types/parameters, operations, security, mapped types, decorators, CLI plugin |
| Recipes | REPL, CRUD generator, SWC, Passport, hot reload, router module, CQRS, serve-static, Commander, async local storage |
| FAQ | Serverless, HTTP adapters, keep-alive, global prefix, raw body, hybrid apps, HTTPS, lifecycle, errors |
| Devtools | Devtools overview and CI/CD integration |
| Migration guide | Version migration instructions |
| Discover | Companies using NestJS and ecosystem |
| Support | Community and official support resources |

All content is bundled locally into the application, enabling 100% offline access without needing an internet connection.

## Requirements

- Node.js **22.13 or newer in the 22.x line**, **24.3 or newer in the 24.x
  line**, or **26.x / 27.x or newer**. These versions satisfy the Expo SDK used
  by this project.
- npm, which is included with Node.js.
- Expo Go on a physical device, or an Android emulator / iOS simulator.
- For an iOS simulator, a Mac with Xcode is required.

When using Expo Go, install a version compatible with **Expo SDK 58**. Expo Go
versions and SDK support change over time; if Expo Go reports an SDK mismatch,
update Expo Go or use the development build appropriate to your project.

## Getting started

Clone or download the repository, then install the dependencies from the
repository root:

```bash
npm ci
```

Start the Expo development server:

```bash
npm start
```

Then:

1. Open Expo Go on your Android or iOS device and scan the QR code shown in the
   terminal or browser.
2. Alternatively, press `a` to open an Android emulator or `i` to open an iOS
   simulator from the Expo terminal.
3. Keep the development server running while using the app. Your phone and
   computer generally need to be on the same local network.

Platform-specific start commands are also available:

```bash
npm run android
npm run ios
```

## Development commands

```bash
npm start                # Start the Expo development server
npm run android          # Start Expo and target Android
npm run ios              # Start Expo and target iOS
npm run typecheck        # Run the TypeScript compiler without emitting files
npm run docs:sync        # Fetch and synchronize documentation from official NestJS repo
npx expo install --check  # Check installed packages against the Expo SDK
```

To restart Metro with its cache cleared:

```bash
npx expo start --clear
```

## Using the app

The bottom tab bar provides four main areas:

- **Home** links to popular pages and common documentation sections. The theme
  can also be toggled from the home header.
- **Search** filters the bundled documentation as you type. Selecting a result
  opens its reading page.
- **Bookmarks** lists pages saved from the reader. Tap the bookmark icon in a
  reading page to add or remove that page.
- **More** contains settings such as theme, text size, and clearing saved
  bookmarks.

The Documentation list and section pages provide another way to browse topics.
Inside a reading page, use the header controls to bookmark the page or change
text size, and the buttons at the bottom to move between pages.

## Adding or editing documentation

Documentation content is generated into
[`src/data/official-docs.json`](./src/data/official-docs.json) from the official
NestJS documentation repository. Its source commit and sync date are stored in
[`src/data/official-docs-meta.json`](./src/data/official-docs-meta.json) and
shown on the Home screen. The content types and app data helpers live in
[`src/data/docs.ts`](./src/data/docs.ts).

Each section has an `id`, a title, a subtitle, an icon, and a `pages` array. Each
page has a unique `id`, title, summary, icon, and a list of content blocks.
Supported block types are:

| Block type | Data | Use |
| --- | --- | --- |
| `h` | `text` | A heading within a reading page |
| `p` | `text` | A paragraph |
| `list` | `items` | A bulleted list |
| `check` | `items` | A checklist |
| `code` | `code` | A code example |
| `callout` | `text` | An informational or warning note |
| `table` | `headers`, `rows` | A horizontally scrollable table |
| `image` | `src`, optional `alt` | A bundled illustration or diagram |

For example, add a page to the `pages` array of an appropriate section:

```ts
{
  id: 'custom-providers',
  title: 'Custom providers',
  summary: 'Register and inject a custom provider.',
  icon: 'construct',
  blocks: [
    { t: 'p', text: 'Providers can use values, factories, or classes.' },
    { t: 'h', text: 'Value provider' },
    { t: 'code', code: 'const token = { provide: "APP_NAME", useValue: "example" };' },
  ],
}
```

Use unique, stable page IDs: bookmarks store page IDs on the device. Icons must
be names available in the Ionicons glyph map from `@expo/vector-icons`. After
editing content or code, run:

```bash
npm run typecheck
```

`npm run docs:sync` requires an internet connection and fetches the latest
navigation, chapters, and referenced images from
[`nestjs/docs.nestjs.com`](https://github.com/nestjs/docs.nestjs.com). It
updates the bundled JSON, local image assets, and source metadata together.

## Project structure

```text
App.tsx                         App providers and navigation container
app.json                        Expo app identity and platform configuration
assets/
  app-icon.png                  Launcher icon used by Android and iOS builds
  nestjs-mark.png               NestJS emblem used by the shared Logo component
  nestjs-banner.png             Banner shown in documentation reading pages
  docs/                         Generated, offline chapter illustrations
src/
  components/ui.tsx             Shared logo, headers, buttons, rows, and badges
  context/AppContext.tsx         Theme, text-size, and bookmark state
  data/docs.ts                  Documentation types and search helpers
  data/official-docs.json       Generated offline documentation
  data/official-docs-meta.json  Source version and sync date
  navigation/RootNavigator.tsx  Tab and stack navigation
  screens/                      Home, documentation, reader, search, and settings
  theme.ts                      Shared dark and light color palettes
```

The root `App.tsx` provides safe-area handling and the shared app context before
rendering the navigation tree. Screens and reusable UI components read theme,
text-size, and bookmark state from that context. Preferences are persisted
locally; documentation itself is bundled as JSON data and does not need
to be downloaded.

The launcher icon is configured in `app.json` and uses `assets/app-icon.png`.
It appears on native Android and iOS app builds; Expo Go continues to show the
Expo Go icon. Rebuild and reinstall the native app to see launcher icon changes.

## Troubleshooting

### Expo Go says the project uses an incompatible SDK

This project uses Expo SDK 58. Update Expo Go to a version that supports SDK 58.
If the device cannot run that Expo Go version, use a compatible development
build or choose an SDK supported by the device's Expo Go.

### Metro reports a package or module resolution error

Install the lockfile dependencies and restart Metro with a clean cache:

```bash
npm install
npx expo start --clear
```

Check that native package versions match the Expo SDK:

```bash
npx expo install --check
```

### The phone cannot connect to the development server

Confirm that the phone and computer are connected to the same network and that
the development server is still running. If the network blocks local device
connections, start Expo with its tunnel option:

```bash
npx expo start --tunnel
```

## Contributing

Changes to the interface, navigation, or app behavior should follow the
existing React Native and Expo patterns in the project. For changes to
documentation, update the structured content or improve the official docs sync
script, and keep page IDs stable where possible. Before submitting a change,
run the TypeScript check and, for dependency changes, verify Expo package
compatibility.

## License and attribution

Check the licenses and attribution requirements of any third-party text,
images, icons, or other assets before redistributing them. NestJS is a separate
open-source project; this app is an independent learning companion and is not
an official NestJS product.
