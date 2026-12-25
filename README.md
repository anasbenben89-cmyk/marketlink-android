# MarketLink

MarketLink turns a product's name, price, description, image, and destination into a shareable product page URL. The page is static: product details are encoded in the link, so no account or server-side product database is needed.

## Use the web app

Open the [MarketLink product creator](https://cdn.jsdelivr.net/gh/anasbenben89-cmyk/marketlink-android@v1.0.0/index.html), fill in the product details, and copy or share the generated URL. Anyone with the link can view the product page. Avoid putting private information in a public link.

## Install on Android

Download the APK from the [latest release](https://github.com/anasbenben89-cmyk/marketlink-android/releases/latest), open it on the Android device, and approve installation from that source if Android asks. The app targets Android 14 (API 34) and requires an internet connection to open the product-page creator.

## Build

The Android app is a small WebView wrapper around the hosted web app. GitHub Actions builds the APK when changes are pushed to `main`; pushing a `v*` tag creates a GitHub release with an installable debug APK. The static product creator is served directly from the versioned public repository files.
