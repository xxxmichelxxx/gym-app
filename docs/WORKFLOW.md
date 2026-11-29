# Projekt- und GitHub-Arbeitsweise

## Violet Forge

Dieses Repository (`xxxmichelxxx/gym-app`, Branch `main`) enthält Violet Forge:

- `web/` – installierbare Fitness-Tagebuch-PWA
- `android/` – Android-WebView-Hülle mit gebündelten Web-App-Dateien

Änderungen an Violet Forge gehören hierher. Die Web-App und ihre Android-Kopie sollen bei Änderungen an gemeinsamem Verhalten zusammenpassen.

## Neue Projekte

Unabhängige Aufgaben werden nicht in dieses Fitness-App-Repository gemischt. Für ein neues Projekt wird standardmäßig ein eigener Ordner unter `Projekte/<Name>` und ein eigenes privates GitHub-Repository verwendet.

## Speichern und Synchronisieren

Nach Änderungen den Code prüfen, einen passenden Git-Commit erstellen und zu `origin` pushen. Die Anmeldung erfolgt lokal mit GitHub CLI (`gh auth login`). Zugangsdaten und Einmalcodes gehören nicht in Projektdateien oder Chat-Nachrichten.

Wenn GitHub in einer Codex-Sitzung nicht erreichbar ist, kann die Arbeit lokal vorbereitet werden. Sie gilt erst als auf GitHub gespeichert, wenn ein Push erfolgreich war.

## Bisherige Einrichtung

- PWA und Android-Hülle wurden in diesem Repository unter `web/` und `android/` zusammengeführt.
- Lokale Android-Einstellungen, Build-Ausgaben und Debug-Schlüssel werden durch `.gitignore` ausgeschlossen.
- Die erste App-Version und die projektspezifischen Codex-Anweisungen wurden auf `main` veröffentlicht.
