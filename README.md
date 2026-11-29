# Violet Forge

Fitness-Tagebuch mit installierbarer Web-App (PWA) und nativer Android-WebView-Hülle.

## Ordner

- `web/` – eigenständige PWA ohne Build-Schritt
- `android/` – Android-Studio-Projekt; die Web-App liegt in `android/app/src/main/assets/www/`

## Web-App starten

Siehe [web/README.md](web/README.md). Die PWA benötigt für Installation und Service Worker eine HTTPS-Adresse oder `localhost`.

## Android-App bauen

Öffne den Ordner `android/` in Android Studio und baue über **Build → Build Bundle(s) / APK(s) → Build APK(s)**. Android SDK und lokale Geräteeinstellungen werden nicht mit versioniert.

## Datenspeicherung

Trainingsdaten, Messwerte und Medien verbleiben lokal auf dem Gerät beziehungsweise im Browserprofil. Dieses Repository enthält den App-Quellcode, keine persönlichen Trainingsdaten.
