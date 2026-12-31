# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v2.0.4](https://github.com/slavikdenis/vape-timer/compare/v2.0.3...v2.0.4) - 2026-12-31

### Changed

- The aurora is back to the soft round lights of v2.0.2.

## [v2.0.3](https://github.com/slavikdenis/vape-timer/compare/v2.0.2...v2.0.3) - 2026-12-31

### Changed

- The aurora is made of soft blobs that stretch, run into each other and part again, instead of separate round
  lights. It fills the whole screen, without black gaps between the colours.

## [v2.0.2](https://github.com/slavikdenis/vape-timer/compare/v2.0.1...v2.0.2) - 2026-12-31

### Changed

- The icon in the ring fades into the next one when the timer starts, pauses or changes phase. With reduced
  motion it fades without moving.
- The icons are slightly see-through, so they sit softer against the ring.

## [v2.0.1](https://github.com/slavikdenis/vape-timer/compare/36d98d4...d64bb6e) - 2026-12-31

### Changed

- A new app icon in the style of version 2, also in 512 px and in a form Android can cut to its own shape.

## [v2.0.0](https://github.com/slavikdenis/vape-timer/compare/510e9aa...36d98d4) - 2026-12-31

### Added

- A new design: one ring that drains in every phase, an icon for the phase, and everything else kept quiet.
- Profiles: presets for a session in steps (180°, 190°, 205°), and your own with a name, times and temperature.
  They can be exported and imported as text. Times changed in version 1 come back as a profile.
- Moving backgrounds: Aurora, Embers, Waves, or none.
- About: what the timer is for and how it works.
- Settings say so when the browser cannot vibrate or keep the screen on.
- Visits are counted anonymously with Vercel Web Analytics, without cookies.

### Fixed

- Offline mode works again: the service worker listed a file that did not exist, so it never installed.
- The timer follows the clock, so it no longer runs late on slow devices.
- Auto Stop vibrates when it ends a session, and respects the vibration setting.

### Changed

- The heating and inhale times moved from settings into profiles.
- Settings and the other panels open as a bottom sheet on narrow screens, which a swipe down closes, and as a
  centered modal on wide ones.
- Auto Stop changes in steps of 30 seconds instead of 5.
- A new version is offered in a message inside the app, and never while a session is running.
- Rebuilt on Vite, React 19 and Tailwind CSS instead of Next.js and Chakra UI. Saved settings carry over.

## [v1.4.0](https://github.com/slavikdenis/vape-timer/compare/v1.1.0...510e9aa) - 2025-03-10

### Merged

