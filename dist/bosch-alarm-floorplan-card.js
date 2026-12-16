/*
 * Bosch Alarm Floorplan Card for Home Assistant
 * Animated floor plan for Bosch Smart Home (SHC) alarm systems (custom:bosch-alarm-floorplan-card)
 * plus alarm action buttons (custom:bosch-alarm-button-card): door/window contacts,
 * motion detectors with presence, smoke detectors, outdoor siren, camera motion + light,
 * arming countdown, triggered state and presence simulation.
 * https://github.com/andreasga67/bosch-alarm-floorplan-card · MIT License
 */
const BAFC_VERSION = '1.1.0';

/* Fictional demo house – used when the card config has no `floors` */
const BAFC_DEMO = {
  title: 'Demo-Haus',
  px_per_m: 81,
  viewbox: [-120, -420, 2200, 3000],
  viewbox_mobile: [180, -420, 1860, 3100],
  floors: [
    {
      name: 'ERDGESCHOSS', offset: 0, label: [-100, 150], label_mobile: [200, 150],
      outline: [[300, 200], [1500, 200], [1500, 1000], [300, 1000]],
      rooms: [
        ['Küche', 300, 200, 700, 560], ['Essen', 300, 560, 700, 1000], ['Diele', 700, 200, 1000, 600],
        ['Büro', 1000, 200, 1500, 600], ['Wohnen', 700, 600, 1500, 1000]
      ],
      areas: [
        { kind: 'ext', rect: [300, 1010, 1200, 170], label: 'TERRASSE' },
        { kind: 'ext', rect: [1040, -400, 500, 590], label: 'EINFAHRT' },
        { kind: 'garage', path: 'M1560 -400 H1960 V190 H1560 Z', label: 'Garage', label_pos: [1810, -330] },
        { kind: 'pool', rect: [-80, 1200, 760, 240], label: 'POOL' }
      ],
      stairs: [{ rect: [740, 420, 240, 120], steps: 8 }]
    },
    {
      name: 'OBERGESCHOSS', offset: 1500, label: [-100, 150], label_mobile: [200, 150],
      outline: [[300, 200], [1500, 200], [1500, 1000], [300, 1000]],
      rooms: [
        ['Kind 1', 300, 200, 700, 600], ['Kind 2', 300, 600, 700, 1000], ['Flur', 700, 200, 1000, 600],
        ['Bad', 1000, 200, 1500, 520], ['Schlafen', 700, 600, 1500, 1000]
      ],
      areas: [{ kind: 'void', rect: [1000, 520, 500, 80], label: 'ANKLEIDE' }],
      stairs: [{ rect: [740, 420, 240, 120], steps: 8 }]
    }
  ],
  doors: [
    { entity: 'binary_sensor.front_door', name: 'Haustür', x1: 790, y1: 200, x2: 900, y2: 200, hinge: 1, side: 1 },
    { entity: 'binary_sensor.terrace_door', name: 'Terrassentür', x1: 950, y1: 1000, x2: 1200, y2: 1000, hinge: 0, side: 1, slide: true },
    { entity: 'cover.garage_door', name: 'Garagentor', x1: 1560, y1: -330, x2: 1560, y2: 120, hinge: 0, side: 1, tilt: true, open_state: 'open' },
    { entity: 'binary_sensor.office_window', name: 'Fenster Büro', x1: 1500, y1: 300, x2: 1500, y2: 460, hinge: 0, side: -1, lside: 1 },
    { entity: 'binary_sensor.kid_1_window', name: 'Fenster Kind 1', x1: 300, y1: 1800, x2: 300, y2: 1960, hinge: 0, side: 1, lside: -1 },
    { entity: 'binary_sensor.bedroom_window', name: 'Fenster Schlafen', x1: 1000, y1: 2500, x2: 1250, y2: 2500, hinge: 0, side: 1, slide: true }
  ],
  motion: [
    { entity: 'binary_sensor.hall_motion', presence: 'binary_sensor.hall_presence', name: 'Diele', x: 980, y: 230, dir: 135, range: 6 },
    { entity: 'binary_sensor.living_motion', presence: 'binary_sensor.living_presence', name: 'Wohnen', x: 1480, y: 980, dir: 225, range: 9 },
    { entity: 'binary_sensor.driveway_camera_motion', light: 'light.driveway_camera_front_light', name: 'Kamera', x: 1550, y: 170, dir: 225, range: 8, fov: 110, lrange: 6 },
    { entity: 'binary_sensor.landing_motion', presence: 'binary_sensor.landing_presence', name: 'Flur', x: 720, y: 1720, dir: 45, range: 5 }
  ],
  smoke: [
    { entity: 'binary_sensor.smoke_ground_floor', name: 'Rauch EG', x: 500, y: 380 },
    { entity: 'binary_sensor.smoke_upper_floor', name: 'Rauch OG', x: 850, y: 1880 },
    { entity: 'binary_sensor.outdoor_siren_acoustic_alarm', also: ['binary_sensor.outdoor_siren_visual_alarm'], name: 'Sirene', kind: 'siren', x: 1450, y: 130 }
  ]
};

const BAFC_I18N = {
  en: {
    head: 'Floor plan', secured: 'secured', open: 'open', active: 'detector active', motion: 'motion / smoke', present: 'present',
    light: 'light on', hist: 'openings 12 h (red = armed)', drag: 'drag sensor = move · tap = rotate', cancel: 'Cancel', save: 'Save',
    zoom: 'Reset zoom', editt: 'Move sensors', noconn: 'no connection', noopen: 'no opening in 12 h', armedw: 'armed', total: 'total',
    arming: 'Alarm is arming', armingnow: 'Arming now …', entry: 'Alarm about to trigger', leave: 'Leave the house now',
    disarmnow: 'Disarm now', abort: 'Cancel', disarm: 'Disarm', siren: 'Siren active', fire: 'Smoke alarm', nopen: n => `${n} open`,
    moving: 'Motion', allok: 'all secured', trig: 'Alarm triggered', armed: 'Armed', pend: 'Arming', sim: 'Simulation',
    alarm: 'ALARM', ready: 'ready', ok: 'ok', saved: 'Saved', savefail: 'Saving failed: ', notfound: 'Card not found'
  },
  de: {
    head: 'Grundriss', secured: 'gesichert', open: 'geöffnet', active: 'Melder aktiv', motion: 'Bewegung / Rauch', present: 'anwesend',
    light: 'Licht an', hist: 'Öffnungen 12 h (rot = Anlage scharf)', drag: 'Sensor ziehen = verschieben · antippen = drehen', cancel: 'Abbrechen', save: 'Speichern',
    zoom: 'Zoom zurücksetzen', editt: 'Sensoren verschieben', noconn: 'keine Verbindung', noopen: 'keine Öffnung in 12 h', armedw: 'scharf', total: 'insgesamt',
    arming: 'Alarm wird scharf', armingnow: 'Wird jetzt scharf …', entry: 'Alarm gleich ausgelöst', leave: 'Haus jetzt verlassen',
    disarmnow: 'Jetzt unscharf schalten', abort: 'Abbrechen', disarm: 'Unscharf schalten', siren: 'Sirene aktiv', fire: 'Rauchalarm', nopen: n => `${n} geöffnet`,
    moving: 'Bewegung', allok: 'alles gesichert', trig: 'Alarm ausgelöst', armed: 'Scharf', pend: 'Wird scharf', sim: 'Simulation',
    alarm: 'ALARM', ready: 'bereit', ok: 'ok', saved: 'Gespeichert', savefail: 'Speichern fehlgeschlagen: ', notfound: 'Karte nicht gefunden'
  }
};

