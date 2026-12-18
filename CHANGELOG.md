# Changelog

## [0.5.0](https://github.com/iagoscandido/awakened-poe-trade/compare/v0.4.0...v0.5.0) (2026-12-18)


### Features

* Add useIntlSite config for non-EN players ([#1645](https://github.com/iagoscandido/awakened-poe-trade/issues/1645)) ([c0873d7](https://github.com/iagoscandido/awakened-poe-trade/commit/c0873d769d2e6f03736b9480a367ef33571376be))
* **i18n:** add Brazilian Portuguese (pt-BR) UI translation ([5a1d7c0](https://github.com/iagoscandido/awakened-poe-trade/commit/5a1d7c0397e460bde34bc198ff27634b31653dd2))
* map profiles, closes [#868](https://github.com/iagoscandido/awakened-poe-trade/issues/868) ([4fe0eef](https://github.com/iagoscandido/awakened-poe-trade/commit/4fe0eef295235530f9038c9ec17c4fe6ce89eb7e))
* OCR ([6b4473b](https://github.com/iagoscandido/awakened-poe-trade/commit/6b4473b8d9fc692ccdcfdb2e92494b671c4bb3ef))
* **poe2:** adapt parser, Trade API v2, poe.ninja and currency UI ([9ac6c39](https://github.com/iagoscandido/awakened-poe-trade/commit/9ac6c393ff249552c6f674093a6eb5d4336975ff))
* **poe2:** add dual game architecture, adapters, data and icons ([63bd432](https://github.com/iagoscandido/awakened-poe-trade/commit/63bd432980ccf04439987cd1d45f2afca475d7f5))
* **poe2:** cover all PoE 2 modifier header types and document them ([b5bc3b1](https://github.com/iagoscandido/awakened-poe-trade/commit/b5bc3b165211c455c3da346a3fae3e266b3e0c76))
* **poe2:** enable PoE 2 pseudo stat resolution and source matching ([b97b7e0](https://github.com/iagoscandido/awakened-poe-trade/commit/b97b7e0c9a1d43323df42a8e7351000aa6419031))
* **poe2:** enable weapon DPS filters and Spirit filter for PoE 2 ([7205db5](https://github.com/iagoscandido/awakened-poe-trade/commit/7205db5683b83eac4bffb0304d625c1115f0bd88))
* **poe2:** fetch poe.ninja unique stash overviews for PoE 2 ([1f91374](https://github.com/iagoscandido/awakened-poe-trade/commit/1f91374b8865e622b50db9ad3697e18a4903e24f))
* **poe2:** show all modifier tiers (P/S) and support Rune/Fractured/Crafted headers ([713855c](https://github.com/iagoscandido/awakened-poe-trade/commit/713855cc1042fc87256e8c6364e63ada387cd9d6))
* **poe2:** show hourly trade volume and liquidity tier on Currency Exchange items ([9015610](https://github.com/iagoscandido/awakened-poe-trade/commit/9015610ee0eedd76addf106fdae67cff075a00fc))
* **poe2:** show unique modifiers by default with tier and Unscalable badge ([09580d6](https://github.com/iagoscandido/awakened-poe-trade/commit/09580d62c0a33b2eacd18041e55aea9a67e261e7))
* quick toggle all keys in stash search, [#1256](https://github.com/iagoscandido/awakened-poe-trade/issues/1256) ([d1299e3](https://github.com/iagoscandido/awakened-poe-trade/commit/d1299e3c0a4e16c904f0805bcb55a1def97d65c9))
* **ui:** add configurable currency ticker overlay widget ([0e59703](https://github.com/iagoscandido/awakened-poe-trade/commit/0e59703c7fc0d72788fa13664dcf281527e332de))
* **ui:** organize General, Hotkeys and Currency Ticker settings into cards with descriptions ([38824b7](https://github.com/iagoscandido/awakened-poe-trade/commit/38824b7f3474f43027a46ca65b7b9b916ace8ad6))
* **ui:** polish PoE 2 currency icons, tables, accent and game selector ([6e977c5](https://github.com/iagoscandido/awakened-poe-trade/commit/6e977c5cf8f7265849e524d2bfe087ab5500003b))
* **ui:** redesign overlay WidgetMenu dock with PoE 2 disabled states and backlog ([390957b](https://github.com/iagoscandido/awakened-poe-trade/commit/390957b613d9bd4e3bc1e4fb74337b157c442f70))
* **ui:** redesign SettingsWindow shell with categorized sidebar, search and game switcher ([afc8001](https://github.com/iagoscandido/awakened-poe-trade/commit/afc80010ee261d43cc0b7b2f0573974d11401387))
* **ui:** show 7-day trend percentage in Currency Ticker widget ([82c25bb](https://github.com/iagoscandido/awakened-poe-trade/commit/82c25bb811436c48a0b087527cae2b2546292bc0))
* **ui:** update About screen with author info and card layout ([2b011a0](https://github.com/iagoscandido/awakened-poe-trade/commit/2b011a0e0aa69edbf89af9f7b558c2d64bf450c4))


### Bug Fixes

* **i18n:** localize dock and settings, keep only en/pt-BR, and disable PoE 2 WIP features ([d0e65ee](https://github.com/iagoscandido/awakened-poe-trade/commit/d0e65eeee98193b3403cc7db9647726201613fc0))
* **main:** restore package version 3.30.103 for GGG Cloudflare WAF compatibility ([4156835](https://github.com/iagoscandido/awakened-poe-trade/commit/4156835e15423a0ec978fcb560e18e3f49ed7e13))
* **poe2:** disable PoE 1 influence names and support only-type stat resolution ([5c2eb27](https://github.com/iagoscandido/awakened-poe-trade/commit/5c2eb27e2a673d91d716e2fb57f5aafccf62c11d))
* **poe2:** disable poeprices.info in PoE 2 settings and enable Craft of Exile in pt-BR ([7d00dd6](https://github.com/iagoscandido/awakened-poe-trade/commit/7d00dd6aabb5fdfb4fbc8e93c24424f3ec6784dc))
* **poe2:** do not sum option stats (dual Allocates) and skip PoE 1 oil decoding ([3226e11](https://github.com/iagoscandido/awakened-poe-trade/commit/3226e11b7680f2e680ae1d37114cb8008853e172))
* **poe2:** guard missing PoE 1 items/stats and add dual option stat test ([7a4b6c4](https://github.com/iagoscandido/awakened-poe-trade/commit/7a4b6c46dca40a37af1a6ac9a9916e93f8570686))
* **poe2:** include poe.ninja core.items when mapping currency names ([401d261](https://github.com/iagoscandido/awakened-poe-trade/commit/401d261583263735742d9cfecd37e63b4bd8b3f4))
* **poe2:** load poe.ninja unique stash prices and normalize primaryValue to exalted ([6eb4b5c](https://github.com/iagoscandido/awakened-poe-trade/commit/6eb4b5c33ec9bca8be422734c5c7262683a2ea7d))
* **poe2:** map { Enhancement } header to Enchant modifier and add regression test ([e8b495c](https://github.com/iagoscandido/awakened-poe-trade/commit/e8b495ce71e1d71ff5f5155262bcebb8803c9ca5))
* **poe2:** map unique baseType to variant so findPriceByQuery matches poe.ninja ([cc2e7cc](https://github.com/iagoscandido/awakened-poe-trade/commit/cc2e7cc48fd3629458f71cedccd85014bda049ed))
* **poe2:** parse Enchant Modifier headers for PoE 2 anointments ([da6467e](https://github.com/iagoscandido/awakened-poe-trade/commit/da6467ef3b983a34dce8b86a91125ddfec3c26b3))
* **poe2:** replace 404 stash overview calls with PoE 2 exchange categories ([673c477](https://github.com/iagoscandido/awakened-poe-trade/commit/673c477836ba347a26dfc74a75ea6e8946b2f3bf))
* **ui:** fix add-widget popover contrast and localize all settings card strings ([5ed52f7](https://github.com/iagoscandido/awakened-poe-trade/commit/5ed52f780912eb4d556766f60f1e0cac2b35dcb4))
* **ui:** improve contrast on PoE 2 game toggle button in General settings ([5137ede](https://github.com/iagoscandido/awakened-poe-trade/commit/5137ede7c0860621c406e02c5a0f757db85e95c0))
* **ui:** keep Currency Ticker visible on blur and track poe.ninja reactivity ([e82d878](https://github.com/iagoscandido/awakened-poe-trade/commit/e82d8786730e2fbb7f9a3a7203037cbdf7751860))
* **ui:** resolve both currencies from poe.ninja before computing ticker ratio ([66b307b](https://github.com/iagoscandido/awakened-poe-trade/commit/66b307bf5c1339833340c9613747c7287afc44fc))
* update Korean trade site host ([#1857](https://github.com/iagoscandido/awakened-poe-trade/issues/1857)) ([fa31bfb](https://github.com/iagoscandido/awakened-poe-trade/commit/fa31bfbbe99e04e386b4af2d71d633e2b6823c0f))


### Performance Improvements

* **data:** parallelize NDJSON and index fetches during Data.init ([deb186a](https://github.com/iagoscandido/awakened-poe-trade/commit/deb186a74fb615a6f28145b1f574736164ce0b91))
* **renderer:** parallelize I18n, Data and Host initialization on startup ([1369e6d](https://github.com/iagoscandido/awakened-poe-trade/commit/1369e6deb1bd32c85ee7aa6ed37dbc8023b6ba88))

## [0.4.0](https://github.com/iagoscandido/awakened-poe-trade/compare/v0.3.0...v0.4.0) (2026-12-18)


### Features

* Add useIntlSite config for non-EN players ([#1645](https://github.com/iagoscandido/awakened-poe-trade/issues/1645)) ([c0873d7](https://github.com/iagoscandido/awakened-poe-trade/commit/c0873d769d2e6f03736b9480a367ef33571376be))
* **i18n:** add Brazilian Portuguese (pt-BR) UI translation ([5a1d7c0](https://github.com/iagoscandido/awakened-poe-trade/commit/5a1d7c0397e460bde34bc198ff27634b31653dd2))
* map profiles, closes [#868](https://github.com/iagoscandido/awakened-poe-trade/issues/868) ([4fe0eef](https://github.com/iagoscandido/awakened-poe-trade/commit/4fe0eef295235530f9038c9ec17c4fe6ce89eb7e))
* OCR ([6b4473b](https://github.com/iagoscandido/awakened-poe-trade/commit/6b4473b8d9fc692ccdcfdb2e92494b671c4bb3ef))
* **poe2:** adapt parser, Trade API v2, poe.ninja and currency UI ([9ac6c39](https://github.com/iagoscandido/awakened-poe-trade/commit/9ac6c393ff249552c6f674093a6eb5d4336975ff))
* **poe2:** add dual game architecture, adapters, data and icons ([63bd432](https://github.com/iagoscandido/awakened-poe-trade/commit/63bd432980ccf04439987cd1d45f2afca475d7f5))
* **poe2:** cover all PoE 2 modifier header types and document them ([b5bc3b1](https://github.com/iagoscandido/awakened-poe-trade/commit/b5bc3b165211c455c3da346a3fae3e266b3e0c76))
* **poe2:** enable PoE 2 pseudo stat resolution and source matching ([b97b7e0](https://github.com/iagoscandido/awakened-poe-trade/commit/b97b7e0c9a1d43323df42a8e7351000aa6419031))
* **poe2:** enable weapon DPS filters and Spirit filter for PoE 2 ([7205db5](https://github.com/iagoscandido/awakened-poe-trade/commit/7205db5683b83eac4bffb0304d625c1115f0bd88))
* **poe2:** fetch poe.ninja unique stash overviews for PoE 2 ([1f91374](https://github.com/iagoscandido/awakened-poe-trade/commit/1f91374b8865e622b50db9ad3697e18a4903e24f))
* **poe2:** show all modifier tiers (P/S) and support Rune/Fractured/Crafted headers ([713855c](https://github.com/iagoscandido/awakened-poe-trade/commit/713855cc1042fc87256e8c6364e63ada387cd9d6))
* **poe2:** show hourly trade volume and liquidity tier on Currency Exchange items ([9015610](https://github.com/iagoscandido/awakened-poe-trade/commit/9015610ee0eedd76addf106fdae67cff075a00fc))
* **poe2:** show unique modifiers by default with tier and Unscalable badge ([09580d6](https://github.com/iagoscandido/awakened-poe-trade/commit/09580d62c0a33b2eacd18041e55aea9a67e261e7))
* quick toggle all keys in stash search, [#1256](https://github.com/iagoscandido/awakened-poe-trade/issues/1256) ([d1299e3](https://github.com/iagoscandido/awakened-poe-trade/commit/d1299e3c0a4e16c904f0805bcb55a1def97d65c9))
* **ui:** add configurable currency ticker overlay widget ([0e59703](https://github.com/iagoscandido/awakened-poe-trade/commit/0e59703c7fc0d72788fa13664dcf281527e332de))
* **ui:** organize General, Hotkeys and Currency Ticker settings into cards with descriptions ([38824b7](https://github.com/iagoscandido/awakened-poe-trade/commit/38824b7f3474f43027a46ca65b7b9b916ace8ad6))
* **ui:** polish PoE 2 currency icons, tables, accent and game selector ([6e977c5](https://github.com/iagoscandido/awakened-poe-trade/commit/6e977c5cf8f7265849e524d2bfe087ab5500003b))
* **ui:** redesign overlay WidgetMenu dock with PoE 2 disabled states and backlog ([390957b](https://github.com/iagoscandido/awakened-poe-trade/commit/390957b613d9bd4e3bc1e4fb74337b157c442f70))
* **ui:** redesign SettingsWindow shell with categorized sidebar, search and game switcher ([afc8001](https://github.com/iagoscandido/awakened-poe-trade/commit/afc80010ee261d43cc0b7b2f0573974d11401387))
* **ui:** show 7-day trend percentage in Currency Ticker widget ([82c25bb](https://github.com/iagoscandido/awakened-poe-trade/commit/82c25bb811436c48a0b087527cae2b2546292bc0))
* **ui:** update About screen with author info and card layout ([2b011a0](https://github.com/iagoscandido/awakened-poe-trade/commit/2b011a0e0aa69edbf89af9f7b558c2d64bf450c4))


### Bug Fixes

* **i18n:** localize dock and settings, keep only en/pt-BR, and disable PoE 2 WIP features ([d0e65ee](https://github.com/iagoscandido/awakened-poe-trade/commit/d0e65eeee98193b3403cc7db9647726201613fc0))
* **main:** restore package version 3.30.103 for GGG Cloudflare WAF compatibility ([4156835](https://github.com/iagoscandido/awakened-poe-trade/commit/4156835e15423a0ec978fcb560e18e3f49ed7e13))
* **poe2:** disable PoE 1 influence names and support only-type stat resolution ([5c2eb27](https://github.com/iagoscandido/awakened-poe-trade/commit/5c2eb27e2a673d91d716e2fb57f5aafccf62c11d))
* **poe2:** disable poeprices.info in PoE 2 settings and enable Craft of Exile in pt-BR ([7d00dd6](https://github.com/iagoscandido/awakened-poe-trade/commit/7d00dd6aabb5fdfb4fbc8e93c24424f3ec6784dc))
* **poe2:** do not sum option stats (dual Allocates) and skip PoE 1 oil decoding ([3226e11](https://github.com/iagoscandido/awakened-poe-trade/commit/3226e11b7680f2e680ae1d37114cb8008853e172))
* **poe2:** guard missing PoE 1 items/stats and add dual option stat test ([7a4b6c4](https://github.com/iagoscandido/awakened-poe-trade/commit/7a4b6c46dca40a37af1a6ac9a9916e93f8570686))
* **poe2:** include poe.ninja core.items when mapping currency names ([401d261](https://github.com/iagoscandido/awakened-poe-trade/commit/401d261583263735742d9cfecd37e63b4bd8b3f4))
* **poe2:** load poe.ninja unique stash prices and normalize primaryValue to exalted ([6eb4b5c](https://github.com/iagoscandido/awakened-poe-trade/commit/6eb4b5c33ec9bca8be422734c5c7262683a2ea7d))
* **poe2:** map { Enhancement } header to Enchant modifier and add regression test ([e8b495c](https://github.com/iagoscandido/awakened-poe-trade/commit/e8b495ce71e1d71ff5f5155262bcebb8803c9ca5))
* **poe2:** map unique baseType to variant so findPriceByQuery matches poe.ninja ([cc2e7cc](https://github.com/iagoscandido/awakened-poe-trade/commit/cc2e7cc48fd3629458f71cedccd85014bda049ed))
* **poe2:** parse Enchant Modifier headers for PoE 2 anointments ([da6467e](https://github.com/iagoscandido/awakened-poe-trade/commit/da6467ef3b983a34dce8b86a91125ddfec3c26b3))
* **poe2:** replace 404 stash overview calls with PoE 2 exchange categories ([673c477](https://github.com/iagoscandido/awakened-poe-trade/commit/673c477836ba347a26dfc74a75ea6e8946b2f3bf))
* **ui:** fix add-widget popover contrast and localize all settings card strings ([5ed52f7](https://github.com/iagoscandido/awakened-poe-trade/commit/5ed52f780912eb4d556766f60f1e0cac2b35dcb4))
* **ui:** improve contrast on PoE 2 game toggle button in General settings ([5137ede](https://github.com/iagoscandido/awakened-poe-trade/commit/5137ede7c0860621c406e02c5a0f757db85e95c0))
* **ui:** keep Currency Ticker visible on blur and track poe.ninja reactivity ([e82d878](https://github.com/iagoscandido/awakened-poe-trade/commit/e82d8786730e2fbb7f9a3a7203037cbdf7751860))
* **ui:** resolve both currencies from poe.ninja before computing ticker ratio ([66b307b](https://github.com/iagoscandido/awakened-poe-trade/commit/66b307bf5c1339833340c9613747c7287afc44fc))
* update Korean trade site host ([#1857](https://github.com/iagoscandido/awakened-poe-trade/issues/1857)) ([fa31bfb](https://github.com/iagoscandido/awakened-poe-trade/commit/fa31bfbbe99e04e386b4af2d71d633e2b6823c0f))


### Performance Improvements

* **data:** parallelize NDJSON and index fetches during Data.init ([deb186a](https://github.com/iagoscandido/awakened-poe-trade/commit/deb186a74fb615a6f28145b1f574736164ce0b91))
* **renderer:** parallelize I18n, Data and Host initialization on startup ([1369e6d](https://github.com/iagoscandido/awakened-poe-trade/commit/1369e6deb1bd32c85ee7aa6ed37dbc8023b6ba88))

## [0.3.0](https://github.com/iagoscandido/awakened-poe-trade/compare/v0.2.0...v0.3.0) (2026-12-18)


### Features

* Add useIntlSite config for non-EN players ([#1645](https://github.com/iagoscandido/awakened-poe-trade/issues/1645)) ([c0873d7](https://github.com/iagoscandido/awakened-poe-trade/commit/c0873d769d2e6f03736b9480a367ef33571376be))
* **i18n:** add Brazilian Portuguese (pt-BR) UI translation ([5a1d7c0](https://github.com/iagoscandido/awakened-poe-trade/commit/5a1d7c0397e460bde34bc198ff27634b31653dd2))
* map profiles, closes [#868](https://github.com/iagoscandido/awakened-poe-trade/issues/868) ([4fe0eef](https://github.com/iagoscandido/awakened-poe-trade/commit/4fe0eef295235530f9038c9ec17c4fe6ce89eb7e))
* OCR ([6b4473b](https://github.com/iagoscandido/awakened-poe-trade/commit/6b4473b8d9fc692ccdcfdb2e92494b671c4bb3ef))
* **poe2:** adapt parser, Trade API v2, poe.ninja and currency UI ([9ac6c39](https://github.com/iagoscandido/awakened-poe-trade/commit/9ac6c393ff249552c6f674093a6eb5d4336975ff))
* **poe2:** add dual game architecture, adapters, data and icons ([63bd432](https://github.com/iagoscandido/awakened-poe-trade/commit/63bd432980ccf04439987cd1d45f2afca475d7f5))
* **poe2:** cover all PoE 2 modifier header types and document them ([b5bc3b1](https://github.com/iagoscandido/awakened-poe-trade/commit/b5bc3b165211c455c3da346a3fae3e266b3e0c76))
* **poe2:** enable PoE 2 pseudo stat resolution and source matching ([b97b7e0](https://github.com/iagoscandido/awakened-poe-trade/commit/b97b7e0c9a1d43323df42a8e7351000aa6419031))
* **poe2:** enable weapon DPS filters and Spirit filter for PoE 2 ([7205db5](https://github.com/iagoscandido/awakened-poe-trade/commit/7205db5683b83eac4bffb0304d625c1115f0bd88))
* **poe2:** fetch poe.ninja unique stash overviews for PoE 2 ([1f91374](https://github.com/iagoscandido/awakened-poe-trade/commit/1f91374b8865e622b50db9ad3697e18a4903e24f))
* **poe2:** show all modifier tiers (P/S) and support Rune/Fractured/Crafted headers ([713855c](https://github.com/iagoscandido/awakened-poe-trade/commit/713855cc1042fc87256e8c6364e63ada387cd9d6))
* **poe2:** show hourly trade volume and liquidity tier on Currency Exchange items ([9015610](https://github.com/iagoscandido/awakened-poe-trade/commit/9015610ee0eedd76addf106fdae67cff075a00fc))
* **poe2:** show unique modifiers by default with tier and Unscalable badge ([09580d6](https://github.com/iagoscandido/awakened-poe-trade/commit/09580d62c0a33b2eacd18041e55aea9a67e261e7))
* quick toggle all keys in stash search, [#1256](https://github.com/iagoscandido/awakened-poe-trade/issues/1256) ([d1299e3](https://github.com/iagoscandido/awakened-poe-trade/commit/d1299e3c0a4e16c904f0805bcb55a1def97d65c9))
* **ui:** add configurable currency ticker overlay widget ([0e59703](https://github.com/iagoscandido/awakened-poe-trade/commit/0e59703c7fc0d72788fa13664dcf281527e332de))
* **ui:** organize General, Hotkeys and Currency Ticker settings into cards with descriptions ([38824b7](https://github.com/iagoscandido/awakened-poe-trade/commit/38824b7f3474f43027a46ca65b7b9b916ace8ad6))
* **ui:** polish PoE 2 currency icons, tables, accent and game selector ([6e977c5](https://github.com/iagoscandido/awakened-poe-trade/commit/6e977c5cf8f7265849e524d2bfe087ab5500003b))
* **ui:** redesign overlay WidgetMenu dock with PoE 2 disabled states and backlog ([390957b](https://github.com/iagoscandido/awakened-poe-trade/commit/390957b613d9bd4e3bc1e4fb74337b157c442f70))
* **ui:** redesign SettingsWindow shell with categorized sidebar, search and game switcher ([afc8001](https://github.com/iagoscandido/awakened-poe-trade/commit/afc80010ee261d43cc0b7b2f0573974d11401387))
* **ui:** show 7-day trend percentage in Currency Ticker widget ([82c25bb](https://github.com/iagoscandido/awakened-poe-trade/commit/82c25bb811436c48a0b087527cae2b2546292bc0))
* **ui:** update About screen with author info and card layout ([2b011a0](https://github.com/iagoscandido/awakened-poe-trade/commit/2b011a0e0aa69edbf89af9f7b558c2d64bf450c4))


### Bug Fixes

* **i18n:** localize dock and settings, keep only en/pt-BR, and disable PoE 2 WIP features ([d0e65ee](https://github.com/iagoscandido/awakened-poe-trade/commit/d0e65eeee98193b3403cc7db9647726201613fc0))
* **main:** restore package version 3.30.103 for GGG Cloudflare WAF compatibility ([4156835](https://github.com/iagoscandido/awakened-poe-trade/commit/4156835e15423a0ec978fcb560e18e3f49ed7e13))
* **poe2:** disable PoE 1 influence names and support only-type stat resolution ([5c2eb27](https://github.com/iagoscandido/awakened-poe-trade/commit/5c2eb27e2a673d91d716e2fb57f5aafccf62c11d))
* **poe2:** disable poeprices.info in PoE 2 settings and enable Craft of Exile in pt-BR ([7d00dd6](https://github.com/iagoscandido/awakened-poe-trade/commit/7d00dd6aabb5fdfb4fbc8e93c24424f3ec6784dc))
* **poe2:** do not sum option stats (dual Allocates) and skip PoE 1 oil decoding ([3226e11](https://github.com/iagoscandido/awakened-poe-trade/commit/3226e11b7680f2e680ae1d37114cb8008853e172))
* **poe2:** guard missing PoE 1 items/stats and add dual option stat test ([7a4b6c4](https://github.com/iagoscandido/awakened-poe-trade/commit/7a4b6c46dca40a37af1a6ac9a9916e93f8570686))
* **poe2:** include poe.ninja core.items when mapping currency names ([401d261](https://github.com/iagoscandido/awakened-poe-trade/commit/401d261583263735742d9cfecd37e63b4bd8b3f4))
* **poe2:** load poe.ninja unique stash prices and normalize primaryValue to exalted ([6eb4b5c](https://github.com/iagoscandido/awakened-poe-trade/commit/6eb4b5c33ec9bca8be422734c5c7262683a2ea7d))
* **poe2:** map { Enhancement } header to Enchant modifier and add regression test ([e8b495c](https://github.com/iagoscandido/awakened-poe-trade/commit/e8b495ce71e1d71ff5f5155262bcebb8803c9ca5))
* **poe2:** map unique baseType to variant so findPriceByQuery matches poe.ninja ([cc2e7cc](https://github.com/iagoscandido/awakened-poe-trade/commit/cc2e7cc48fd3629458f71cedccd85014bda049ed))
* **poe2:** parse Enchant Modifier headers for PoE 2 anointments ([da6467e](https://github.com/iagoscandido/awakened-poe-trade/commit/da6467ef3b983a34dce8b86a91125ddfec3c26b3))
* **poe2:** replace 404 stash overview calls with PoE 2 exchange categories ([673c477](https://github.com/iagoscandido/awakened-poe-trade/commit/673c477836ba347a26dfc74a75ea6e8946b2f3bf))
* **ui:** fix add-widget popover contrast and localize all settings card strings ([5ed52f7](https://github.com/iagoscandido/awakened-poe-trade/commit/5ed52f780912eb4d556766f60f1e0cac2b35dcb4))
* **ui:** improve contrast on PoE 2 game toggle button in General settings ([5137ede](https://github.com/iagoscandido/awakened-poe-trade/commit/5137ede7c0860621c406e02c5a0f757db85e95c0))
* **ui:** keep Currency Ticker visible on blur and track poe.ninja reactivity ([e82d878](https://github.com/iagoscandido/awakened-poe-trade/commit/e82d8786730e2fbb7f9a3a7203037cbdf7751860))
* **ui:** resolve both currencies from poe.ninja before computing ticker ratio ([66b307b](https://github.com/iagoscandido/awakened-poe-trade/commit/66b307bf5c1339833340c9613747c7287afc44fc))
* update Korean trade site host ([#1857](https://github.com/iagoscandido/awakened-poe-trade/issues/1857)) ([fa31bfb](https://github.com/iagoscandido/awakened-poe-trade/commit/fa31bfbbe99e04e386b4af2d71d633e2b6823c0f))


### Performance Improvements

* **data:** parallelize NDJSON and index fetches during Data.init ([deb186a](https://github.com/iagoscandido/awakened-poe-trade/commit/deb186a74fb615a6f28145b1f574736164ce0b91))
* **renderer:** parallelize I18n, Data and Host initialization on startup ([1369e6d](https://github.com/iagoscandido/awakened-poe-trade/commit/1369e6deb1bd32c85ee7aa6ed37dbc8023b6ba88))

## [0.2.0](https://github.com/iagoscandido/awakened-poe-trade/compare/v0.1.1...v0.2.0) (2026-12-18)


### Features

* Add useIntlSite config for non-EN players ([#1645](https://github.com/iagoscandido/awakened-poe-trade/issues/1645)) ([c0873d7](https://github.com/iagoscandido/awakened-poe-trade/commit/c0873d769d2e6f03736b9480a367ef33571376be))
* **i18n:** add Brazilian Portuguese (pt-BR) UI translation ([5a1d7c0](https://github.com/iagoscandido/awakened-poe-trade/commit/5a1d7c0397e460bde34bc198ff27634b31653dd2))
* map profiles, closes [#868](https://github.com/iagoscandido/awakened-poe-trade/issues/868) ([4fe0eef](https://github.com/iagoscandido/awakened-poe-trade/commit/4fe0eef295235530f9038c9ec17c4fe6ce89eb7e))
* OCR ([6b4473b](https://github.com/iagoscandido/awakened-poe-trade/commit/6b4473b8d9fc692ccdcfdb2e92494b671c4bb3ef))
* **poe2:** adapt parser, Trade API v2, poe.ninja and currency UI ([9ac6c39](https://github.com/iagoscandido/awakened-poe-trade/commit/9ac6c393ff249552c6f674093a6eb5d4336975ff))
* **poe2:** add dual game architecture, adapters, data and icons ([63bd432](https://github.com/iagoscandido/awakened-poe-trade/commit/63bd432980ccf04439987cd1d45f2afca475d7f5))
* **poe2:** cover all PoE 2 modifier header types and document them ([b5bc3b1](https://github.com/iagoscandido/awakened-poe-trade/commit/b5bc3b165211c455c3da346a3fae3e266b3e0c76))
* **poe2:** enable PoE 2 pseudo stat resolution and source matching ([b97b7e0](https://github.com/iagoscandido/awakened-poe-trade/commit/b97b7e0c9a1d43323df42a8e7351000aa6419031))
* **poe2:** enable weapon DPS filters and Spirit filter for PoE 2 ([7205db5](https://github.com/iagoscandido/awakened-poe-trade/commit/7205db5683b83eac4bffb0304d625c1115f0bd88))
* **poe2:** fetch poe.ninja unique stash overviews for PoE 2 ([1f91374](https://github.com/iagoscandido/awakened-poe-trade/commit/1f91374b8865e622b50db9ad3697e18a4903e24f))
* **poe2:** show all modifier tiers (P/S) and support Rune/Fractured/Crafted headers ([713855c](https://github.com/iagoscandido/awakened-poe-trade/commit/713855cc1042fc87256e8c6364e63ada387cd9d6))
* **poe2:** show hourly trade volume and liquidity tier on Currency Exchange items ([9015610](https://github.com/iagoscandido/awakened-poe-trade/commit/9015610ee0eedd76addf106fdae67cff075a00fc))
* **poe2:** show unique modifiers by default with tier and Unscalable badge ([09580d6](https://github.com/iagoscandido/awakened-poe-trade/commit/09580d62c0a33b2eacd18041e55aea9a67e261e7))
* quick toggle all keys in stash search, [#1256](https://github.com/iagoscandido/awakened-poe-trade/issues/1256) ([d1299e3](https://github.com/iagoscandido/awakened-poe-trade/commit/d1299e3c0a4e16c904f0805bcb55a1def97d65c9))
* **ui:** add configurable currency ticker overlay widget ([0e59703](https://github.com/iagoscandido/awakened-poe-trade/commit/0e59703c7fc0d72788fa13664dcf281527e332de))
* **ui:** organize General, Hotkeys and Currency Ticker settings into cards with descriptions ([38824b7](https://github.com/iagoscandido/awakened-poe-trade/commit/38824b7f3474f43027a46ca65b7b9b916ace8ad6))
* **ui:** polish PoE 2 currency icons, tables, accent and game selector ([6e977c5](https://github.com/iagoscandido/awakened-poe-trade/commit/6e977c5cf8f7265849e524d2bfe087ab5500003b))
* **ui:** redesign overlay WidgetMenu dock with PoE 2 disabled states and backlog ([390957b](https://github.com/iagoscandido/awakened-poe-trade/commit/390957b613d9bd4e3bc1e4fb74337b157c442f70))
* **ui:** redesign SettingsWindow shell with categorized sidebar, search and game switcher ([afc8001](https://github.com/iagoscandido/awakened-poe-trade/commit/afc80010ee261d43cc0b7b2f0573974d11401387))
* **ui:** show 7-day trend percentage in Currency Ticker widget ([82c25bb](https://github.com/iagoscandido/awakened-poe-trade/commit/82c25bb811436c48a0b087527cae2b2546292bc0))
* **ui:** update About screen with author info and card layout ([2b011a0](https://github.com/iagoscandido/awakened-poe-trade/commit/2b011a0e0aa69edbf89af9f7b558c2d64bf450c4))


### Bug Fixes

* **i18n:** localize dock and settings, keep only en/pt-BR, and disable PoE 2 WIP features ([d0e65ee](https://github.com/iagoscandido/awakened-poe-trade/commit/d0e65eeee98193b3403cc7db9647726201613fc0))
* **main:** restore package version 3.30.103 for GGG Cloudflare WAF compatibility ([4156835](https://github.com/iagoscandido/awakened-poe-trade/commit/4156835e15423a0ec978fcb560e18e3f49ed7e13))
* **poe2:** disable PoE 1 influence names and support only-type stat resolution ([5c2eb27](https://github.com/iagoscandido/awakened-poe-trade/commit/5c2eb27e2a673d91d716e2fb57f5aafccf62c11d))
* **poe2:** disable poeprices.info in PoE 2 settings and enable Craft of Exile in pt-BR ([7d00dd6](https://github.com/iagoscandido/awakened-poe-trade/commit/7d00dd6aabb5fdfb4fbc8e93c24424f3ec6784dc))
* **poe2:** do not sum option stats (dual Allocates) and skip PoE 1 oil decoding ([3226e11](https://github.com/iagoscandido/awakened-poe-trade/commit/3226e11b7680f2e680ae1d37114cb8008853e172))
* **poe2:** guard missing PoE 1 items/stats and add dual option stat test ([7a4b6c4](https://github.com/iagoscandido/awakened-poe-trade/commit/7a4b6c46dca40a37af1a6ac9a9916e93f8570686))
* **poe2:** include poe.ninja core.items when mapping currency names ([401d261](https://github.com/iagoscandido/awakened-poe-trade/commit/401d261583263735742d9cfecd37e63b4bd8b3f4))
* **poe2:** load poe.ninja unique stash prices and normalize primaryValue to exalted ([6eb4b5c](https://github.com/iagoscandido/awakened-poe-trade/commit/6eb4b5c33ec9bca8be422734c5c7262683a2ea7d))
* **poe2:** map { Enhancement } header to Enchant modifier and add regression test ([e8b495c](https://github.com/iagoscandido/awakened-poe-trade/commit/e8b495ce71e1d71ff5f5155262bcebb8803c9ca5))
* **poe2:** map unique baseType to variant so findPriceByQuery matches poe.ninja ([cc2e7cc](https://github.com/iagoscandido/awakened-poe-trade/commit/cc2e7cc48fd3629458f71cedccd85014bda049ed))
* **poe2:** parse Enchant Modifier headers for PoE 2 anointments ([da6467e](https://github.com/iagoscandido/awakened-poe-trade/commit/da6467ef3b983a34dce8b86a91125ddfec3c26b3))
* **poe2:** replace 404 stash overview calls with PoE 2 exchange categories ([673c477](https://github.com/iagoscandido/awakened-poe-trade/commit/673c477836ba347a26dfc74a75ea6e8946b2f3bf))
* **ui:** fix add-widget popover contrast and localize all settings card strings ([5ed52f7](https://github.com/iagoscandido/awakened-poe-trade/commit/5ed52f780912eb4d556766f60f1e0cac2b35dcb4))
* **ui:** improve contrast on PoE 2 game toggle button in General settings ([5137ede](https://github.com/iagoscandido/awakened-poe-trade/commit/5137ede7c0860621c406e02c5a0f757db85e95c0))
* **ui:** keep Currency Ticker visible on blur and track poe.ninja reactivity ([e82d878](https://github.com/iagoscandido/awakened-poe-trade/commit/e82d8786730e2fbb7f9a3a7203037cbdf7751860))
* **ui:** resolve both currencies from poe.ninja before computing ticker ratio ([66b307b](https://github.com/iagoscandido/awakened-poe-trade/commit/66b307bf5c1339833340c9613747c7287afc44fc))
* update Korean trade site host ([#1857](https://github.com/iagoscandido/awakened-poe-trade/issues/1857)) ([fa31bfb](https://github.com/iagoscandido/awakened-poe-trade/commit/fa31bfbbe99e04e386b4af2d71d633e2b6823c0f))


### Performance Improvements

* **data:** parallelize NDJSON and index fetches during Data.init ([deb186a](https://github.com/iagoscandido/awakened-poe-trade/commit/deb186a74fb615a6f28145b1f574736164ce0b91))
* **renderer:** parallelize I18n, Data and Host initialization on startup ([1369e6d](https://github.com/iagoscandido/awakened-poe-trade/commit/1369e6deb1bd32c85ee7aa6ed37dbc8023b6ba88))

## [0.1.1](https://github.com/iagoscandido/awakened-poe-trade/compare/v0.1.0...v0.1.1) (2026-12-18)


### Bug Fixes

* **main:** restore package version 3.30.103 for GGG Cloudflare WAF compatibility ([4156835](https://github.com/iagoscandido/awakened-poe-trade/commit/4156835e15423a0ec978fcb560e18e3f49ed7e13))