- chore: update dependencies & yarn [`#97`](https://github.com/slavikdenis/vape-timer/pull/97)
- chore: update dependencies [`#91`](https://github.com/slavikdenis/vape-timer/pull/91)
- chore: update deps [`#88`](https://github.com/slavikdenis/vape-timer/pull/88)
- fix: upgrade framer-motion from 10.16.16 to 10.17.9 [`#85`](https://github.com/slavikdenis/vape-timer/pull/85)
- fix: upgrade @emotion/react from 11.11.1 to 11.11.3 [`#84`](https://github.com/slavikdenis/vape-timer/pull/84)
- fix: upgrade next from 14.0.3 to 14.0.4 [`#83`](https://github.com/slavikdenis/vape-timer/pull/83)
- fix: upgrade framer-motion from 10.16.9 to 10.16.10 [`#82`](https://github.com/slavikdenis/vape-timer/pull/82)
- chore: update deps [`#81`](https://github.com/slavikdenis/vape-timer/pull/81)
- fix: upgrade @ducanh2912/next-pwa from 9.7.1 to 9.7.2 [`#80`](https://github.com/slavikdenis/vape-timer/pull/80)
- fix: upgrade next from 13.5.4 to 13.5.5 [`#79`](https://github.com/slavikdenis/vape-timer/pull/79)
- chore: dependencies upgrade [`#78`](https://github.com/slavikdenis/vape-timer/pull/78)
- fix: upgrade @chakra-ui/theme-tools from 2.0.18 to 2.1.0 [`#76`](https://github.com/slavikdenis/vape-timer/pull/76)
- fix: upgrade @chakra-ui/icons from 2.0.19 to 2.1.0 [`#75`](https://github.com/slavikdenis/vape-timer/pull/75)
- fix: upgrade next from 13.4.7 to 13.4.8 [`#74`](https://github.com/slavikdenis/vape-timer/pull/74)
- fix: upgrade framer-motion from 10.12.17 to 10.12.18 [`#73`](https://github.com/slavikdenis/vape-timer/pull/73)
- fix: upgrade @ducanh2912/next-pwa from 9.0.1 to 9.1.1 [`#72`](https://github.com/slavikdenis/vape-timer/pull/72)
- fix: wake lock relock [`#70`](https://github.com/slavikdenis/vape-timer/pull/70)
- chore: update 1.2.0 [`#69`](https://github.com/slavikdenis/vape-timer/pull/69)
- feat: migrate from 'next-pwa' to '@ducanh2912/next-pwa' [`#68`](https://github.com/slavikdenis/vape-timer/pull/68)
- feat: version and github link in settings [`#67`](https://github.com/slavikdenis/vape-timer/pull/67)

### Commits

- chore: next minor [`7b30b5f`](https://github.com/slavikdenis/vape-timer/commit/7b30b5f2e36eb69cd308773877acfb8b2a9a2809)
- fix: dep arrays [`040fd65`](https://github.com/slavikdenis/vape-timer/commit/040fd654cac2abe3a4284e7c39d536cd223a2c21)
- chore: update README and add demo showcase [`1639777`](https://github.com/slavikdenis/vape-timer/commit/1639777a63b996e7eb20c1a973c4e10fcb6a2eae)
- Revert "Update to 1.2.0 (minor)" [`e81f4a7`](https://github.com/slavikdenis/vape-timer/commit/e81f4a73c393a2190800a44b088af666b753701a)
- Update to 1.2.0 (minor) [`3d4f8f5`](https://github.com/slavikdenis/vape-timer/commit/3d4f8f5bd0fc86d648f412356a4acdaebbb9274a)
- fix: await test [`3604f04`](https://github.com/slavikdenis/vape-timer/commit/3604f04ace5a00cfd78bb2482499e387b5f7ea96)
- fix: oops [`b9d807a`](https://github.com/slavikdenis/vape-timer/commit/b9d807a28d88ac6e713b389b0ade44bba91a8926)
- chore: use relative link to demo showcase [`2f73677`](https://github.com/slavikdenis/vape-timer/commit/2f7367711612e49835cf2e9cea1c497b47f4af72)

## [v1.1.0](https://github.com/slavikdenis/vape-timer/compare/v1.0.0...v1.1.0) - 2023-06-18

### Merged

- feat: auto changelog / CI previous job cancellation / deps update [`#66`](https://github.com/slavikdenis/vape-timer/pull/66)

### Commits

- feat: version and github link in settings [`d374c51`](https://github.com/slavikdenis/vape-timer/commit/d374c513d6b98ea5bcd5d4cac0e5f427772bc801)
- Update to 1.1.0 (minor) [`f911613`](https://github.com/slavikdenis/vape-timer/commit/f911613589af10830335a2e5accb9fc09094b293)

## v1.0.0 - 2023-06-18

### Merged

- feat: settings e2e tests + alert on paused timer [`#65`](https://github.com/slavikdenis/vape-timer/pull/65)
- Update actions/setup-node [`#64`](https://github.com/slavikdenis/vape-timer/pull/64)
- feat: vibration patterns [`#63`](https://github.com/slavikdenis/vape-timer/pull/63)
- chore: update deps, linters & CI configs [`#62`](https://github.com/slavikdenis/vape-timer/pull/62)
- fix: upgrade @chakra-ui/icons from 2.0.17 to 2.0.18 [`#60`](https://github.com/slavikdenis/vape-timer/pull/60)
- fix: upgrade next from 13.1.6 to 13.2.1 [`#59`](https://github.com/slavikdenis/vape-timer/pull/59)
- fix: upgrade @emotion/react from 11.10.5 to 11.10.6 [`#58`](https://github.com/slavikdenis/vape-timer/pull/58)
- fix: upgrade @emotion/styled from 11.10.5 to 11.10.6 [`#57`](https://github.com/slavikdenis/vape-timer/pull/57)
- fix: upgrade @chakra-ui/react from 2.4.9 to 2.5.0 [`#56`](https://github.com/slavikdenis/vape-timer/pull/56)
- fix: upgrade next from 13.1.2 to 13.1.3 [`#55`](https://github.com/slavikdenis/vape-timer/pull/55)
- fix: upgrade @chakra-ui/theme-tools from 2.0.16 to 2.0.17 [`#53`](https://github.com/slavikdenis/vape-timer/pull/53)
- fix: upgrade @chakra-ui/icons from 2.0.16 to 2.0.17 [`#54`](https://github.com/slavikdenis/vape-timer/pull/54)
- chore: upgrade dependencies [`#48`](https://github.com/slavikdenis/vape-timer/pull/48)
- fix: upgrade @chakra-ui/theme-tools from 2.0.0 to 2.0.1 [`#44`](https://github.com/slavikdenis/vape-timer/pull/44)
- fix: upgrade @chakra-ui/icons from 2.0.0 to 2.0.1 [`#43`](https://github.com/slavikdenis/vape-timer/pull/43)
- fix: upgrade framer-motion from 6.2.8 to 6.2.9 [`#42`](https://github.com/slavikdenis/vape-timer/pull/42)
- fix: upgrade next from 12.1.0 to 12.1.1 [`#41`](https://github.com/slavikdenis/vape-timer/pull/41)
- fix: upgrade @emotion/react from 11.8.1 to 11.8.2 [`#40`](https://github.com/slavikdenis/vape-timer/pull/40)
- fix: upgrade next-pwa from 5.4.4 to 5.4.5 [`#39`](https://github.com/slavikdenis/vape-timer/pull/39)
- fix: upgrade @chakra-ui/react from 1.8.5 to 1.8.6 [`#38`](https://github.com/slavikdenis/vape-timer/pull/38)
- fix: package.json & yarn.lock to reduce vulnerabilities [`#37`](https://github.com/slavikdenis/vape-timer/pull/37)
- fix: upgrade framer-motion from 5.5.5 to 5.5.6 [`#35`](https://github.com/slavikdenis/vape-timer/pull/35)
- fix: package.json & yarn.lock to reduce vulnerabilities [`#34`](https://github.com/slavikdenis/vape-timer/pull/34)
- fix: upgrade @chakra-ui/react from 1.7.3 to 1.7.4 [`#33`](https://github.com/slavikdenis/vape-timer/pull/33)
- fix: package.json & yarn.lock to reduce vulnerabilities [`#36`](https://github.com/slavikdenis/vape-timer/pull/36)
- fix: upgrade @chakra-ui/icons from 1.1.1 to 1.1.2 [`#32`](https://github.com/slavikdenis/vape-timer/pull/32)
- Fix auto-stop bug #30 [`#31`](https://github.com/slavikdenis/vape-timer/pull/31)
- Disable dynamic imports [`#29`](https://github.com/slavikdenis/vape-timer/pull/29)
- Add e2e testing [`#28`](https://github.com/slavikdenis/vape-timer/pull/28)
- fix: package.json & yarn.lock to reduce vulnerabilities [`#26`](https://github.com/slavikdenis/vape-timer/pull/26)
- Add unit tests [`#25`](https://github.com/slavikdenis/vape-timer/pull/25)
- Make app into PWA [`#6`](https://github.com/slavikdenis/vape-timer/pull/6)
- [Snyk] Upgrade @chakra-ui/react from 1.1.4 to 1.1.5 [`#7`](https://github.com/slavikdenis/vape-timer/pull/7)
- [Snyk] Upgrade @emotion/react from 11.1.2 to 11.1.3 [`#2`](https://github.com/slavikdenis/vape-timer/pull/2)
- [Snyk] Upgrade framer-motion from 3.0.0 to 3.1.1 [`#1`](https://github.com/slavikdenis/vape-timer/pull/1)

### Commits

- chore: update dependencies [`cf4087f`](https://github.com/slavikdenis/vape-timer/commit/cf4087f63635ca4646b1c56e81d27fbd45540c42)
- Initialize project with nextjs [`5571f0e`](https://github.com/slavikdenis/vape-timer/commit/5571f0e1440de461ed4b0e614e504f4d68fc1cc0)
- Updated deps and configs [`89a339a`](https://github.com/slavikdenis/vape-timer/commit/89a339afa91cb711f2e375bdfe28d5acabb0f924)
- Update dependencies [`37f0d4b`](https://github.com/slavikdenis/vape-timer/commit/37f0d4b5c6113300305fbd442e468ca81eb6cad4)
- Update [`004b88d`](https://github.com/slavikdenis/vape-timer/commit/004b88ddd01a3a74d699985aa79aea99f23b7bac)
- Update deps [`056d36d`](https://github.com/slavikdenis/vape-timer/commit/056d36df62d32aea568da228a513ef063a3036ae)
- chore: update deps [`893feed`](https://github.com/slavikdenis/vape-timer/commit/893feed1c5259356b127e3b9b8e25c5e2d7c151f)
- Updated deps [`730133f`](https://github.com/slavikdenis/vape-timer/commit/730133f5ac13c5ce8215ab10e545a0d6d6b3a46a)
- Updated deps [`0557f20`](https://github.com/slavikdenis/vape-timer/commit/0557f208a1b2efcab5991eec1c2b32e7ff87101d)
- Added eslint, prettier, ts [`738d4b7`](https://github.com/slavikdenis/vape-timer/commit/738d4b74f0b6a99b1340c570a7b954afab915398)
- Updated deps [`e1b48fd`](https://github.com/slavikdenis/vape-timer/commit/e1b48fd420ae977387a1cd9f6bf3d8560c826ae3)
- Move settings to drawer [`8b6a61a`](https://github.com/slavikdenis/vape-timer/commit/8b6a61a72f88bdf5560cc396af4ee3d0eb115d76)
- Added chakra-ui [`5191e73`](https://github.com/slavikdenis/vape-timer/commit/5191e732402ee228c97052ffb161e733512cf780)
- fix: upgrade @chakra-ui/react from 1.1.4 to 1.1.5 [`9a06c86`](https://github.com/slavikdenis/vape-timer/commit/9a06c86230e22a5c8d35425ed55e154825feb9d5)
- Updated deps [`f28b168`](https://github.com/slavikdenis/vape-timer/commit/f28b168a03e8ff07c1cce7cfa5d1445b5f24d4ed)
- Refactor settings into separated components [`278c11d`](https://github.com/slavikdenis/vape-timer/commit/278c11dc66a82b5fadfe59e6f69b9e5a23cdbd43)
- Separated timer as component from index page [`19ce596`](https://github.com/slavikdenis/vape-timer/commit/19ce596454354e186cfd3f11123244be891941a8)
- feat: autochangelog + update deps [`1068796`](https://github.com/slavikdenis/vape-timer/commit/106879633b71d07cedb9105df8a869e20c03c43e)
- Updated deps [`969ca3d`](https://github.com/slavikdenis/vape-timer/commit/969ca3d08bcab360118b1ff612c10e35cede939b)
- Update deps & prettify [`d99e398`](https://github.com/slavikdenis/vape-timer/commit/d99e398bf6c3ccb78345c5dc360cd794b31a42ed)
- Add Auto Stop feature [`4a65259`](https://github.com/slavikdenis/vape-timer/commit/4a6525943fb45681b4df75d0827c05a1794fb5df)
- Update eslint with next lint [`c38b357`](https://github.com/slavikdenis/vape-timer/commit/c38b357bd650ee13e3d654a3a97554e30fecce5f)
- Updated deps [`ccaf10f`](https://github.com/slavikdenis/vape-timer/commit/ccaf10fab0ead3f66de5ad7634c33e9a419436f3)
- Added basic timer with constant times [`ae2e39a`](https://github.com/slavikdenis/vape-timer/commit/ae2e39a81327967715f0b82e6e732e068263a800)
- Setup emotion [`ed84ec8`](https://github.com/slavikdenis/vape-timer/commit/ed84ec8180505df8315079603c368b9842542a37)
- Update deps [`c4494d0`](https://github.com/slavikdenis/vape-timer/commit/c4494d09355d2f54c87227d4b5d0699c744c56ae)
- Added settings page [`1d8cd70`](https://github.com/slavikdenis/vape-timer/commit/1d8cd70c03270742c8881cc0734d41f22b35d392)
- Removed unused code from example [`e288b25`](https://github.com/slavikdenis/vape-timer/commit/e288b25d2cceccefdc266ebb39b059f56c9171ce)
- Added fade animations and timers info [`3c3a158`](https://github.com/slavikdenis/vape-timer/commit/3c3a158ceadbd15346752cad31f2ad0dedffc2ef)
- Run linters [`491cc7f`](https://github.com/slavikdenis/vape-timer/commit/491cc7feace4a49c7bdce9ff5de70c28106764b8)
- Updated dependencies [`8a4955d`](https://github.com/slavikdenis/vape-timer/commit/8a4955d5e3101124d5be00d995c423e211054a65)
- Use settings on timer [`c24ba70`](https://github.com/slavikdenis/vape-timer/commit/c24ba702be874b05ff691a52f0c8a7da2df50b86)
- Update deps [`e8c779f`](https://github.com/slavikdenis/vape-timer/commit/e8c779f7c93e72414549cf7d1fea46792dcafb3b)
- Update to 1.0.0 (major) [`e055fd2`](https://github.com/slavikdenis/vape-timer/commit/e055fd26b112f75601888ede5dbbb7deb1e48121)
- Use timer context [`fa54aa9`](https://github.com/slavikdenis/vape-timer/commit/fa54aa961bc9d6dc045e1736d3806e9a2790b59d)
- Added screen wake lock API [`d8d2205`](https://github.com/slavikdenis/vape-timer/commit/d8d22053b7955723b931b562b50e5160133c47c6)
- Create timer context [`be51659`](https://github.com/slavikdenis/vape-timer/commit/be516592c5c90633e76f80bc85831113415e7905)
- Fixed lint script for macos and updated deps [`75d2b56`](https://github.com/slavikdenis/vape-timer/commit/75d2b564ce66c3f1f65cdeedd5b3fc11c5878d5e)
- Added settings context [`8a32938`](https://github.com/slavikdenis/vape-timer/commit/8a32938ceac55b4ad7f41ab9b0231dfce30b5d3a)
- Added Icon components [`fc61291`](https://github.com/slavikdenis/vape-timer/commit/fc61291dff4d83fceacbaa56084b48571fa60a87)
- Add alert when timer is running and user is trying to change them in settings [`aa068e4`](https://github.com/slavikdenis/vape-timer/commit/aa068e4ad7ac669c54c5997707b609abb38cfcc3)
- Timer - added temp debug modal and android full height fix [`0ec6bbf`](https://github.com/slavikdenis/vape-timer/commit/0ec6bbfa0bbf866a28cab536b4495a7bba1b5cf1)
- Added Circle Progress component [`ac2bfd6`](https://github.com/slavikdenis/vape-timer/commit/ac2bfd671d2c025f572976f44c3003ca3eb34dae)
- Use memo on components [`49a7d90`](https://github.com/slavikdenis/vape-timer/commit/49a7d90f38592205c9e4b256d62e041c26763d47)
- Added Button component [`0162f53`](https://github.com/slavikdenis/vape-timer/commit/0162f53268677e6e3f11b1f8b3dd1105be477af8)
- Remove debug modal [`2284577`](https://github.com/slavikdenis/vape-timer/commit/22845775f1cc9aca231120954dc5ad9f2a0056ed)
- Add README [`8f31f84`](https://github.com/slavikdenis/vape-timer/commit/8f31f8479da5a33773a70c03bd66b8b41066b98b)
- Fix timer slowing down on tab inactive [`1ce3109`](https://github.com/slavikdenis/vape-timer/commit/1ce310949811493187adb1a2ce1bc817da546598)
- Added theme to chakra ui [`62d5a6b`](https://github.com/slavikdenis/vape-timer/commit/62d5a6bb83c2c1b7b9ccef8adb774d2a2e4037de)
- Updated framer-motion lib [`a0dd2c3`](https://github.com/slavikdenis/vape-timer/commit/a0dd2c38843b684c068cbc598a2b606a94ccacea)
- Added Global styles and animations [`f0b6221`](https://github.com/slavikdenis/vape-timer/commit/f0b6221afc2c0c4ee70dfdb8df86876e5acf6079)
- fix: upgrade framer-motion from 3.0.0 to 3.1.1 [`78fb38a`](https://github.com/slavikdenis/vape-timer/commit/78fb38a6d9e50c6635d7a5746a2125090c1d91cb)
- Reset only timers on settings [`7e99f70`](https://github.com/slavikdenis/vape-timer/commit/7e99f70c257f601ed17f3fd447ac0e00090196cb)
- Added Circle Button component [`834537d`](https://github.com/slavikdenis/vape-timer/commit/834537d341a81074144147caa99c4a712f62e4ab)
- Added local storage utils [`6f7735f`](https://github.com/slavikdenis/vape-timer/commit/6f7735f35b8b4cf949a049129bd21785e3b1a167)
- Fix features being false disabled & update deps [`9a9956c`](https://github.com/slavikdenis/vape-timer/commit/9a9956c802060c1885ca36975600df4ec8969c30)
- Force dark color mode (for now) [`808d4a4`](https://github.com/slavikdenis/vape-timer/commit/808d4a456ebc0d018a038ab43e2d38486a5c9329)
- Better session data styling [`30cb158`](https://github.com/slavikdenis/vape-timer/commit/30cb158db7b8c976abe9925d753ab3a39a48d0b0)
- Add Vibrate API [`db82098`](https://github.com/slavikdenis/vape-timer/commit/db8209832e04cdb7f2e8348792b21a5d91f38d4b)
- Add CI [`798c18d`](https://github.com/slavikdenis/vape-timer/commit/798c18dc82b635dc25ac72486dc1cc8eb092edd2)
- Button component uses theme [`4a587fd`](https://github.com/slavikdenis/vape-timer/commit/4a587fd86052e8b3a03a2e1d24a4c00113be70c4)
- Add offline page [`cd05ed2`](https://github.com/slavikdenis/vape-timer/commit/cd05ed2eb884771908fdb263ee832deb608c751a)
- Better setting action buttons placement [`37d5d4a`](https://github.com/slavikdenis/vape-timer/commit/37d5d4a5ba2bb53bd3eed1c8609c155568ed218e)
- MOB: added landscape responsive style [`413cf06`](https://github.com/slavikdenis/vape-timer/commit/413cf0654cf10cd97b2f40bd76a0c18044bf2767)
- Add isNumber util fun [`9c22e8d`](https://github.com/slavikdenis/vape-timer/commit/9c22e8de6e86db595c8bc159187832816af65b03)
- Added more timer util functions [`525bcb7`](https://github.com/slavikdenis/vape-timer/commit/525bcb71f7d736797617cad7d2ade30bb58d8023)
- fix: prop name changes after deps update [`52d3430`](https://github.com/slavikdenis/vape-timer/commit/52d3430a5ce61e34764827fc79391b426ad66fd3)
- Add getSecondsFromDuration func [`005117f`](https://github.com/slavikdenis/vape-timer/commit/005117fc38cc3aa477d1d5ebaa3f59550829562e)
- Add Button full width variant [`580976e`](https://github.com/slavikdenis/vape-timer/commit/580976e300f04c86ecb3e9d25c645ba751e3f85e)
- Added 'areSettingsDefault' to settings context [`c8d189a`](https://github.com/slavikdenis/vape-timer/commit/c8d189ae257d5646b368f871fef80488815c5796)
- Reset timer on settings open [`8a532bf`](https://github.com/slavikdenis/vape-timer/commit/8a532bfcd38cbcbdf79062dc6d32a4ce25c3be21)
- Initial commit [`792dc03`](https://github.com/slavikdenis/vape-timer/commit/792dc0333273f6898f7387b76d09c14676b494a8)
- fix: upgrade @emotion/react from 11.1.2 to 11.1.3 [`5b488aa`](https://github.com/slavikdenis/vape-timer/commit/5b488aa4a634d62435ca0afc1de95a437ccff32a)
- Added minimal variant to button [`d9240f9`](https://github.com/slavikdenis/vape-timer/commit/d9240f9e2fa22c269c1d1623a1845a2883a16673)
- Setup nextjs document with chakra ui [`a194567`](https://github.com/slavikdenis/vape-timer/commit/a1945677cf2d91358dab698b4e9482f862b23feb)
- Updated deps [`dd320e0`](https://github.com/slavikdenis/vape-timer/commit/dd320e0779611b7c730e2c448ff98c4d9e001308)
- Prompt when user is leaving and timer is running [`c94b502`](https://github.com/slavikdenis/vape-timer/commit/c94b502ad913a9a9fb9618599bfd9e7029889d8c)
- Added Info icon [`b7a027c`](https://github.com/slavikdenis/vape-timer/commit/b7a027ca781f54504fe495360a07f1b369a108a6)
- Use global styles and normalizecss [`2af6341`](https://github.com/slavikdenis/vape-timer/commit/2af634146da613f3f879644183ed0aa73b940db5)
- Removed unused container component [`dae28bb`](https://github.com/slavikdenis/vape-timer/commit/dae28bb21aa20ca69fa43e64d58f8b10b5a455a8)
- Added Button disabled styles [`acdb7a4`](https://github.com/slavikdenis/vape-timer/commit/acdb7a473fa719289db909fc1d4f0d39f2d61a8c)
- Added Container component [`97e484b`](https://github.com/slavikdenis/vape-timer/commit/97e484b8d828cdd60ab01ab64cf8d0e3f27a9787)
- Added colors from there to circle button [`10c69f8`](https://github.com/slavikdenis/vape-timer/commit/10c69f8e99701496980e251245eac86b84965b6a)
- Wrap app with chakra ui provider [`22b0176`](https://github.com/slavikdenis/vape-timer/commit/22b0176e483cfec5bd9bd38c36c4528cb1bec72c)
- feat: cancel previous CI jobs when new is created [`83f719c`](https://github.com/slavikdenis/vape-timer/commit/83f719c369585c7fb02fa82e7c8eb24018f2f93f)
- Added absolute center component [`3d8cfa7`](https://github.com/slavikdenis/vape-timer/commit/3d8cfa7746f8fc6a434aeeaf533cc2b04982970b)
- Add 's' postfix to Timer field [`1ed4692`](https://github.com/slavikdenis/vape-timer/commit/1ed46927fd4d62b6d4c73a580fb11826d3b83985)
- Changes in manifest.json [`e09ff95`](https://github.com/slavikdenis/vape-timer/commit/e09ff9553aa535cbe31ba87fcb6e99007c93fdee)
- Better android chrome full height page fix [`a8f174a`](https://github.com/slavikdenis/vape-timer/commit/a8f174a5f2c696a8c6a567494cbf08ddc64bdf4d)
- Change switch on color [`a291a33`](https://github.com/slavikdenis/vape-timer/commit/a291a338f28b1d4c70eb8b4278582dc044d8e6f3)
- Updated README [`d31b541`](https://github.com/slavikdenis/vape-timer/commit/d31b5415b75b3ebe8b718b63eb2119aa1b45940f)
- Fixed screen wake lock hook [`44a404c`](https://github.com/slavikdenis/vape-timer/commit/44a404cabc8490a8d14ccd4edd727c80ff59b7e9)
- Updated README's Roadmap [`e770d6a`](https://github.com/slavikdenis/vape-timer/commit/e770d6a002b566bee8726a869c27c5356ce2c92d)
- fix: auto timer actions order [`25cb098`](https://github.com/slavikdenis/vape-timer/commit/25cb09880d4c884090abf716d0c7888cd3415b9a)
- fix: setup engines in project.json [`93cecad`](https://github.com/slavikdenis/vape-timer/commit/93cecad538ebe8da0f7a020701cd8c935da5af98)
- Update README.md [`4f0952a`](https://github.com/slavikdenis/vape-timer/commit/4f0952ace9cf7172603bf9f698511356e62db912)
- Add yarn install caching [`b03fec7`](https://github.com/slavikdenis/vape-timer/commit/b03fec79da3e2fcbedb100b0b8dbbf001e49ff44)
- Possible fix for screen lock [`4189c30`](https://github.com/slavikdenis/vape-timer/commit/4189c30777874636c26963f87fdf06d83031a548)
- Make device vibration longer [`63e5056`](https://github.com/slavikdenis/vape-timer/commit/63e5056430d03043db95bab7500029c4e1f68fd1)
- Update README.md [`5719017`](https://github.com/slavikdenis/vape-timer/commit/5719017a8d8a2c28a2d8915ea1911158f81b5255)
- Fixed disabled button style (cursor) [`ebd301e`](https://github.com/slavikdenis/vape-timer/commit/ebd301ee7a36979d5ec5198d4febba0a27d9630b)