const BAFC_CSS = `
  :host { display:block; }
  ha-card { position:relative; overflow:hidden; background: radial-gradient(120% 90% at 50% 0%, #5b6470 0%, #2a2f36 45%, #15171b 100%); color:#fff; }
  .hd { display:flex; justify-content:space-between; align-items:center; padding:12px 14px 0 18px; font-size:13px; letter-spacing:.12em; text-transform:uppercase; color:#b9bec5; gap:10px; }
  .hd b { color:#fff; font-weight:600; letter-spacing:.06em; }
  .hr { display:flex; align-items:center; gap:10px; }
  button { font:600 12px system-ui,-apple-system,sans-serif; letter-spacing:.06em; color:#fff; background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.25); border-radius:14px; padding:5px 12px; cursor:pointer; }
  button.pri { background:#3ecf8e; border-color:#3ecf8e; color:#15171b; }
  button.ed { width:30px; height:30px; padding:0; border-radius:50%; font-size:15px; }
  svg { width:100%; height:auto; display:block; }
  .edit .sens { touch-action:none; }
  .out { fill:#23262b; stroke:#e9e4d6; stroke-width:16; stroke-linejoin:round; }
  .room { fill:#2b2f35; stroke:#7c838c; stroke-width:5; }
  .ext { fill:#1c1f23; stroke:#3a3f46; stroke-width:4; stroke-dasharray:14 10; }
  .pool { fill:#1d3a4a; stroke:#4b88a6; stroke-width:5; }
  .gar { fill:#22252a; stroke:#e9e4d6; stroke-width:12; stroke-linejoin:round; }
  .rl { fill:#b9bec5; font:600 30px system-ui,-apple-system,sans-serif; text-anchor:middle; dominant-baseline:middle; letter-spacing:2px; text-transform:uppercase; opacity:.8; }
  .xl { fill:#6f767f; font:600 calc(28px * var(--k, 1)) system-ui,-apple-system,sans-serif; text-anchor:middle; dominant-baseline:middle; letter-spacing:2px; }
  .st { stroke:#545b64; stroke-width:4; }
  .void { fill:#1a1d21; stroke:#3a3f46; stroke-width:4; }
  .fl { fill:#e9e4d6; font:700 calc(34px * var(--k, 1)) system-ui,-apple-system,sans-serif; letter-spacing:4px; }
  .gap { stroke:#23262b; stroke-width:22; stroke-linecap:butt; }
  .lf { stroke:#3ecf8e; stroke-width:10; stroke-linecap:round; }
  .sl { fill:#3ecf8e; }
  .leaf { transform-origin:0 0; transition: transform .7s cubic-bezier(.3,1.4,.5,1); }
  .dot { fill:#3ecf8e; stroke:#15171b; stroke-width:5; transition: fill .3s; }
  .dl { fill:#fff; font:600 calc(26px * var(--k, 1)) system-ui,-apple-system,sans-serif; text-anchor:middle; dominant-baseline:middle; paint-order:stroke; stroke:#15171b; stroke-width:calc(6px * var(--k, 1)); }
  .ds { fill:#b9bec5; font:500 calc(22px * var(--k, 1)) system-ui,-apple-system,sans-serif; text-anchor:middle; dominant-baseline:middle; paint-order:stroke; stroke:#15171b; stroke-width:calc(6px * var(--k, 1)); }
  .door.on .lf { stroke:#ff7a6b; }
  .door.on .sl { fill:#ff7a6b; }
  .door.on .dot { fill:#ff7a6b; animation: blink 1.2s ease-in-out infinite; }
  .door.on .leaf { transform: rotate(var(--sw)); }
  .door.on.slide .leaf { transform: translateX(var(--sl)); }
  .door.on.tilt .leaf { transform: translate(var(--tx), var(--ty)); }
  .door.na .dot, .mot.na .core { fill:#6f767f; }
  .core { fill:#c9cdd2; stroke:#15171b; stroke-width:5; transition: fill .3s; }
  .arc { fill:none; stroke:#c9cdd2; stroke-width:27; stroke-linecap:round; opacity:0; transform-origin:0 0; transform:scale(1); animation: sweep 10s ease-out infinite; }
  .a2 { animation-delay:1s; } .a3 { animation-delay:2s; }
  .cone { fill:#c9cdd2; opacity:.035; stroke:none; pointer-events:none; }
  .mot.on .cone { fill:#ff7a6b; opacity:.12; }
  .arc { pointer-events:none; }
  .mot.on .core { fill:#ff7a6b; }
  .mot.on .arc { stroke:#ff7a6b; animation: seen 2.5s ease-out infinite; }
  .mot.on .a2 { animation-delay:.83s; } .mot.on .a3 { animation-delay:1.67s; }
  .pzone { fill:#18AAD7; opacity:0; stroke:none; pointer-events:none; transition: opacity .8s ease; }
  .mot.pres .pzone { opacity:.16; }
  .mot.pres .core { fill:#18AAD7; }
  .lzone { fill:#F9B200; opacity:0; stroke:none; pointer-events:none; transition: opacity .8s ease; }
  .mot.lit .lzone { opacity:.22; }
  .mot.lit:not(.on) .core { fill:#F9B200; }
  .mot.na .arc { animation:none; opacity:0; }
  @keyframes sweep { 0% { transform:scale(.06); opacity:0; } 2% { opacity:.9; } 35% { transform:scale(1); opacity:0; } 100% { transform:scale(1); opacity:0; } }
  @keyframes seen { 0% { transform:scale(.06); opacity:1; } 100% { transform:scale(1); opacity:0; } }
  @keyframes blink { 50% { opacity:.35; } }
  .smk .sb { fill:#c9cdd2; stroke:#15171b; stroke-width:5; }
  .smk .sd { fill:#6f767f; }
  .smk .ring { fill:none; stroke:#ff7a6b; stroke-width:34; opacity:0; transform-origin:0 0; pointer-events:none; }
  .smk.on .sb { fill:#ff7a6b; }
  .smk.on .ring { animation: alarm 1.8s ease-out infinite; }
  .smk.on .r2 { animation-delay:.6s; } .smk.on .r3 { animation-delay:1.2s; }
  .smk.na .sb { fill:#6f767f; }
  .sir .sb { fill:#ff9f43; }
  .sir.on .sb { fill:#ff4d3d; }
  .sir .ring { stroke:#ff4d3d; }
  .sir .sd { fill:#15171b; }
  @keyframes alarm { 0% { transform:scale(.1); opacity:1; } 100% { transform:scale(1); opacity:0; } }
  .hit { fill:transparent; }
  .edit .sens { cursor:grab; }
  .edit .arc { animation:none; opacity:.6; } .edit .a1 { transform:scale(.333); } .edit .a2 { transform:scale(.667); }
  .edit .hit { fill:rgba(127,178,255,.12); stroke:#7fb2ff; stroke-width:4; stroke-dasharray:10 8; }
  @media (prefers-reduced-motion: reduce) {
    .mot.on .arc { animation:none; opacity:1; } .arc { animation:none; opacity:.35; } .a1 { transform:scale(.333); } .a2 { transform:scale(.667); } .door.on .dot { animation:none; } .leaf { transition:none; }
  }
  .ft { padding:4px 18px 14px; font-size:12px; color:#b9bec5; display:flex; gap:16px; flex-wrap:wrap; align-items:center; }
  .ft i { display:inline-block; width:10px; height:10px; border-radius:50%; margin-right:6px; vertical-align:-1px; }
  .msg { color:#f2c14e; }
  /* Countdown overlay (exit / entry delay) */
  ha-card > svg { transition: filter .4s ease; }
  ha-card.pend > svg { filter: brightness(.55) saturate(.5); }
  .cd { position:absolute; left:0; right:0; top:52px; display:none; justify-content:center; padding:0 12px; z-index:3; pointer-events:none; }
  ha-card.pend .cd { display:flex; animation: cdIn .35s ease-out; }
  @keyframes cdIn { from { opacity:0; transform: translateY(-12px) scale(.96); } to { opacity:1; transform:none; } }
  .cdp { pointer-events:auto; display:flex; align-items:center; gap:20px; padding:18px 24px; border-radius:22px; background:rgba(21,23,27,.92); border:2px solid #ff9f43; box-shadow:0 12px 40px rgba(0,0,0,.5), 0 0 40px rgba(255,159,67,.25); max-width:100%; box-sizing:border-box; transition: border-color .3s, box-shadow .3s; }
  .cdr { position:relative; width:110px; height:110px; flex:none; }
  .cdr svg { width:100%; height:100%; transform: rotate(-90deg); }
  .cdb { fill:none; stroke:rgba(255,255,255,.12); stroke-width:10; }
  .cdf { fill:none; stroke:#ff9f43; stroke-width:10; stroke-linecap:round; stroke-dasharray:326.7; transition: stroke-dashoffset .25s linear, stroke .3s; }
  #cdn { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font:700 46px system-ui,-apple-system,sans-serif; color:#fff; font-variant-numeric: tabular-nums; }
  .cdt { display:flex; flex-direction:column; gap:4px; align-items:flex-start; }
  .cdt b { font:700 19px system-ui,-apple-system,sans-serif; letter-spacing:.03em; color:#fff; }
  .cdt small { font-size:13px; color:#b9bec5; }
  .cdt button { margin-top:8px; background:#ff9f43; border-color:#ff9f43; color:#15171b; font-size:13px; padding:8px 16px; border-radius:16px; }
  .cdp.hot { border-color:#ff4d3d; box-shadow:0 12px 40px rgba(0,0,0,.5), 0 0 50px rgba(255,77,61,.45); }
  .cdp.hot .cdf { stroke:#ff4d3d; }
  .cdp.hot #cdn { color:#ff6b5e; animation: blink 1s ease-in-out infinite; }
  .cdp.hot .cdt button { background:#ff4d3d; border-color:#ff4d3d; color:#fff; }
  @media (max-width: 420px) { .cdp { gap:14px; padding:14px 16px; } .cdr { width:84px; height:84px; } #cdn { font-size:36px; } .cdt b { font-size:16px; } }
  /* Status frame: armed (red, breathing) · arming (orange) · triggered (red, fast) · simulation (yellow) */
  ha-card::after { content:''; position:absolute; inset:0; border-radius:inherit; pointer-events:none; z-index:2; }
  ha-card.sim::after { box-shadow: inset 0 0 0 2px rgba(249,178,0,.75), inset 0 0 40px rgba(249,178,0,.2); }
  ha-card.armed::after { animation: shield 3.2s ease-in-out infinite; }
  ha-card.pend::after { box-shadow: inset 0 0 0 3px #ff9f43, inset 0 0 40px rgba(255,159,67,.25); animation: blink 1s ease-in-out infinite; }
  ha-card.trig::after { animation: trig .7s ease-in-out infinite; }
  @keyframes shield { 0%,100% { box-shadow: inset 0 0 0 2px rgba(255,77,61,.8), inset 0 0 26px rgba(255,77,61,.22); } 50% { box-shadow: inset 0 0 0 3px rgba(255,77,61,1), inset 0 0 70px rgba(255,77,61,.42); } }
  @keyframes trig { 0%,100% { box-shadow: inset 0 0 0 5px #ff4d3d, inset 0 0 140px rgba(255,77,61,.6); } 50% { box-shadow: inset 0 0 0 3px rgba(255,77,61,.4), inset 0 0 20px rgba(255,77,61,.15); } }
  .out { transition: stroke .8s ease; }
  ha-card.armed .out, ha-card.trig .out { stroke:#ff6b5e; }
  .scan { display:none; pointer-events:none; }
  ha-card.armed .scan, ha-card.trig .scan { display:inline; animation: scan 6s linear infinite; }
  ha-card.trig .scan { animation-duration: 2s; }
  @keyframes scan { 0% { transform: translateY(0); opacity:0; } 8% { opacity:1; } 92% { opacity:1; } 100% { transform: translateY(var(--scanh, 3000px)); opacity:0; } }
  .room { transition: fill 2.5s ease, stroke 2.5s ease, filter 2.5s ease; }
  .room.lit { fill:#4d3f16; stroke:#f9b200; filter: drop-shadow(0 0 22px rgba(249,178,0,.55)); }
  .mode { display:flex; gap:6px; }
  .mode b { font:700 11px system-ui,-apple-system,sans-serif; letter-spacing:.1em; text-transform:uppercase; padding:4px 10px; border-radius:12px; white-space:nowrap; }
  .mode .pa { background:#ff4d3d; color:#fff; animation: blink 2.4s ease-in-out infinite; }
  .mode .pa.p { background:#ff9f43; color:#15171b; }
  .mode .pa.t { animation-duration:.7s; }
  .mode .ps { background:#f9b200; color:#15171b; }
  @media (prefers-reduced-motion: reduce) {
    ha-card::after, .mode b { animation:none !important; } ha-card.armed::after { box-shadow: inset 0 0 0 3px #ff4d3d; } .scan { display:none !important; } .room { transition:none; }
  }
`;

