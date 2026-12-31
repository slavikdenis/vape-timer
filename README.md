# Vape Timer 🍀

A minimalistic offline-first timer [Progressive web app](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps) for your vaping sessions: <https://vape-timer.vercel.app>

![The timer while heating, while inhaling, and its profiles](demo/showcase.png)

## Features

- One ring per phase: orange while the material heats up, green while you inhale
- Profiles with times and temperature: presets, your own, export and import as text
- Moving backgrounds
- Auto Stop, vibration, and a screen that stays on
- Works offline and can be installed

## Development

React, Vite and Tailwind CSS. Needs [Bun](https://bun.sh) and Node.js, versions in `.tool-versions`.

```sh
bun install
bun run dev        # development server
bun run verify     # lint, format check, type check and unit tests; also runs before each commit
bun run test:e2e   # browser tests against a production build (first: bunx playwright install chromium firefox)
```

Visits to the live site are counted with Vercel Web Analytics; previews and local builds are not.

Vercel deploys `main`, and gives every pull request a preview.
