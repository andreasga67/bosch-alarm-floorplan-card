# Bosch Alarm Floorplan Card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/)
![Version](https://img.shields.io/badge/version-1.1.0-blue)
![Lizenz](https://img.shields.io/badge/Lizenz-MIT-green)

🇬🇧 [English version](README_en.md)

Animierter Grundriss für **Home Assistant** mit der **Bosch Smart Home Alarmanlage**. Die Karte zeigt Türen, Fenster, Bewegungsmelder, Rauchmelder, Sirene und Kameras live im Grundriss. Sie visualisiert den Zustand der Alarmanlage: Countdown beim Scharfschalten, Scharf-Rahmen, Eingangsverzögerung, Auslösung und Anwesenheitssimulation.

Dazu gehören **Alarm-Buttons** zum Scharf- und Unscharfschalten der Bosch-Profile, für die Anwesenheitssimulation und eigene Szenen. Beide Karten stecken in einer JavaScript-Datei ohne Abhängigkeiten, für Desktop und Handy optimiert. Dazu gibt es einen **Claude-Skill**, der den Grundriss für ein beliebiges Haus aufbaut ([`skill/`](skill/bosch-alarm-floorplan/SKILL.md)).

| Alarmanlage: scharf schalten, Eingangsverzögerung, Auslösung | Live: Kamera mit Licht, Tor, Bewegung, Präsenz, Rauch, Simulation |
|---|---|
| ![Alarm-Animation](docs/alarm.gif) | ![Live-Animation](docs/live.gif) |

**Alarm-Buttons + Grundriss:** Vollschutz mit Countdown, Alarm aus, Teilschutz, Simulation

<img src="docs/buttons.gif" width="560" alt="Alarm-Buttons mit Grundriss">

<details>
<summary>Screenshots Desktop und Handy</summary>

| Desktop | Handy |
|---|---|
| <img src="docs/screenshot-desktop.png" width="520" alt="Desktop-Ansicht"> | <img src="docs/screenshot-mobile.png" width="260" alt="Handy-Ansicht"> |

</details>

> Alle Screenshots zeigen ein **fiktives Demo-Haus**. Veröffentliche den Grundriss deines echten Hauses nicht: Lage von Türen, Meldern und Kameras ist sicherheitsrelevant.

---

## Funktionen

- **Türen & Fenster**: Drehflügel schwenkt auf, Schiebetür gleitet, Garagen-Schwingtor fährt ein. Grün = gesichert, rot = geöffnet. Bis zu 3 Punkte unter jeder Tür zeigen Öffnungen der letzten 12 h (rot = Anlage war scharf). Ein Tipp zeigt die Uhrzeiten.
- **Bewegungsmelder**: Erfassungskegel mit Richtung, Öffnungswinkel und Reichweite. Bei Bewegung pulsiert der Kegel rot.
- **Präsenz** (Bosch Bewegungsmelder II): dezente blaue Fläche, solange „anwesend“ gemeldet wird.
- **Kameralicht**: gelber Lichtkegel, solange das Licht der Außenkamera an ist.
- **Rauchmelder & Außensirene**: Alarm-Ringe bei Rauch oder ausgelöster Sirene.
- **Alarmanlage**:
  - *Wird scharf*: Countdown-Overlay mit Restzeit und „Abbrechen“ (unscharf schalten)
  - *Scharf*: roter, atmender Rahmen und Scan-Animation
  - *Eingangsverzögerung*: Countdown „Alarm gleich ausgelöst“ mit „Unscharf schalten“
  - *Ausgelöst*: schnell pulsierender roter Rahmen
- **Anwesenheitssimulation**: gelber Rahmen, zufällig „beleuchtete“ Räume.
- **Bedienung**: Pinch-Zoom und Pan (Doppeltipp setzt zurück). Im Bearbeitungsmodus (✎) verschiebst du Sensoren per Drag, ein Tipp dreht Melder um 45°. „Speichern“ schreibt die Positionen in die Dashboard-Konfiguration.
- **Alarm-Buttons**: quadratische Buttons für Vollschutz, Teilschutz, Individuell, Alarm aus, Simulation und eigene Szenen. Mit Sicherheitsabfrage, Statuszeile und Rahmen, solange das Profil aktiv ist.
- **Sprache**: Deutsch und Englisch, automatisch nach HA-Sprache oder per `language`.

## Unterstützte Geräte

Die Karte liest nur Entitäten. Sie funktioniert mit jeder Integration, die passende Entitäten liefert. Für Bosch Smart Home sind die Bosch-Besonderheiten (Countdown-Restzeit, Präsenz, Haltezeit der Bewegung, Kameralicht) eingebaut.

| Gerät | Integration | Entität(en) | Darstellung |
|---|---|---|---|
| Smart Home Controller (I / II) – Alarmsystem | Bosch SHC (Core) | `alarm_control_panel.*` mit `remaining_time_until_armed` | Countdown, Scharf-Rahmen, Auslösung |
| Smart Home Controller – Alarmprofile | Bosch SHC (Core) | `alarm_arm_away` = Vollschutz, `alarm_arm_home` = Teilschutz, `alarm_arm_custom_bypass` = Individuell, `alarm_disarm` | Alarm-Buttons |
| Smart Home Controller – Anwesenheitssimulation | Bosch SHC (Core) | `switch.presencesimulationservice` | Simulation (Rahmen + Button) |
| Tür-/Fensterkontakt (I, II, II Plus) | Bosch SHC (Core) | `binary_sensor.*` (door / window) | Tür oder Fenster |
| Bewegungsmelder (I, II) | Bosch SHC (Core) | `binary_sensor.*` (motion), Attribut `last_motion_detected` | Kegel, Haltezeit `hold` |
| Bewegungsmelder II – Präsenz | Bosch SHC (Core) | `binary_sensor.*_prasenz` | blaue Präsenzfläche |
| Rauchwarnmelder (I, II) | Bosch SHC (Core) | `binary_sensor.*` (smoke) | Alarm-Ringe |
| Außensirene | Bosch SHC (Core) | `binary_sensor.*_akustischer_alarm`, `*_visueller_alarm` | Sirenen-Symbol |
| Eyes Außenkamera II | [Bosch Smart Home Camera](https://github.com/mosandlt/Bosch-Smart-Home-Camera-Tool-HomeAssistant) (Marketplace) | `binary_sensor.*_bewegung`, `light.*_frontlicht` | Kegel + gelber Lichtkegel |
| Garagentor | beliebig | `cover.*` mit `open_state: open` | Schwingtor |
| Fremdgeräte (Arlo, Hue, Aqara …) | beliebig | `binary_sensor.*` | wie Bosch-Melder |

Im Einsatz getestet mit Smart Home Controller II, Tür-/Fensterkontakt II, Bewegungsmelder II, Rauchwarnmelder II, Außensirene und Eyes Außenkamera II auf Home Assistant 2026.12.

**Hinweis Kamera:** Die eingebaute HA-Integration „Bosch Smart Camera“ liefert keine Bewegung und kein Licht. Für Kegel und Lichtkegel brauchst du die Community-Integration „Bosch Smart Home Camera“. Mit Push (FCM) statt Polling kommen Licht und Bewegung ohne Verzögerung an.

## Installation

### Über HACS / Marketplace (benutzerdefiniertes Repository)

1. *Einstellungen → Marketplace → ⋮ → Benutzerdefinierte Repositories*
2. URL `https://github.com/andreasga67/bosch-alarm-floorplan-card`, Kategorie **Dashboard**
3. „Bosch Alarm Floorplan Card“ installieren und Browser-Cache leeren

### Manuell

1. [`dist/bosch-alarm-floorplan-card.js`](dist/bosch-alarm-floorplan-card.js) nach `/config/www/` kopieren
2. *Einstellungen → Dashboards → ⋮ → Ressourcen*: `/local/bosch-alarm-floorplan-card.js?v=1.1.0`, Typ **JavaScript-Modul**
3. Browser-Cache leeren

### Schnelltest

```yaml
type: custom:bosch-alarm-floorplan-card
```

Ohne weitere Konfiguration erscheint das Demo-Haus. Die Alarm-Buttons laden aus derselben Datei, eine zweite Ressource ist nicht nötig. Danach trägst du deine Geschosse und Entitäten ein (siehe [`examples/demo-haus.yaml`](examples/demo-haus.yaml)).

## Konfiguration

### Karte

| Option | Typ | Standard | Beschreibung |
|---|---|---|---|
| `title` | string | `Home` | Titel in der Kopfzeile, zugleich Schlüssel beim Speichern |
| `alarm_entity` | string | erste `alarm_control_panel.*` | Alarmanlage |
| `sim_entity` | string | `switch.presencesimulationservice` | Anwesenheitssimulation |
| `language` | `de` \| `en` | HA-Sprache | Sprache der Oberfläche |
| `px_per_m` | number | `81` | Zeicheneinheiten pro Meter (für Kegel und Reichweiten) |
| `exit_delay` | number | `30` | Fallback-Countdown in s, wenn keine Restzeit gemeldet wird |
| `viewbox` | `[x, y, w, h]` | Demo | sichtbarer Ausschnitt |
| `viewbox_mobile` | `[x, y, w, h]` | `viewbox` | Ausschnitt unter 700 px Fensterbreite |
| `floors` | list | Demo-Haus | Geschosse (siehe unten) |
| `doors`, `motion`, `smoke` | list | Demo | Sensoren |

### Geschoss (`floors[]`)

| Option | Beschreibung |
|---|---|
| `name` | Beschriftung, z. B. `ERDGESCHOSS` |
| `offset` | vertikaler Versatz in Einheiten; Geschosse werden untereinander gezeichnet |
| `outline` | Außenkontur als Punktliste `[[x, y], …]` (Geschoss-Koordinaten). Melder innerhalb werden auf das Gebäude beschnitten |
| `rooms` | `[Name, x1, y1, x2, y2]` je Raum |
| `areas` | Außenflächen: `kind` (`ext`, `pool`, `void`, `garage`), `rect: [x, y, w, h]` oder `path: "M… Z"`, optional `label`, `label_pos`, `rotate` |
| `stairs` | `rect: [x, y, w, h]`, `steps`, optional `vertical: true` |
| `label`, `label_mobile` | Position der Geschossbeschriftung |
| `svg` | optional eigenes SVG-Markup für Details |

### Tür / Fenster (`doors[]`)

Koordinaten sind **absolut**, also inklusive Geschoss-`offset`.

| Option | Beschreibung |
|---|---|
| `entity`, `name` | Entität und Beschriftung |
| `x1, y1, x2, y2` | Öffnung in der Wand (horizontal oder vertikal) |
| `hinge` | `0` / `1`: Anschlag an Punkt 1 oder 2 |
| `side` | `1` / `-1`: Öffnungsrichtung (Innenseite) |
| `slide: true` | Schiebetür |
| `tilt: true` | Garagen-Schwingtor, mit `depth` (m, Standard 2,2) |
| `open_state` | Zustand für „offen“, Standard `on`; für `cover` auf `open` setzen |
| `lside` | Seite der Beschriftung bei senkrechten Öffnungen |

### Melder (`motion[]`)

| Option | Standard | Beschreibung |
|---|---|---|
| `entity`, `name` | – | Bewegung |
| `x`, `y` | – | Position (absolut) |
| `dir` | `90` | Blickrichtung in Grad (0 = rechts, 90 = unten) |
| `fov` | `90` | Öffnungswinkel |
| `range` | `6.5` | Reichweite in m |
| `hold` | `5` | Sekunden „rot“ nach der letzten gemeldeten Bewegung (Bosch hält „an“ sehr lange) |
| `presence` | – | Präsenz-Entität (blaue Fläche, 7 m) |
| `light` | – | Licht-Entität (gelber Kegel) |
| `lrange`, `lfov` | `6`, `fov` | Länge und Winkel des Lichtkegels |

### Rauchmelder / Sirene (`smoke[]`)

`entity`, `name`, `x`, `y`, optional `also: [weitere Entitäten]` und `kind: siren`.

### Alarm-Button (`custom:bosch-alarm-button-card`)

Vollständige Reihe mit 6 Buttons: [`examples/alarm-buttons.yaml`](examples/alarm-buttons.yaml).

```yaml
type: custom:bosch-alarm-button-card
name: Vollschutz
icon: mdi:shield-lock
color: "#C62828"
status_entity: alarm_control_panel.bosch_alarm
active_state: armed_away
perform_action: alarm_control_panel.alarm_arm_away
target: { entity_id: alarm_control_panel.bosch_alarm }
confirm_text: Vollschutz scharf schalten?
grid_options: { columns: 4 }
```

| Option | Standard | Beschreibung |
|---|---|---|
| `name`, `icon` | – | Beschriftung und MDI-Symbol |
| `perform_action` | – | Aktion beim Tippen, z. B. `alarm_control_panel.alarm_arm_away`, `script.turn_on` |
| `target`, `data` | – | Ziel und Daten der Aktion |
| `toggle_entity` | – | statt `perform_action`: schaltet die Entität um (z. B. Simulation), Farbe/Symbol wechseln bei „an“ |
| `status_entity` | – | Entität für die Statuszeile, z. B. die Alarmanlage |
| `active_state` | – | Zustand(e) von `status_entity`, bei denen der Button als aktiv markiert wird |
| `confirm` | `true` (bei `toggle_entity`: `false`) | Sicherheitsabfrage vor der Aktion |
| `confirm_text` | „… wirklich ausführen?“ | Text der Sicherheitsabfrage |
| `color`, `text_color` | `#18AAD7`, `#fff` | Farben |
| `color_on`, `text_color_on`, `icon_on` | – | Farben/Symbol im aktiven Zustand |
| `show_state` | `true` | Statuszeile ausblenden mit `false` |
| `status_label` | – | Präfix der Statuszeile |

Die Buttons sind quadratisch und skalieren mit der Spaltenbreite. In einer Section mit `column_span: 2` passen 6 Buttons mit `columns: 4` in eine Reihe.

## Grundriss erstellen

1. Grundriss (Bauplan, Foto, Skizze) maßstäblich anlegen: 1 m = 81 Einheiten (`px_per_m`).
2. Pro Geschoss Kontur und Räume eintragen, weitere Geschosse mit `offset` darunter setzen.
3. Sensoren grob platzieren, dann im Bearbeitungsmodus (✎) an die richtige Stelle ziehen und speichern.

Schneller geht es mit dem **Claude-Skill** [`bosch-alarm-floorplan`](skill/bosch-alarm-floorplan/SKILL.md): Er liest deine Bosch-Entitäten aus, übersetzt eine Grundriss-Skizze in Koordinaten und schreibt die Kartenkonfiguration.

## Entwicklung

```
dist/bosch-alarm-floorplan-card.js   Grundriss- und Button-Karte (ES-Modul, keine Abhängigkeiten)
examples/demo-haus.yaml              vollständige Beispielkonfiguration Grundriss
examples/alarm-buttons.yaml          Reihe mit 6 Alarm-Buttons + Grundriss
skill/bosch-alarm-floorplan/         Claude-Skill zum Aufbau eines Grundrisses
docs/                                Screenshots und Animationen
```

- Kein Build-Schritt. Änderungen direkt in `dist/` und Version in `BAFC_VERSION` sowie `CHANGELOG.md` anheben.
- Lokaler Test ohne Home Assistant: Karte in eine HTML-Seite laden, `card.setConfig({})` aufrufen und ein Mock-`hass`-Objekt (`states`, `language`, `callWS`, `callService`) setzen. So entstehen auch die GIFs in `docs/`.
- Issues und Pull Requests sind willkommen.

## Haftungsausschluss

Kein offizielles Produkt der Robert Bosch GmbH. „Bosch“ und „Bosch Smart Home“ sind Marken ihrer Inhaber. Die Karte ist eine Visualisierung und ersetzt keine Alarmanlage oder deren App.

## Lizenz

[MIT](LICENSE)
