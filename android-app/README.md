# VISION ELITE — Android app (APK)

Native Android WebView wrapper around the same VISION ELITE web app.
Fully offline: the web build (with the whole question bank) is copied into
`app/src/main/assets/www/` by CI before building, and progress is saved in
the WebView's localStorage. No login.

- applicationId: `com.ommmaaar.visionelite`
- versionName: `1.0` (versionCode 1), minSdk 24, targetSdk/compileSdk 34
- Built in GitHub Actions (`.github/workflows/build-apk.yml`): Node 20 web
  build with `VITE_BASE=./`, JDK 17, Gradle 8.7, Android Gradle Plugin 8.5.2,
  `assembleDebug` (debug-signed, installable directly).
- Published as a GitHub Release asset:
  https://github.com/ommmaaar062-cyber/vision-elite/releases/download/v1.0-android/vision-elite.apk

Install on the phone: download the APK, open it, and allow
"Install unknown apps" for the browser if Android asks.
