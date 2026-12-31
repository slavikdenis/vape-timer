<img src="public/icons/icon-192.png" alt="" width="96">

# Vape Timer 🍀

Keeps the rhythm of a vaping session, so you know when to wait and when to inhale without counting.

**[Open the app](https://vape-timer.vercel.app)**. It works offline and can be installed from the menu of your browser.

![The timer while heating, while inhaling, and its profiles](demo/showcase.png)

## What it does

- **One ring per phase.** The orange ring empties while the material heats up, the green one while you inhale.
  Tap the ring to start, pause and continue.
- **Profiles.** Pick a preset or save your own times and temperature. Export copies your profiles as text, to share
  them or move them to another device.
- **Hands free.** It keeps the screen on, vibrates when it is time to inhale, and can stop by itself.
- **Moving backgrounds.** Aurora, Embers, Waves, or none.

| Preset     | Temperature | Heating | Inhale |
| ---------- | ----------- | ------- | ------ |
| Classic    |             | 30 s    | 15 s   |
| First run  | 180 °C      | 30 s    | 15 s   |
| Second run | 190 °C      | 30 s    | 10 s   |
| Final run  | 205 °C      | 40 s    | 10 s   |

The temperatures follow common advice for dry herb vaporizers. The times are starting points, because every device
heats differently. The app only shows the temperature; you set it on the vaporizer.

Vibration and keeping the screen on depend on the browser. Firefox, for example, cannot vibrate.

## Privacy

No account, no cookies, no ads. Profiles and settings stay on the device. Visits to the live site are counted
anonymously with [Vercel Web Analytics](https://vercel.com/docs/analytics/privacy-policy).

## Development

React, Vite and Tailwind CSS. Needs [Bun](https://bun.sh) and Node.js; the versions are in `.tool-versions`.

```sh
bun install
bun run dev        # development server
bun run verify     # lint, format check, type check and unit tests; also runs before each commit
bun run test:e2e   # browser tests against a production build
bun run icons      # renders public/icons from the drawings in design/
```

The last two need browsers once: `bunx playwright install chromium firefox`.

| Folder           | What is in it                                             |
| ---------------- | --------------------------------------------------------- |
| `src/timer`      | The clock, the phases and the ring                        |
| `src/profiles`   | Presets, own profiles, export and import                  |
| `src/settings`   | Settings and how they are stored                          |
| `src/background` | The moving backgrounds                                    |
| `src/device`     | Screen wake lock, vibration, warning before leaving       |
| `src/ui`         | Shared parts: sheets, dialogs, icons                      |
| `e2e`            | Browser tests, run in Chromium and Firefox                |

Every pull request gets a preview from Vercel. `main` is the live site. To release, raise the
version in `package.json` and describe it in [CHANGELOG.md](CHANGELOG.md): once that is on `main` and the checks
pass, the tag and the GitHub release are made from the changelog entry.

## License

[MIT](LICENSE)
