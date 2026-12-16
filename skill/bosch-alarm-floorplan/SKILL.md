---
name: bosch-alarm-floorplan
description: Baut für Home Assistant einen animierten Grundriss der Bosch-Smart-Home-Alarmanlage mit der bosch-alarm-floorplan-card. Verwenden, wenn jemand Türen, Fenster, Bewegungs- und Rauchmelder, Sirene oder Bosch-Kameras in einem Grundriss sehen will oder die Karte einrichten, erweitern oder anpassen möchte.
---

# Bosch Alarm Floorplan

Ziel: eine fertige, gespeicherte Konfiguration der Karte `custom:bosch-alarm-floorplan-card` für das Haus des Nutzers, mit seinen echten Entitäten und einem maßstäblichen Grundriss.

## Ablauf

1. **Voraussetzungen prüfen**
   - Ressource vorhanden? Dashboard-Ressourcen nach `bosch-alarm-floorplan-card` durchsuchen. Fehlt sie: über Marketplace/HACS (benutzerdefiniertes Repository `andreasga67/bosch-alarm-floorplan-card`, Kategorie Dashboard) installieren lassen oder `dist/bosch-alarm-floorplan-card.js` als Modul-Ressource anlegen.
   - Bosch SHC eingerichtet? Ohne `alarm_control_panel.*` gibt es keinen Alarmstatus.
   - Bosch-Außenkamera gewünscht? Dann die Community-Integration „Bosch Smart Home Camera“. Die eingebaute HA-Integration liefert weder Bewegung noch Licht. Bewegungs-/Personensensoren sind dort ab Werk deaktiviert und müssen aktiviert werden.

2. **Entitäten sammeln** (über ha-mcp-Werkzeuge oder die Entitätenliste in HA)
   - Alarm: `alarm_control_panel.*` (Bosch liefert `remaining_time_until_armed`)
   - Simulation: `switch.presencesimulationservice`
   - Kontakte: `binary_sensor.*` mit device_class door/window/garage_door, Garagentor als `cover.*`
   - Bewegung: `binary_sensor.*` motion; dazu passende Präsenz `binary_sensor.*_prasenz` (Bewegungsmelder II)
   - Rauch: `binary_sensor.*` smoke; Außensirene `*_akustischer_alarm` und `*_visueller_alarm`
   - Kamera: `binary_sensor.*_bewegung`, `light.*_frontlicht`
   - Dem Nutzer die Liste kurz zeigen und klären, welcher Sensor in welchem Raum hängt.

3. **Grundriss vermessen**
   - Quelle: Bauplan, Foto, Skizze oder Maßangaben des Nutzers. Fehlende Maße erfragen, nicht raten.
   - Maßstab: 1 m = 81 Einheiten (`px_per_m: 81`). Ursprung oben links, y wächst nach unten.
   - Pro Geschoss `outline` (Außenkontur) und `rooms` als `[Name, x1, y1, x2, y2]`. Außenflächen als `areas` (`ext`, `pool`, `void`, `garage`), Treppen als `stairs`.
   - Geschosse untereinander: `offset` = Höhe des vorherigen Geschosses + ca. 300 Einheiten Abstand.
   - `viewbox` so wählen, dass alle Geschosse und Außenflächen hineinpassen; `viewbox_mobile` schmaler für das Handy.

4. **Sensoren platzieren** (Koordinaten absolut, also inklusive `offset`)
   - Türen/Fenster auf die Wandlinie legen: horizontale Öffnung `y1 = y2`, senkrechte `x1 = x2`. `side` = Richtung nach innen, `slide: true` für Schiebetüren, `tilt: true` plus `open_state: open` für Garagentore.
   - Melder in die Raumecke, `dir` zeigt in den Raum (0 = rechts, 90 = unten, 180 = links, 270 = oben), `range` laut Datenblatt (Bosch Bewegungsmelder II ca. 12 m, im Wohnraum 6–9 m realistisch), `fov` 90–110.
   - Kamera: `light` und `lrange` setzen, `fov` wie der Erfassungswinkel.

5. **Karte schreiben**
   - Konfiguration nach dem Muster in `examples/demo-haus.yaml` erzeugen und in das gewünschte Dashboard eintragen (eigene Section, `column_span` 2 oder Vollbreite).
   - Nach dem Speichern: Browser-Cache leeren lassen, dann mit Screenshot prüfen, ob Kontur, Räume und Sensoren stimmen.

6. **Feinschliff**
   - Dem Nutzer den Bearbeitungsmodus (✎) erklären: Sensoren ziehen, antippen dreht um 45°, „Speichern“ schreibt in die Dashboard-Konfiguration.
   - Optional: Tür-Verlauf (Punkte = Öffnungen der letzten 12 h) und Zoom erklären.

## Regeln

- **Datenschutz:** Der echte Grundriss mit Melder- und Kamerapositionen ist sicherheitsrelevant. Nie in öffentliche Repositories, Issues oder Screenshots übernehmen. Für Beispiele immer das Demo-Haus verwenden.
- Keine Alarm-Aktionen zum Testen auslösen (scharf schalten, Sirene). Zustände nur lesen.
- Entitäts-IDs nie raten. Nur verwenden, was die Suche geliefert hat.
- Bosch meldet Bewegung lange als „an“. Die Karte zeigt deshalb nur `hold` Sekunden (Standard 5) rot. Bei anderen Herstellern ggf. `hold` erhöhen.
- Bei Cloud-Polling (Kamera) kommen Licht und Bewegung verzögert an. Push (FCM) in den Optionen der Kamera-Integration empfehlen.

## Fehlersuche

| Symptom | Ursache / Lösung |
|---|---|
| Karte rot „Custom element doesn't exist“ | Ressource fehlt oder Cache alt: Ressource prüfen, Cache leeren |
| Kein Countdown beim Scharfschalten | Alarm-Entität meldet keine Restzeit: `exit_delay` setzen |
| Melder-Kegel abgeschnitten | Melder liegt knapp außerhalb von `outline`: Position minimal ins Gebäude ziehen |
| Tür klappt in die falsche Richtung | `side` umdrehen, bei Drehflügeln ggf. `hinge` |
| Gelber Lichtkegel bleibt an | Licht-Entität meldet verspätet (Polling): Push aktivieren |
| „Speichern fehlgeschlagen“ | Nutzer ohne Admin-Rechte oder Dashboard im YAML-Modus |
