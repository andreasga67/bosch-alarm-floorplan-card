# Changelog

## 1.1.0 – 2026-12-16
- Neue Karte `custom:bosch-alarm-button-card` in derselben Datei: Buttons für Vollschutz, Teilschutz, Individuell, Alarm aus, Anwesenheitssimulation und eigene Szenen.
- Sicherheitsabfrage, Statuszeile, aktiver Rahmen über `active_state`, Umschalter mit eigener Farbe/Symbol (`toggle_entity`, `color_on`, `icon_on`).
- Beispiel `examples/alarm-buttons.yaml`, Animation `docs/buttons.gif`.

## 1.0.0 – 2026-12-16
- Erste öffentliche Version.
- Geschosse, Räume, Außenflächen und Treppen frei konfigurierbar (`floors`).
- Türen/Fenster (Drehflügel, Schiebetür, Garagen-Schwingtor), Bewegungsmelder mit Erfassungskegel, Präsenzfläche und Kameralicht, Rauchmelder und Außensirene.
- Alarmzustände: Countdown beim Scharfschalten und bei Eingangsverzögerung, Scharf-Rahmen mit Scan, Auslösung, Anwesenheitssimulation.
- Öffnungsverlauf der letzten 12 h je Tür, Zoom/Pan, Bearbeitungsmodus zum Verschieben der Sensoren.
- Oberfläche Deutsch und Englisch (automatisch nach HA-Sprache).
