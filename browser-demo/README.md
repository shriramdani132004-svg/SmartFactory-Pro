# SmartFactory browser demo
This is the dependency-free source for the public portfolio demo:
https://smartfactory-control-center.humanebull64.chatgpt.site

This browser-only digital twin uses synthetic, in-memory data; it does not call the Java API or control real equipment. The main repository's React dashboard connects to the Spring Boot API and persisted PostgreSQL data.

Run locally from this directory with Python and Node:
```sh
npm test
npm start
```
Open http://localhost:8080. Responsive navigation, workspace search, 500-asset plant map, chart sample ranges, theme switching, order validation and simulation controls are included.

## Live telemetry update
The browser demonstration samples all 500 virtual machines every second while the page is active and simulation is running. A small deterministic-testable engine tracks utilization, temperature, estimated power, packet counts, production increments, and the sensor event feed. Orders sharing a production line share its simulated capacity. Pause/resume freezes and restarts the simulation. These are synthetic data, not readings from real machines or the Java server.
