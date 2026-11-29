# Violet Forge

Eine deutschsprachige, responsive Fitness-Tagebuch-Web-App ohne Build-Schritt. Sie ist als installierbare PWA vorbereitet.

## Auf Android installieren

1. Stelle den gesamten Ordner `PulseLog` auf einer HTTPS-Webadresse bereit (zum Beispiel GitHub Pages oder ein eigener Webspace). PWA-Installation funktioniert nicht durch Öffnen der lokalen `index.html`-Datei.
2. Öffne diese Webadresse auf Android in Chrome.
3. Tippe auf **App installieren** in Violet Forge oder wähle im Chrome-Menü **App installieren** / **Zum Startbildschirm hinzufügen**.

Nach dem ersten Laden kann die App-Oberfläche auch offline geöffnet werden. Training, Messwerte und Fotos bleiben lokal im Browser des Geräts gespeichert. Die native Android-Hülle liegt im Unterordner `../android` dieses Repositorys.

## Enthalten

- Übersicht mit Trainingswoche, Verlauf und Trainingshistorie
- Eigene Routinen mit Übung, passendem Zielwert, Satzanzahl und Pausendauer dauerhaft speichern
- Routinen oder leere Workouts starten; Sätze einzeln abhaken, hinzufügen und entfernen, Gewichte/Wiederholungen anpassen, Pausentimer automatisch starten und Verlauf speichern
- Beim Abhaken Kraftsätze mit dem gleich nummerierten Satz der letzten Einheit vergleichen: Fortschritt grün, Rückgang rot, gemischte Werte bernsteinfarben; neue Bestleistungen werden sofort markiert
- Übungsbibliothek mit über 50 Startübungen, Muskelgruppe, Gerät sowie Messarten für Gewicht/Wiederholungen, Wiederholungen, Zeit, Strecke/Zeit und Kalorien
- Eigene Übungen samt Muskelgruppe, Gerät und Coverfoto speichern und später wiederverwenden
- Abgeschlossene Trainings öffnen: Satzprotokoll, Notizen, Fotos und Videos ansehen
- Übungsverlauf als Diagramm mit früheren Sätzen, auswählbarem Zeitraum und persönlichen Rekorden für Gewicht, Wiederholungen, Trainingsvolumen, Zeit, Strecke oder Kalorien
- Trainingsübersicht für Woche, Monat, 3 Monate, Jahr und Gesamtzeitraum mit Allzeit-Anzahl
- Körpergewicht, Körperfett, Taillenumfang, Notizen und Fortschrittsfotos dokumentieren
- Fotos werden im Browser verkleinert; die Einträge bleiben im lokalen `localStorage` dieses Browsers
- Installierbare Web-App mit Startbildschirm-Symbol und Offline-App-Shell
- Hevy-Trainingshistorie als CSV importieren; vorhandene Einheiten mit gleichem Datum und Namen werden übersprungen
- Hevy-workout_data.csv und measurement_data.csv können nacheinander importiert werden. Trainingssätze und weitere Messwerte wie Umfänge bleiben in den Statistiken erhalten; doppelte Einträge werden übersprungen.
- Lokale Eingabehilfe, die Gewichts-, Körperfett- und Taillenangaben aus einer Notiz herausliest

Die Übungsauswahl ist eine deutschsprachige Startbibliothek mit üblichen Kraft- und Ausdauerübungen, orientiert an der Katalogstruktur von [openGym](https://github.com/DuarteSantos8/openGym/tree/main/catalogue). Es werden keine OpenGym-Bilder oder Animationen kopiert. Eigene Coverfotos und Workout-Medien bleiben lokal im Browserprofil; Workout-Fotos und Videos werden in IndexedDB gespeichert.

## Grenzen

Violet Forge ist ein lokaler Prototyp und kein vollständiger Ersatz für Hevy. Konten, Cloud-Synchronisierung, Teilen/Community, Wearable-Anbindung und echte KI-Verarbeitung sind nicht enthalten. Die Eingabehilfe verarbeitet Text nur im Browser und kann Zahlen falsch zuordnen; bitte vorgeschlagene Messwerte immer prüfen. Für echte KI wäre ein geschütztes Backend nötig, damit kein API-Schlüssel im Browser offengelegt wird.

Für eine lokale Webvorschau in diesem Ordner `bash start-preview.sh` starten. Das Skript sucht automatisch einen freien lokalen Port und öffnet die passende Adresse; das Terminal bleibt während der Vorschau geöffnet. Mit `Ctrl+C` beendest du sie.

Die Beispieldaten dienen der Vorschau und werden lokal ersetzt, sobald du eigene Einträge speicherst. Browserdaten lassen sich über die Browser-Einstellungen löschen; dadurch werden auch Einträge und Fotos gelöscht. Ein Export der eigenen Trainingsdaten ist noch nicht enthalten.