class BoschAlarmFloorplanCard extends HTMLElement {
  setConfig(c) {
    c = c || {};
    const base = c.floors ? {} : BAFC_DEMO;
    const cfg = Object.assign({ title: 'Home', px_per_m: 81 }, base, c);
    ['doors', 'motion', 'smoke'].forEach(k => { cfg[k] = c[k] || base[k] || []; });
    if (!cfg.floors || !cfg.floors.length) throw new Error('bosch-alarm-floorplan-card: define at least one floor');
    if (!cfg.viewbox) cfg.viewbox = BAFC_DEMO.viewbox;
    this._cfg = JSON.parse(JSON.stringify(cfg));
    this._edit = false;
    this._msg = '';
    if (this.shadowRoot) { this._render(); this._update(); }
  }
  set hass(h) {
    this._hass = h;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
      this._compact = window.innerWidth < 700;
      this._render();
      window.addEventListener('resize', () => {
        const c = window.innerWidth < 700;
        if (c !== this._compact) { this._compact = c; this._vb = null; this._render(); this._update(); }
        this._fit();
      });
    }
    if (!this._drag) this._update();
    const sig = this._cfg.doors.map(d => (h.states[d.entity] || {}).last_changed).join('|');
    if (sig !== this._sig || !this._lastHist || Date.now() - this._lastHist > 300000) { this._sig = sig; this._loadHist(); }
  }

  async _loadHist() {
    if (!this._hass || this._histBusy) return;
    this._histBusy = true;
    try {
      const end = new Date(), start = new Date(end.getTime() - 12 * 3600e3);
      const al = this.alarmEntity;
      const ids = [...new Set(this._cfg.doors.map(d => d.entity)), al];
      const res = await this._hass.callWS({ type: 'history/history_during_period', start_time: start.toISOString(), end_time: end.toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false });
      const ts = x => (x.lu || x.lc) * 1000;
      const armedAt = t => { let s = null; for (const x of (res[al] || [])) { if (ts(x) <= t) s = x.s; else break; } return !!s && (s.startsWith('armed') || s === 'triggered'); };
      const hist = {};
      this._cfg.doors.forEach(d => {
        const arr = res[d.entity] || [], ev = [];
        const op = s => s === (d.open_state || 'on') || (d.open_state === 'open' && s === 'opening');
        const bad = s => s === 'unavailable' || s === 'unknown';
        for (let k = 1; k < arr.length; k++) if (op(arr[k].s) && !op(arr[k - 1].s) && !bad(arr[k - 1].s)) ev.push({ t: ts(arr[k]), armed: armedAt(ts(arr[k])) });
        hist[d.entity] = ev.reverse();
      });
      this._hist = hist; this._lastHist = Date.now();
    } catch (e) { /* history not available */ }
    this._histBusy = false;
    this._drawDots();
  }

  _drawDots() {
    const r = this.shadowRoot; if (!r || !this._hist) return;
    const now = Date.now();
    this._cfg.doors.forEach((d, i) => {
      const g = r.getElementById('dd' + i); if (!g) return;
      const ev = this._hist[d.entity] || [], n = Math.min(ev.length, 3);
      g.innerHTML = ev.slice(0, 3).map((e, k) => {
        const op = Math.max(.25, 1 - .75 * (now - e.t) / (12 * 3600e3));
        const more = k === 2 && ev.length > 3 ? ' stroke="#fff" stroke-width="4"' : '';
        return `<circle cx="${(k - (n - 1) / 2) * 28}" cy="0" r="10" fill="${e.armed ? '#ff4d3d' : '#c9cdd2'}" opacity="${op.toFixed(2)}"${more}/>`;
      }).join('');
    });
  }

  _showTimes(i) {
    const d = this._cfg.doors[i], ev = (this._hist && this._hist[d.entity]) || [];
    const f = t => new Date(t).toLocaleTimeString(this._hass && this._hass.language || undefined, { hour: '2-digit', minute: '2-digit' });
    this._msg = `${d.name}: ` + (ev.length ? ev.slice(0, 6).map(e => f(e.t) + (e.armed ? ` (${this.T.armedw})` : '')).join(' · ') + (ev.length > 6 ? ` … (${ev.length}×)` : '') : this.T.noopen);
    const m = this.shadowRoot.getElementById('msg'); if (m) m.textContent = this._msg;
    const svg = this.shadowRoot.querySelector('svg'), old = this.shadowRoot.getElementById('tip'); if (old) old.remove();
    const lines = [d.name, ...(ev.length ? ev.slice(0, 6).map(e => (e.armed ? '● ' : '○ ') + f(e.t) + (e.armed ? `  ${this.T.armedw}` : '')) : [this.T.noopen])];
    if (ev.length > 6) lines.push(`… ${this.T.total} ${ev.length}×`);
    const [tx, ty] = (this._dpos || [])[i] || [0, 0], W = 330, H = 30 + lines.length * 46;
    const v = this._vb || this.B, sc = Math.max(.35, v[2] / (this._compact ? 700 : 1100)), w = W * sc, h = H * sc;
    const x = Math.min(v[0] + v[2] - w - 10 * sc, Math.max(v[0] + 10 * sc, tx - w / 2));
    const y = Math.min(v[1] + v[3] - h - 10 * sc, Math.max(v[1] + 10 * sc, ty + 90));
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'tip';
    g.setAttribute('transform', `translate(${x} ${y}) scale(${sc})`);
    g.innerHTML = `<rect x="0" y="0" width="${W}" height="${H}" rx="18" fill="#15171b" fill-opacity=".94" stroke="#7c838c" stroke-width="3"/>` +
      lines.map((l, k) => `<text x="24" y="${50 + k * 46}" fill="${k ? (l.startsWith('●') ? '#ff7a6b' : '#e9e4d6') : '#fff'}" style="font:${k ? 500 : 700} ${k ? 30 : 32}px system-ui,-apple-system,sans-serif">${l}</text>`).join('');
    svg.appendChild(g);
    clearTimeout(this._tipT); this._tipT = setTimeout(() => g.remove(), 8000);
  }
  connectedCallback() { if (this.shadowRoot) this._fit(); }
  /* mobile: stretch the card to the screen edges */
  _fit() {
    const run = () => {
      if (!this._compact || !this.isConnected) { this.style.margin = ''; this.style.width = ''; return; }
      const p = this.parentElement || (this.getRootNode() || {}).host; if (!p) return;
      const r = p.getBoundingClientRect(), vw = document.documentElement.clientWidth || window.innerWidth;
      if (!r.width) return;
      const G = 8, l = Math.max(0, r.left - G), rr = Math.max(0, vw - r.right - G);
      this.style.marginLeft = -l + 'px'; this.style.marginRight = -rr + 'px';
      this.style.width = `calc(100% + ${l + rr}px)`;
    };
    requestAnimationFrame(run); setTimeout(run, 400); setTimeout(run, 1500);
  }
  disconnectedCallback() { clearInterval(this._simT); this._simT = null; clearInterval(this._cdT); this._cdT = null; }
  _cdTick() {
    const r = this.shadowRoot; if (!r || !this._cd) return;
    const { end, tot, arming } = this._cd, left = Math.max(0, end - Date.now());
    const $ = id => r.getElementById(id), p = r.querySelector('.cdp');
    const T = this.T;
    if ($('cdl')) $('cdl').textContent = arming ? (left > 0 ? T.arming : T.armingnow) : T.entry;
    if ($('cds')) $('cds').textContent = arming ? T.leave : T.disarmnow;
    if ($('cdx')) $('cdx').textContent = arming ? T.abort : T.disarm;
    if ($('cdn')) $('cdn').textContent = tot ? String(Math.ceil(left / 1000)) : '!';
    if ($('cdf')) $('cdf').style.strokeDashoffset = tot ? (326.7 * (1 - left / tot)).toFixed(1) : '0';
    if (p) p.classList.toggle('hot', !arming || !tot || left < 5500);
  }
  /* Presence simulation: light 2–3 random rooms, change every 5 s */
  _sim(on) {
    const r = this.shadowRoot; if (!r) return;
    if (!on) { clearInterval(this._simT); this._simT = null; r.querySelectorAll('.room.lit').forEach(e => e.classList.remove('lit')); return; }
    const step = () => {
      const rs = [...this.shadowRoot.querySelectorAll('.room')]; if (!rs.length) return;
      rs.forEach(e => { if (e.classList.contains('lit') && Math.random() < .5) e.classList.remove('lit'); });
      const want = 2 + Math.round(Math.random());
      for (let k = rs.filter(e => e.classList.contains('lit')).length, n = 0; k < want && n < 20; n++) {
        const e = rs[Math.floor(Math.random() * rs.length)]; if (!e.classList.contains('lit')) { e.classList.add('lit'); k++; }
      }
    };
    if (!r.querySelector('.room.lit')) step();
    if (!this._simT) this._simT = setInterval(step, 5000);
  }
  get B() { return (this._compact && this._cfg.viewbox_mobile) || this._cfg.viewbox; }
  get M() { return this._cfg.px_per_m || 81; }
  get T() { const l = this._cfg.language || ((this._hass && this._hass.language) || 'en').slice(0, 2); return BAFC_I18N[l] || BAFC_I18N.en; }
  get alarmEntity() {
    if (this._cfg.alarm_entity) return this._cfg.alarm_entity;
    const s = this._hass && Object.keys(this._hass.states).find(e => e.startsWith('alarm_control_panel.'));
    return s || 'alarm_control_panel.alarm';
  }
  /* floor bands: which floor a y coordinate belongs to, for clipping motion cones */
  _bands() {
    const F = this._cfg.floors, ys = f => f.outline.map(p => p[1] + (f.offset || 0)), B = this._cfg.viewbox;
    return F.map((f, i) => {
      const top = i ? (Math.max(...ys(F[i - 1])) + Math.min(...ys(f))) / 2 : B[1] - 2000;
      const bot = i < F.length - 1 ? (Math.max(...ys(f)) + Math.min(...ys(F[i + 1]))) / 2 : B[1] + B[3] + 2000;
      return [top, bot];
    });
  }
  get K() { return this._compact ? 1.5 : 1; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 'full', rows: 'auto' }; }

  _doorSvg(d, i) {
    const len = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
    const horiz = Math.abs(d.y2 - d.y1) < 1;
    const hx = d.hinge ? d.x2 : d.x1, hy = d.hinge ? d.y2 : d.y1;
    const ang0 = horiz ? (d.hinge ? 180 : 0) : (d.hinge ? 270 : 90);
    /* up-and-over garage door: the leaf moves inwards, perpendicular to the wall (side = inner side) */
    const ar = ang0 * Math.PI / 180, nx = horiz ? 0 : (d.side || 1), ny = horiz ? (d.side || 1) : 0, dep = (d.depth || 2.2) * this.M;
    const ttx = Math.round((nx * Math.cos(ar) + ny * Math.sin(ar)) * dep), tty = Math.round((-nx * Math.sin(ar) + ny * Math.cos(ar)) * dep);
    const lx = (d.x1 + d.x2) / 2, ly = (d.y1 + d.y2) / 2;
    const K = this.K, off = 58 * K * (d.lside || d.side || 1);
    let tx = horiz ? lx : lx + off * 1.6, ty = horiz ? ly + off : ly;
    const B = this.B, half = Math.max(d.name.length * 8, 70) * K;
    if (!horiz && (tx + half > B[0] + B[2] || tx - half < B[0])) tx = lx - off * 1.6;
    tx = Math.min(B[0] + B[2] - half - 8, Math.max(B[0] + half + 8, tx));
    (this._dpos = this._dpos || [])[i] = [tx, ty];
    return `<g class="door sens${d.tilt ? ' tilt' : d.slide ? ' slide' : ''}" id="d${i}" data-k="d" data-i="${i}">
      <rect class="hit" x="${Math.min(d.x1, d.x2) - 30 * K}" y="${Math.min(d.y1, d.y2) - 30 * K}" width="${Math.abs(d.x2 - d.x1) + 60 * K}" height="${Math.abs(d.y2 - d.y1) + 60 * K}" rx="12"/>
      <line class="gap" x1="${d.x1}" y1="${d.y1}" x2="${d.x2}" y2="${d.y2}"/>
      <g transform="translate(${hx} ${hy}) rotate(${ang0})">
        <g class="leaf" style="--sw:${(d.side || 1) * (d.hinge ? -1 : 1) * (horiz ? 1 : -1) * 70}deg;--sl:${Math.round(len * 0.8)}px;--tx:${ttx}px;--ty:${tty}px">
          ${d.slide || d.tilt ? `<rect class="sl" x="0" y="-7" width="${len}" height="14" rx="4"/>` : `<line class="lf" x1="0" y1="0" x2="${len}" y2="0"/>`}
        </g>
      </g>
      <circle class="dot" cx="${lx}" cy="${ly}" r="${16 * K}"/>
      <text class="dl" x="${tx}" y="${ty}">${d.name}</text>
      <text class="ds" x="${tx}" y="${ty + 34 * K}" id="ds${i}"></text>
      <g class="dots" id="dd${i}" transform="translate(${tx} ${ty + 66 * K}) scale(${K})"></g>
      <rect class="hit2" x="${tx - 120 * K}" y="${ty - 30 * K}" width="${240 * K}" height="${125 * K}" fill="transparent"/>
    </g>`;
  }

  _motSvg(m, i) {
    const dir = m.dir == null ? 90 : m.dir, half = (m.fov || 90) / 2, R = (m.range || 6.5) * this.M;
    const p = (rad, a) => [(rad * Math.cos(a * Math.PI / 180)).toFixed(1), (rad * Math.sin(a * Math.PI / 180)).toFixed(1)];
    const arc = rad => {
      const [x0, y0] = p(rad, dir - half), [x1, y1] = p(rad, dir + half);
      return `M${x0} ${y0} A${rad} ${rad} 0 ${half > 90 ? 1 : 0} 1 ${x1} ${y1}`;
    };
    const [cx0, cy0] = p(R, dir - half), [cx1, cy1] = p(R, dir + half);
    const cone = `M0 0 L${cx0} ${cy0} A${R} ${R} 0 ${half > 90 ? 1 : 0} 1 ${cx1} ${cy1} Z`;
    const PR = 7 * this.M, [px0, py0] = p(PR, dir - 90), [px1, py1] = p(PR, dir + 90);
    const pz = `M0 0 L${px0} ${py0} A${PR} ${PR} 0 0 1 ${px1} ${py1} Z`;
    const LR = (m.lrange || 6) * this.M, lh = (m.lfov || m.fov || 180) / 2, [qx0, qy0] = p(LR, dir - lh), [qx1, qy1] = p(LR, dir + lh);
    const lz = m.light ? `<path class="lzone" d="M0 0 L${qx0} ${qy0} A${LR} ${LR} 0 ${lh > 90 ? 1 : 0} 1 ${qx1} ${qy1} Z"/>` : '';
    const lx = -Math.cos(dir * Math.PI / 180) * 58 * this.K, ly = -Math.sin(dir * Math.PI / 180) * 58 * this.K;
    /* indoor: clip cone to the building outline; outdoor: clip to the floor band */
    const inPoly = (pts, x, y) => { let c = false; for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const [xa, ya] = pts[a], [xb, yb] = pts[b]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) c = !c; } return c; };
    const bands = this._bands(), fi = Math.max(0, bands.findIndex(([a, b]) => m.y >= a && m.y < b)), F = this._cfg.floors[fi];
    const clip = 'c-' + fi + (inPoly(F.outline, m.x, m.y - (F.offset || 0)) ? '' : 'x');
    return `<g class="mot sens" id="m${i}" data-k="m" data-i="${i}">
      <g clip-path="url(#${clip})"><g transform="translate(${m.x} ${m.y})">
        ${lz}<path class="pzone" d="${pz}"/>
        <path class="cone" d="${cone}"/>
        <path class="arc a1" d="${arc(R)}"/><path class="arc a2" d="${arc(R)}"/><path class="arc a3" d="${arc(R)}"/>
      </g></g>
      <g transform="translate(${m.x} ${m.y})">
      <circle class="hit" r="${70 * this.K}"/>
      <circle class="core" r="${16 * this.K}"/>
      <text class="dl" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${m.name}</text>
      </g>
    </g>`;
  }

  _smokeSvg(m, i) {
    const sir = m.kind === 'siren', R = sir ? 380 : 240;
    const body = sir
      ? `<rect class="sb" x="-26" y="-26" width="52" height="52" rx="12"/><path class="sd" d="M-12 -6 h8 l10 -9 v30 l-10 -9 h-8 z"/><path d="M10 -9 q8 9 0 18" fill="none" stroke="#15171b" stroke-width="4" stroke-linecap="round"/>`
      : `<circle class="sb" r="22"/><circle class="sd" r="4" cx="-8"/><circle class="sd" r="4" cx="8"/><circle class="sd" r="4" cy="-8"/><circle class="sd" r="4" cy="8"/>`;
    return `<g class="smk sens${sir ? ' sir' : ''}" id="s${i}" data-k="s" data-i="${i}" transform="translate(${m.x} ${m.y})">
      <circle class="hit" r="${60 * this.K}"/><circle class="ring r1" r="${R}"/><circle class="ring r2" r="${R}"/><circle class="ring r3" r="${R}"/>
      <g transform="scale(${this.K})">${body}</g>
      <text class="dl" x="0" y="${52 * this.K}">${m.name}</text>
      <text class="ds" x="0" y="${84 * this.K}" id="ss${i}"></text>
    </g>`;
  }

  _render() {
    const c = this._cfg, r = this.shadowRoot;
    const room = ([n, x1, y1, x2, y2]) =>
      `<rect class="room" x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="6"/>` +
      `<text class="rl" x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2}" style="font-size:${Math.round(Math.min((x2 - x1 < 200 ? 20 : x2 - x1 < 300 ? 24 : 30) * this.K, (x2 - x1 - 16) / (n.length * 0.72)))}px">${n}</text>`;
    const T = this.T, pts = a => a.map(p => p.join(',')).join(' ');
    const area = a => {
      const cls = { ext: 'ext', pool: 'pool', void: 'void', garage: 'gar' }[a.kind || 'ext'] || 'ext';
      let shape, cx, cy;
      if (a.rect) { const [x, y, w, h] = a.rect; shape = `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${a.rx == null ? 10 : a.rx}"/>`; cx = x + w / 2; cy = y + h / 2; }
      else { shape = `<path class="${cls}" d="${a.path}"/>`; [cx, cy] = a.label_pos || [0, 0]; }
      if (a.label_pos) [cx, cy] = a.label_pos;
      const tc = a.kind === 'garage' ? 'rl' : 'xl', st = a.kind === 'pool' ? ' style="fill:#7fb2ff"' : '';
      return shape + (a.label ? `<text class="${tc}" x="${cx}" y="${cy}"${a.rotate ? ` transform="rotate(${a.rotate} ${cx} ${cy})"` : ''}${st}>${a.label}</text>` : '');
    };
    const stair = s => {
      const [x, y, w, h] = s.rect, n = s.steps || 8, v = s.vertical;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2b2f35"/>` + Array.from({ length: n }, (_, i) => v
        ? `<line class="st" x1="${x + 5}" y1="${y + (i + .5) * h / n}" x2="${x + w - 5}" y2="${y + (i + .5) * h / n}"/>`
        : `<line class="st" x1="${x + (i + .5) * w / n}" y1="${y + 5}" x2="${x + (i + .5) * w / n}" y2="${y + h - 5}"/>`).join('');
    };
    const floorSvg = f => {
      const [lx, ly] = (this._compact && f.label_mobile) || f.label || [this.B[0] + 40, 150];
      return `<g transform="translate(0 ${f.offset || 0})">` + (f.areas || []).map(area).join('') +
        `<path class="out" d="M${pts(f.outline).replace(/ /g, ' L')} Z"/>` + (f.rooms || []).map(room).join('') +
        (f.stairs || []).map(stair).join('') + (f.svg || '') + `<text class="fl" x="${lx}" y="${ly}">${f.name || ''}</text></g>`;
    };
    const bands = this._bands(), B0 = this._cfg.viewbox;
    const clips = c.floors.map((f, i) => `<clipPath id="c-${i}"><path transform="translate(0 ${f.offset || 0})" d="M${pts(f.outline).replace(/ /g, ' L')} Z"/></clipPath>` +
      `<clipPath id="c-${i}x"><rect x="${B0[0] - 2000}" y="${bands[i][0]}" width="${B0[2] + 4000}" height="${bands[i][1] - bands[i][0]}"/></clipPath>`).join('');
    const ft = this._edit
      ? `<span>${T.drag}</span><span class="msg" id="msg">${this._msg}</span>`
      : `<span><i style="background:#3ecf8e"></i>${T.secured}</span><span><i style="background:#ff7a6b"></i>${T.open}</span><span><i style="background:#c9cdd2"></i>${T.active}</span><span><i style="background:#ff7a6b"></i>${T.motion}</span><span><i style="background:#18AAD7"></i>${T.present}</span><span><i style="background:#F9B200"></i>${T.light}</span><span><i style="background:#c9cdd2;width:8px;height:8px"></i><i style="background:#ff4d3d;width:8px;height:8px"></i>${T.hist}</span><span class="msg" id="msg">${this._msg}</span>`;
    const btns = this._edit
      ? `<button id="cancel">${T.cancel}</button><button id="save" class="pri">${T.save}</button>`
      : `<span id="mode" class="mode"></span><span id="sum"></span><button id="zr" class="ed" title="${T.zoom}" style="display:none">⤢</button><button id="edit" class="ed" title="${T.editt}">✎</button>`;
    r.innerHTML = `<style>${BAFC_CSS}</style>
<ha-card>
  <div class="hd"><span>${T.head} · <b>${c.title}</b></span><span class="hr">${btns}</span></div>
  <svg viewBox="${(this._vb || this.B).join(' ')}" xmlns="http://www.w3.org/2000/svg" class="${this._edit ? 'edit' : ''}" style="--k:${this.K};--scanh:${this.B[3] + 260}px">
    <defs>
      <linearGradient id="scanG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4d3d" stop-opacity="0"/><stop offset=".85" stop-color="#ff4d3d" stop-opacity=".14"/><stop offset="1" stop-color="#ff6b5e" stop-opacity=".6"/></linearGradient>
      ${clips}
    </defs>
    ${c.floors.map(floorSvg).join('')}
    ${c.doors.map((d, i) => this._doorSvg(d, i)).join('')}
    ${c.motion.map((m, i) => this._motSvg(m, i)).join('')}
    ${(c.smoke || []).map((m, i) => this._smokeSvg(m, i)).join('')}
    <rect class="scan" x="${this.B[0]}" y="${this.B[1] - 260}" width="${this.B[2]}" height="260" fill="url(#scanG)"/>
  </svg>
  <div class="cd" id="cd"><div class="cdp">
    <div class="cdr"><svg viewBox="0 0 120 120"><circle class="cdb" cx="60" cy="60" r="52"/><circle class="cdf" id="cdf" cx="60" cy="60" r="52"/></svg><span id="cdn"></span></div>
    <div class="cdt"><b id="cdl">${T.arming}</b><small id="cds"></small><button id="cdx">${T.abort}</button></div>
  </div></div>
  <div class="ft">${ft}</div>
</ha-card>`;
    const $ = id => r.getElementById(id);
    if ($('edit')) $('edit').onclick = () => { this._backup = JSON.stringify(this._cfg); this._edit = true; this._msg = ''; this._render(); this._update(); };
    if ($('cancel')) $('cancel').onclick = () => { this._cfg = JSON.parse(this._backup); this._edit = false; this._msg = ''; this._render(); this._update(); };
    if ($('save')) $('save').onclick = () => this._save();
    if (this._edit) this._bindDrag(r.querySelector('svg'));
    else r.querySelector('svg').addEventListener('click', e => { if (this._panned) return; const g = e.target.closest('.door'); if (g) this._showTimes(+g.dataset.i); else { const t = r.getElementById('tip'); if (t) t.remove(); } });
    if ($('zr')) $('zr').onclick = () => this._setVB(null);
    if ($('cdx')) $('cdx').onclick = () => this._hass && this._hass.callService('alarm_control_panel', 'alarm_disarm', { entity_id: this.alarmEntity });
    this._bindZoom(r.querySelector('svg'));
    this._setVB(this._vb);
    this._drawDots();
    this._fit();
  }

  _setVB(vb) {
    const r = this.shadowRoot, svg = r && r.querySelector('svg'); if (!svg) return;
    let [x, y, w, h] = vb || this.B;
    w = Math.min(this.B[2], Math.max(this.B[2] / 8, w)); h = w * this.B[3] / this.B[2];
    x = Math.min(this.B[0] + this.B[2] - w, Math.max(this.B[0], x));
    y = Math.min(this.B[1] + this.B[3] - h, Math.max(this.B[1], y));
    const zoomed = w < this.B[2] - 1;
    this._vb = zoomed ? [x, y, w, h] : null;
    svg.setAttribute('viewBox', (this._vb || this.B).map(v => Math.round(v)).join(' '));
    svg.style.touchAction = zoomed ? 'none' : 'pan-y';
    const zr = r.getElementById('zr'); if (zr) zr.style.display = zoomed ? '' : 'none';
  }

  _bindZoom(svg) {
    const P = new Map(); let g0 = null, lastTap = 0;
    const vb = () => (this._vb || this.B).slice();
    const start = () => {
      const rect = svg.getBoundingClientRect(), pts = [...P.values()];
      const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length, my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
      const d = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
      g0 = { rect, mx, my, d, v: vb(), moved: 0 };
    };
    svg.addEventListener('pointerdown', e => {
      if (this._edit && e.target.closest('.sens')) return;
      if (!this._vb && e.pointerType !== 'touch') return;
      P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (P.size >= 2 || this._vb) { try { svg.setPointerCapture(e.pointerId); } catch (x) {} }
      this._panned = false; start();
    });
    svg.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId) || !g0) return;
      P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const pts = [...P.values()], { rect, v } = g0;
      const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length, my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
      let w = v[2];
      if (pts.length > 1 && g0.d) w = v[2] * g0.d / Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
      else if (!this._vb) return;
      const fx = (g0.mx - rect.left) / rect.width, fy = (g0.my - rect.top) / rect.height;
      const px = v[0] + fx * v[2], py = v[1] + fy * v[3], h = w * this.B[3] / this.B[2];
      const nx = px - fx * w - (mx - g0.mx) * w / rect.width, ny = py - fy * h - (my - g0.my) * h / rect.height;
      g0.moved = Math.max(g0.moved, Math.hypot(mx - g0.mx, my - g0.my));
      if (g0.moved > 8) this._panned = true;
      e.preventDefault();
      this._setVB([nx, ny, w, h]);
    });
    const end = e => {
      if (!P.has(e.pointerId)) return;
      P.delete(e.pointerId);
      if (!P.size) {
        if (g0 && g0.moved < 8 && e.type === 'pointerup') { const now = Date.now(); if (now - lastTap < 300) this._setVB(null); lastTap = now; }
        g0 = null; setTimeout(() => { this._panned = false; }, 50);
      } else start();
    };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    svg.addEventListener('wheel', e => {
      if (!e.ctrlKey && !this._vb) return;
      e.preventDefault();
      const rect = svg.getBoundingClientRect(), v = vb();
      const fx = (e.clientX - rect.left) / rect.width, fy = (e.clientY - rect.top) / rect.height;
      if (e.ctrlKey) {
        const w = v[2] * Math.exp(e.deltaY * 0.01), h = w * this.B[3] / this.B[2];
        this._setVB([v[0] + fx * v[2] - fx * w, v[1] + fy * v[3] - fy * h, w, h]);
      } else this._setVB([v[0] + e.deltaX * v[2] / rect.width, v[1] + e.deltaY * v[3] / rect.height, v[2], v[3]]);
    }, { passive: false });
  }

  _bindDrag(svg) {
    svg.addEventListener('touchstart', e => { if (e.target.closest && e.target.closest('.sens')) e.preventDefault(); }, { passive: false });
    const pt = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    svg.addEventListener('pointerdown', e => {
      const g = e.target.closest('.sens'); if (!g) return;
      e.preventDefault(); svg.setPointerCapture(e.pointerId);
      this._drag = { g, k: g.dataset.k, i: +g.dataset.i, p0: pt(e), dx: 0, dy: 0, base: g.getAttribute('transform') || '' };
    });
    svg.addEventListener('pointermove', e => {
      const d = this._drag; if (!d) return;
      const p = pt(e); d.dx = p.x - d.p0.x; d.dy = p.y - d.p0.y;
      d.g.setAttribute('transform', `translate(${d.dx} ${d.dy}) ${d.base}`);
    });
    const end = () => {
      const d = this._drag; if (!d) return; this._drag = null;
      const moved = Math.hypot(d.dx, d.dy) > 12, rd = v => Math.round(v);
      if (d.k === 's') {
        const m = this._cfg.smoke[d.i];
        if (moved) { m.x = rd(m.x + d.dx); m.y = rd(m.y + d.dy); }
      } else if (d.k === 'm') {
        const m = this._cfg.motion[d.i];
        if (moved) { m.x = rd(m.x + d.dx); m.y = rd(m.y + d.dy); } else m.dir = ((m.dir == null ? 90 : m.dir) + 45) % 360;
      } else {
        const o = this._cfg.doors[d.i];
        if (moved) { o.x1 = rd(o.x1 + d.dx); o.x2 = rd(o.x2 + d.dx); o.y1 = rd(o.y1 + d.dy); o.y2 = rd(o.y2 + d.dy); }
        else {
          const cx = (o.x1 + o.x2) / 2, cy = (o.y1 + o.y2) / 2, h = Math.hypot(o.x2 - o.x1, o.y2 - o.y1) / 2;
          if (Math.abs(o.y2 - o.y1) < 1) { o.x1 = o.x2 = rd(cx); o.y1 = rd(cy - h); o.y2 = rd(cy + h); }
          else { o.y1 = o.y2 = rd(cy); o.x1 = rd(cx - h); o.x2 = rd(cx + h); o.side = -(o.side || 1); }
        }
      }
      this._render(); this._update();
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
  }

  async _save() {
    const h = this._hass;
    try {
      const url = location.pathname.split('/')[1] || null;
      const conf = await h.callWS({ type: 'lovelace/config', url_path: url });
      let n = 0;
      const walk = o => {
        if (Array.isArray(o)) return o.forEach(walk);
        if (o && typeof o === 'object') {
          if (o.type === 'custom:bosch-alarm-floorplan-card' && (o.title || BAFC_DEMO.title) === this._cfg.title) {
            o.doors = this._cfg.doors; o.motion = this._cfg.motion; o.smoke = this._cfg.smoke; n++;
          }
          Object.values(o).forEach(walk);
        }
      };
      walk(conf);
      if (!n) throw new Error(this.T.notfound);
      await h.callWS({ type: 'lovelace/config/save', url_path: url, config: conf });
      this._edit = false; this._msg = this.T.saved;
    } catch (err) {
      this._msg = this.T.savefail + (err.message || err.code || err);
    }
    this._render(); this._update();
  }

  _update() {
    const h = this._hass, c = this._cfg, r = this.shadowRoot;
    if (!h || !r) return;
    let open = 0, moving = 0;
    c.doors.forEach((d, i) => {
      const s = h.states[d.entity], el = r.getElementById('d' + i);
      const st = s ? s.state : 'unavailable';
      const on = st === (d.open_state || 'on') || (d.open_state === 'open' && st === 'opening');
      const na = !s || st === 'unavailable' || st === 'unknown';
      el.classList.toggle('on', on); el.classList.toggle('na', na);
      r.getElementById('ds' + i).textContent = na ? this.T.noconn : (on ? this.T.open : this.T.secured);
      if (on) open++;
    });
    /* Bosch keeps motion "on" for long: show red only until hold seconds after the last reported motion */
    const now = Date.now(); let next = Infinity; this._seen = this._seen || {};
    c.motion.forEach((m, i) => {
      const s = h.states[m.entity], el = r.getElementById('m' + i);
      let on = !!s && s.state === 'on';
      const lm = s && s.attributes && s.attributes.last_motion_detected;
      if (lm) {
        const k = lm + '|' + s.last_changed, seen = this._seen[m.entity];
        if (!seen || seen.k !== k) this._seen[m.entity] = { k, t: seen ? now : Math.min(now, Date.parse(s.last_updated) || now) };
        const left = this._seen[m.entity].t + (m.hold || 5) * 1000 - now;
        on = on && left > 0;
        if (on) next = Math.min(next, left);
      }
      const pe = m.presence, ps = pe && h.states[pe];
      el.classList.toggle('on', on); el.classList.toggle('na', !s || s.state === 'unavailable');
      el.classList.toggle('pres', !on && !!ps && ps.state === 'on');
      const le = m.light && h.states[m.light]; el.classList.toggle('lit', !!le && le.state === 'on');
      if (on) moving++;
    });
    clearTimeout(this._motT);
    if (next < Infinity) this._motT = setTimeout(() => this._update(), next + 50);
    let fire = 0; this._siren = false;
    (c.smoke || []).forEach((m, i) => {
      const s = h.states[m.entity], el = r.getElementById('s' + i);
      const na = !s || s.state === 'unavailable' || s.state === 'unknown';
      const on = [m.entity, ...(m.also || [])].some(e => h.states[e] && h.states[e].state === 'on');
      el.classList.toggle('on', !!on); el.classList.toggle('na', na);
      r.getElementById('ss' + i).textContent = na ? this.T.noconn : (on ? this.T.alarm : (m.kind === 'siren' ? this.T.ready : this.T.ok));
      if (on) { fire++; if (m.kind === 'siren') this._siren = true; }
    });
    const sum = r.getElementById('sum');
    if (sum) sum.textContent = this._siren ? this.T.siren : fire ? this.T.fire : open ? this.T.nopen(open) : (moving ? this.T.moving : this.T.allok);
    /* alarm and simulation status */
    const al = h.states[this.alarmEntity], as = al ? al.state : '';
    const armed = as.startsWith('armed'), trig = as === 'triggered', pend = as === 'arming' || as === 'pending';
    const sm = h.states[c.sim_entity || 'switch.presencesimulationservice'], sim = !!sm && sm.state === 'on';
    const card = r.querySelector('ha-card');
    if (card) { card.classList.toggle('armed', armed && !trig); card.classList.toggle('trig', trig); card.classList.toggle('pend', pend); card.classList.toggle('sim', sim); }
    const mode = r.getElementById('mode');
    if (mode) mode.innerHTML = (trig ? `<b class="pa t">${this.T.trig}</b>` : armed ? `<b class="pa">${this.T.armed}</b>` : pend ? `<b class="pa p">${this.T.pend}</b>` : '') + (sim ? `<b class="ps">${this.T.sim}</b>` : '');
    this._sim(sim);
    /* countdown: Bosch SHC reports remaining_time_until_armed (ms) when switching to arming */
    if (pend) {
      const rem = +((al.attributes || {}).remaining_time_until_armed) || 0;
      let ms = rem > 600 ? rem : rem * 1000;
      if (!ms && as === 'arming') ms = (c.exit_delay || 30) * 1000;
      const key = al.last_updated + '|' + rem;
      if (!this._cd || this._cd.key !== key) {
        let base = Date.parse(al.last_updated) || Date.now();
        if (Math.abs(Date.now() - base) > ms + 10000) base = Date.now();
        const tot = this._cd && this._cd.lc === al.last_changed ? Math.max(this._cd.tot, ms) : ms;
        this._cd = { key, lc: al.last_changed, end: base + ms, tot, arming: as === 'arming' };
      }
      if (!this._cdT) this._cdT = setInterval(() => this._cdTick(), 250);
      this._cdTick();
    } else if (this._cd || this._cdT) { clearInterval(this._cdT); this._cdT = null; this._cd = null; }
  }
}
if (!customElements.get('bosch-alarm-floorplan-card')) customElements.define('bosch-alarm-floorplan-card', BoschAlarmFloorplanCard);
console.info(`%c BOSCH-ALARM-FLOORPLAN-CARD %c v${BAFC_VERSION} `, 'background:#ea0016;color:#fff;font-weight:700', 'background:#2d2d36;color:#fff');
window.customCards = window.customCards || [];
window.customCards.push({ type: 'bosch-alarm-floorplan-card', name: 'Bosch Alarm Floorplan Card', description: 'Animated floor plan for Bosch Smart Home alarm systems', preview: true, documentationURL: 'https://github.com/andreasga67/bosch-alarm-floorplan-card' });

