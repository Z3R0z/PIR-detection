# ESP32 PIR Motion Detector

End-to-end motion alert system: an ESP32 with an HC-SR501 PIR sensor detects motion, sounds a local buzzer, and pushes an alert to a web dashboard in real time.

![Enclosure render](docs/enclosure_render.png)

## System

```
HC-SR501 PIR ──> ESP32 (C / ESP-IDF) ──HTTP POST──> alert server ──SSE──> browser dashboard
                    │
                    └──> passive buzzer (local alarm)
```

- **Firmware** (`firmware/`) — C on ESP-IDF: PIR interrupt handling, buzzer driver, WiFi + HTTP client posting to the server with an API key
- **Alert server** (`server.js`) — minimal Express relay: ESP32 authenticates via `x-api-key` header on `/alert`; browsers subscribe to `/events` over server-sent events and get live motion cards with timestamps
- **Enclosure** (`hardware/`) — custom two-part case designed in SolidWorks: screwless sliding lid, ESP32 cradle with header clearance, recessed PIR lens opening, ventilation slots. Printed in glow-in-the-dark PETG on a Creality Ender-3 V3 SE (70 × 87 × 35 mm, 4 design revisions)

## Run the server

```bash
npm install
API_KEY=your-secret npm start   # http://localhost:3000
```

The dashboard shows a live connection badge and a scrolling log of motion events.
