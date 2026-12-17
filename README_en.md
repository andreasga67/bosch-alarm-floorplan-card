# Bosch Alarm Floorplan Card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/)
![Version](https://img.shields.io/badge/version-1.1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

🇩🇪 [Deutsche Version](README.md)

Animated floor plan for **Home Assistant** with the **Bosch Smart Home alarm system**. The card shows doors, windows, motion detectors, smoke detectors, siren and cameras live on your floor plan. It visualizes the alarm state: arming countdown, armed frame, entry delay, triggered alarm and presence simulation.

It comes with **alarm buttons** to arm and disarm the Bosch profiles, toggle presence simulation and run your own scenes. Both cards live in one JavaScript file with no dependencies, optimized for desktop and mobile. A **Claude skill** builds the floor plan for any house ([`skill/`](skill/bosch-alarm-floorplan/SKILL.md)).

| Alarm system: arming, entry delay, triggered | Live: camera light, garage door, motion, presence, smoke, simulation |
|---|---|
| ![Alarm animation](docs/alarm.gif) | ![Live animation](docs/live.gif) |

**Alarm buttons + floor plan:** full protection with countdown, disarm, partial protection, simulation

<img src="docs/buttons.gif" width="560" alt="Alarm buttons with floor plan">

<details>
<summary>Screenshots desktop and mobile</summary>

| Desktop | Mobile |
|---|---|
| <img src="docs/screenshot-desktop.png" width="520" alt="Desktop view"> | <img src="docs/screenshot-mobile.png" width="260" alt="Mobile view"> |

</details>

> All screenshots show a **fictional demo house**. Do not publish the floor plan of your real home: the location of doors, detectors and cameras is security-relevant.

---

## Features

- **Doors & windows**: hinged sashes swing open, sliding doors slide, the up-and-over garage door retracts. Green = closed, red = open. Up to 3 dots below each door show openings in the last 12 h (red = system was armed). Tap to see the times.
- **Motion detectors**: detection cone with direction, field of view and range. The cone pulses red on motion.
- **Presence** (Bosch Motion Detector II): subtle blue area while "present" is reported.
- **Camera light**: yellow light cone while the outdoor camera light is on.
- **Smoke detectors & outdoor siren**: alarm rings on smoke or a triggered siren.
- **Alarm system**:
  - *Arming*: countdown overlay with remaining time and "Cancel" (disarm)
  - *Armed*: red breathing frame and scan animation
  - *Entry delay*: countdown "Alarm about to trigger" with "Disarm"
  - *Triggered*: fast pulsing red frame
- **Presence simulation**: yellow frame, randomly "lit" rooms.
- **Controls**: pinch zoom and pan (double tap resets). In edit mode (✎) you drag sensors into place; a tap rotates detectors by 45°. "Save" writes the positions to the dashboard configuration.
- **Alarm buttons**: square buttons for full protection, partial protection, custom, disarm, simulation and your own scenes. With confirmation dialog, status line and frame while the profile is active.
- **Language**: German and English, automatically from the HA language or via `language`.

## Supported devices

The card only reads entities. It works with any integration that provides matching entities. Bosch specifics (countdown remaining time, presence, motion hold time, camera light) are built in.

| Device | Integration | Entity / entities | Display |
|---|---|---|---|
| Smart Home Controller (I / II) – alarm system | Bosch SHC (Core) | `alarm_control_panel.*` with `remaining_time_until_armed` | Countdown, armed frame, triggered |
| Smart Home Controller – alarm profiles | Bosch SHC (Core) | `alarm_arm_away` = full, `alarm_arm_home` = partial, `alarm_arm_custom_bypass` = custom, `alarm_disarm` | Alarm buttons |
| Smart Home Controller – presence simulation | Bosch SHC (Core) | `switch.presencesimulationservice` | Simulation (frame + button) |
| Door/window contact (I, II, II Plus) | Bosch SHC (Core) | `binary_sensor.*` (door / window) | Door or window |
| Motion detector (I, II) | Bosch SHC (Core) | `binary_sensor.*` (motion), attribute `last_motion_detected` | Cone, hold time `hold` |
| Motion detector II – presence | Bosch SHC (Core) | `binary_sensor.*_prasenz` | Blue presence area |
| Smoke detector (I, II) | Bosch SHC (Core) | `binary_sensor.*` (smoke) | Alarm rings |
| Outdoor siren | Bosch SHC (Core) | `binary_sensor.*_akustischer_alarm`, `*_visueller_alarm` | Siren icon |
| Eyes outdoor camera II | [Bosch Smart Home Camera](https://github.com/mosandlt/Bosch-Smart-Home-Camera-Tool-HomeAssistant) (HACS / Marketplace) | `binary_sensor.*_bewegung`, `light.*_frontlicht` | Cone + yellow light cone |
| Garage door | any | `cover.*` with `open_state: open` | Up-and-over door |
| Third-party devices (Arlo, Hue, Aqara …) | any | `binary_sensor.*` | Like Bosch detectors |

Entity names above are from a German HA installation; yours may differ depending on your language.

Tested in daily use with Smart Home Controller II, door/window contact II, motion detector II, smoke detector II, outdoor siren and Eyes outdoor camera II on Home Assistant 2026.12.

**Camera note:** the built-in HA integration "Bosch Smart Camera" provides no motion and no light. For the cone and light cone you need the community integration "Bosch Smart Home Camera". With push (FCM) instead of polling, light and motion arrive without delay.

## Installation

### Via HACS (custom repository)

1. *Settings → Marketplace (HACS) → ⋮ → Custom repositories*
2. URL `https://github.com/andreasga67/bosch-alarm-floorplan-card`, type **Dashboard**
3. Install "Bosch Alarm Floorplan Card" and clear the browser cache

### Manual

1. Copy [`dist/bosch-alarm-floorplan-card.js`](dist/bosch-alarm-floorplan-card.js) to `/config/www/`
2. *Settings → Dashboards → ⋮ → Resources*: `/local/bosch-alarm-floorplan-card.js?v=1.1.0`, type **JavaScript module**
3. Clear the browser cache

### Quick test

```yaml
type: custom:bosch-alarm-floorplan-card
```

Without further configuration the demo house appears. The alarm buttons load from the same file; no second resource is needed. Then add your floors and entities (see [`examples/demo-haus.yaml`](examples/demo-haus.yaml)).

## Configuration

### Card

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | string | `Home` | Title in the header, also the key when saving |
| `alarm_entity` | string | first `alarm_control_panel.*` | Alarm system |
| `sim_entity` | string | `switch.presencesimulationservice` | Presence simulation |
| `language` | `de` \| `en` | HA language | UI language |
| `px_per_m` | number | `81` | Drawing units per metre (for cones and ranges) |
| `exit_delay` | number | `30` | Fallback countdown in s if no remaining time is reported |
| `viewbox` | `[x, y, w, h]` | demo | Visible area |
| `viewbox_mobile` | `[x, y, w, h]` | `viewbox` | Visible area below 700 px window width |
| `floors` | list | demo house | Floors (see below) |
| `doors`, `motion`, `smoke` | list | demo | Sensors |

### Floor (`floors[]`)

| Option | Description |
|---|---|
| `name` | Label, e.g. `GROUND FLOOR` |
| `offset` | Vertical offset in units; floors are drawn below each other |
| `outline` | Outer contour as point list `[[x, y], …]` (floor coordinates). Detectors inside are clipped to the building |
| `rooms` | `[name, x1, y1, x2, y2]` per room |
| `areas` | Outdoor areas: `kind` (`ext`, `pool`, `void`, `garage`), `rect: [x, y, w, h]` or `path: "M… Z"`, optional `label`, `label_pos`, `rotate` |
| `stairs` | `rect: [x, y, w, h]`, `steps`, optional `vertical: true` |
| `label`, `label_mobile` | Position of the floor label |
| `svg` | Optional custom SVG markup for details |

### Door / window (`doors[]`)

Coordinates are absolute, i.e. including the floor `offset`.

| Option | Description |
|---|---|
| `entity`, `name` | Entity and label |
| `x1, y1, x2, y2` | Opening in the wall (horizontal or vertical) |
| `hinge` | `0` / `1`: hinge at point 1 or 2 |
| `side` | `1` / `-1`: opening direction (inside) |
| `slide: true` | Sliding door |
| `tilt: true` | Up-and-over garage door, with `depth` (m, default 2.2) |
| `open_state` | State for "open", default `on`; set to `open` for `cover` |
| `lside` | Label side for vertical openings |

### Detector (`motion[]`)

| Option | Default | Description |
|---|---|---|
| `entity`, `name` | – | Motion |
| `x`, `y` | – | Position (absolute) |
| `dir` | `90` | Viewing direction in degrees (0 = right, 90 = down) |
| `fov` | `90` | Field of view |
| `range` | `6.5` | Range in m |
| `hold` | `5` | Seconds "red" after the last reported motion (Bosch keeps "on" for a long time) |
| `presence` | – | Presence entity (blue area, 7 m) |
| `light` | – | Light entity (yellow cone) |
| `lrange`, `lfov` | `6`, `fov` | Length and angle of the light cone |

### Smoke detector / siren (`smoke[]`)

`entity`, `name`, `x`, `y`, optional `also: [more entities]` and `kind: siren`.

### Alarm button (`custom:bosch-alarm-button-card`)

Full row with 6 buttons: [`examples/alarm-buttons.yaml`](examples/alarm-buttons.yaml).

```yaml
type: custom:bosch-alarm-button-card
name: Full protection
icon: mdi:shield-lock
color: "#C62828"
status_entity: alarm_control_panel.bosch_alarm
active_state: armed_away
perform_action: alarm_control_panel.alarm_arm_away
target: { entity_id: alarm_control_panel.bosch_alarm }
confirm_text: Arm full protection?
grid_options: { columns: 4 }
```

| Option | Default | Description |
|---|---|---|
| `name`, `icon` | – | Label and MDI icon |
| `perform_action` | – | Action on tap, e.g. `alarm_control_panel.alarm_arm_away`, `script.turn_on` |
| `target`, `data` | – | Target and data of the action |
| `toggle_entity` | – | Instead of `perform_action`: toggles the entity (e.g. simulation); colour/icon change when "on" |
| `status_entity` | – | Entity for the status line, e.g. the alarm system |
| `active_state` | – | State(s) of `status_entity` in which the button is marked active |
| `confirm` | `true` (with `toggle_entity`: `false`) | Confirmation dialog before the action |
| `confirm_text` | "… really run?" | Text of the confirmation dialog |
| `color`, `text_color` | `#18AAD7`, `#fff` | Colours |
| `color_on`, `text_color_on`, `icon_on` | – | Colours/icon in active state |
| `show_state` | `true` | Hide the status line with `false` |
| `status_label` | – | Prefix of the status line |

The buttons are square and scale with the column width. In a section with `column_span: 2`, 6 buttons with `columns: 4` fit in one row.

## Creating your floor plan

1. Draw the floor plan (building plan, photo, sketch) to scale: 1 m = 81 units (`px_per_m`).
2. Enter outline and rooms per floor; place further floors below with `offset`.
3. Place sensors roughly, then drag them into position in edit mode (✎) and save.

Faster with the Claude skill [`bosch-alarm-floorplan`](skill/bosch-alarm-floorplan/SKILL.md): it reads your Bosch entities, turns a floor plan sketch into coordinates and writes the card configuration.

## Development

| Path | Content |
|---|---|
| `dist/bosch-alarm-floorplan-card.js` | Floor plan and button card (ES module, no dependencies) |
| `examples/demo-haus.yaml` | Complete example configuration floor plan |
| `examples/alarm-buttons.yaml` | Row of 6 alarm buttons + floor plan |
| `skill/bosch-alarm-floorplan/` | Claude skill for building a floor plan |
| `docs/` | Screenshots and animations |

No build step. Edit `dist/` directly and bump the version in `BAFC_VERSION` and `CHANGELOG.md`.

Local test without Home Assistant: load the card in an HTML page, call `card.setConfig({})` and set a mock `hass` object (`states`, `language`, `callWS`, `callService`). This is also how the GIFs in `docs/` are made.

Issues and pull requests are welcome.

## Disclaimer

Not an official product of Robert Bosch GmbH. "Bosch" and "Bosch Smart Home" are trademarks of their respective owners. The card is a visualization and does not replace an alarm system or its app.

## License

MIT
