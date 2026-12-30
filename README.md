# Vape Timer 🍀

A minimalistic offline-first timer [Progressive web app](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps) for your vaping sessions: <https://vape-timer.vercel.app>

## Showcase

![Showcase GIF](demo/showcase.gif)

## Features

- Offline first
- Installable
- Dark mode
- Customizable
- Auto Stop timer
- Screen Wake Lock
- Vibration

## Development

React, Vite and Tailwind CSS. Needs [Bun](https://bun.sh) and Node.js, versions in `.tool-versions`.

```sh
bun install
bun run dev        # development server
bun run verify     # lint, format check, type check and unit tests; also runs before each commit
bun run test:e2e   # browser tests against a production build (first: bunx playwright install chromium firefox)
```

Vercel deploys `main`, and gives every pull request a preview.
