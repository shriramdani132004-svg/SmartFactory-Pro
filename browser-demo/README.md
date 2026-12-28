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