/* ------------------------------------------------------------------------------------------
 * Bosch Alarm Button Card – square action button for alarm profiles, presence simulation
 * and scenes. Optional confirmation, live status line and highlight while active.
 * ---------------------------------------------------------------------------------------- */
class BoschAlarmButtonCard extends HTMLElement {
  setConfig(c) {
    if (!c || (!c.toggle_entity && !c.perform_action)) throw new Error('bosch-alarm-button-card: "perform_action" or "toggle_entity" is required');
    this._c = Object.assign({
      color: '#18AAD7', text_color: '#fff', icon: 'mdi:shield', name: c.toggle_entity || c.perform_action,
      confirm: !c.toggle_entity
    }, c);
    this._build();
  }
  _build() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>
      :host { display: block; container-type: inline-size; }
      ha-card { aspect-ratio: 1 / 1; box-sizing: border-box; background: var(--bab-bg); color: var(--bab-fg);
        border: none; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between;
        padding: clamp(7px, 9cqw, 14px); border-radius: var(--ha-card-border-radius, 16px); user-select: none;
        transition: transform .1s ease, filter .15s ease, background .25s ease, box-shadow .25s ease; -webkit-tap-highlight-color: transparent; }
      ha-card:hover { filter: brightness(1.08); }
      ha-card:active { transform: scale(.97); }
      ha-card:focus-visible { outline: 3px solid var(--bab-fg); outline-offset: -5px; }
      ha-card.act { box-shadow: 0 0 0 3px var(--bab-fg) inset, 0 0 18px var(--bab-bg); }
      ha-icon { --mdc-icon-size: clamp(20px, 30cqw, 36px); color: var(--bab-fg); }
      .n { font-size: clamp(11px, 13cqw, 15px); font-weight: 600; line-height: 1.15; overflow-wrap: anywhere; }
      .s { font-size: clamp(9px, 10cqw, 12px); opacity: .85; margin-top: 2px; min-height: 1em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    </style>
    <ha-card tabindex="0" role="button"><ha-icon></ha-icon><div><div class="n"></div><div class="s"></div></div></ha-card>`;
    const card = this.shadowRoot.querySelector('ha-card');
    card.addEventListener('click', () => this._tap());
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this._tap(); } });
    this._render();
  }
  set hass(h) { this._hass = h; this._render(); }
  _render() {
    const r = this.shadowRoot; if (!r) return;
    const c = this._c, card = r.querySelector('ha-card'), H = this._hass;
    const te = c.toggle_entity && H && H.states[c.toggle_entity];
    const se = c.status_entity && H && H.states[c.status_entity];
    const act = [].concat(c.active_state || []);
    const on = te ? te.state === 'on' : (!!se && act.includes(se.state));
    card.classList.toggle('act', !te && on);
    card.style.setProperty('--bab-bg', on && c.color_on ? c.color_on : c.color);
    card.style.setProperty('--bab-fg', on && c.text_color_on ? c.text_color_on : c.text_color);
    card.setAttribute('aria-pressed', String(on));
    r.querySelector('ha-icon').setAttribute('icon', on && c.icon_on ? c.icon_on : c.icon);
    r.querySelector('.n').textContent = c.name;
    const el = r.querySelector('.s'), st = se || te;
    if (!H || !st || c.show_state === false) { el.textContent = ''; return; }
    const txt = H.formatEntityState ? H.formatEntityState(st) : st.state;
    el.textContent = (c.status_label ? c.status_label + ': ' : '') + txt;
  }
  _tap() {
    const c = this._c;
    const action = c.perform_action
      ? Object.assign({ action: 'perform-action', perform_action: c.perform_action }, c.target ? { target: c.target } : {}, c.data ? { data: c.data } : {})
      : { action: 'perform-action', perform_action: 'homeassistant.toggle', target: { entity_id: c.toggle_entity } };
    const de = ((c.language || (this._hass && this._hass.language) || 'en').slice(0, 2)) === 'de';
    if (c.confirm) action.confirmation = { text: c.confirm_text || (de ? `„${c.name}“ wirklich ausführen?` : `Really run "${c.name}"?`) };
    this.dispatchEvent(new CustomEvent('hass-action', { bubbles: true, composed: true, detail: { config: { tap_action: action }, action: 'tap' } }));
  }
  getCardSize() { return 2; }
  getGridOptions() { return { columns: 3, rows: 'auto', min_columns: 2 }; }
}
if (!customElements.get('bosch-alarm-button-card')) customElements.define('bosch-alarm-button-card', BoschAlarmButtonCard);
window.customCards.push({ type: 'bosch-alarm-button-card', name: 'Bosch Alarm Button', description: 'Square button for alarm profiles, presence simulation and scenes with confirmation', documentationURL: 'https://github.com/andreasga67/bosch-alarm-floorplan-card' });
