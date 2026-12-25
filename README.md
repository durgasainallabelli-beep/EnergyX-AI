# EnergiX AI — HACKMATRIX PS-02
A smart-campus energy digital twin and personal appliance energy tracker. The local guest simulation requires no API keys, database, cloud account or hardware. The hosted personal workspace uses managed authentication and an account-scoped D1 database. Campus readings are simulated; personal records are user-entered estimates. Currency is INR.

## Start on Windows (no coding required)
1. Install Node.js LTS from nodejs.org. Close and reopen VS Code after installation.
2. Extract the source ZIP. Open the extracted folder in VS Code (File > Open Folder). Choose the folder containing package.json.
3. Open Terminal > New Terminal. If PowerShell blocks npm.ps1, choose Command Prompt from the terminal dropdown or use npm.cmd.
4. Run `npm install` once. Then run `npm run dev`.
5. Click the Local URL displayed by Vite (usually http://localhost:5173). Leave the terminal open. Ctrl+C stops the server.
6. Run `npm test` to test algorithms and `npm run build` to make the production files in dist.

## Competition demo (2 minutes)
Click Innovation demo in the sidebar. First inspect the building: drag, zoom, select a room, explode floors. Next triggers a 12 kW computer lab spike, producing a statistical anomaly and suggested inspection. Next shows data-driven recommendations. Next models altered energy savings. Next shows the weekly forecast and holdout error. Last downloads reports. Reset returns to the same initial state. Click each room's button if selecting inside the building is difficult.

## Deployment on Vercel
Create a GitHub repository. In VS Code open the project folder, initialize Git, commit the source, and publish to GitHub using VS Code Source Control. Exclude node_modules, dist and .openai. Sign into Vercel, import the repository, select Vite, build command npm run build, output directory dist. No environment variables are required. Deploy and open the provided URL. GitHub and Vercel account/plan limits apply.
Alternatively, after npm run build, serve dist using npm run dev for development or any static hosting service (the built assets must be served over HTTP rather than opening index.html directly).

## Modules
src/engine.js — deterministic readings, statistical detection, forecast, evaluation, cost and CSV functions.
src/Building.jsx — Three.js hardware-accelerated procedural campus, orbit camera, floor selection, room raycasting.
src/Fallback.jsx — interactive canvas software 3D projection when WebGL isn't available.
src/main.jsx — React dashboard, controls, charts, exports, demo.
src/style.css — responsive glass UI, background animation and reduced-motion preferences.
test/engine.test.js — Node test suite.

## Limitations
No real meter data; no claim of real-world accuracy. The hourly simulation is generated on demand from a deterministic time index; injected anomalies affect the active frame, not long-term history. Historical aggregates are rolling 24-hour blocks, not calendar days. The weekly seasonal naive model repeats the preceding seven blocks. The forecast is not neural AI. The original prototype lacked authentication and persistence; the hosted application now supports both. CSV import and real-time sensor integration remain unimplemented. Recommendations are scenarios, not autonomous commands. The 3D visualization is schematic, not a surveyed campus. The software renderer is a fallback approximation; hardware WebGL should be tested on the presentation laptop. Exported reports are CSV or printable management summary, not a signed engineering audit. 

## Version 2: Personal workspace
Hosted version permits anonymous campus demos and secure ChatGPT-account sign-in for personal logs. Passwords are managed by the identity provider, never by EnergiX. The Worker uses trusted authenticated user identity and D1 database storage. Each account's queries are scoped to its user ID. Personal data: appliance usage, date, source and preferences; no photo storage. Up to 500 daily entries per account, CSV export and deletion. Photo OCR uses browser TextDetector when available or optional pinned Tesseract.js browser OCR downloaded from jsDelivr; no paid inference API. Confirm label ratings manually, especially input vs output and battery capacity.
The production build now packages a Cloudflare Worker containing Vite assets. The earlier Vercel static deployment directions apply only to the campus-only frontend; for multi-user functionality deploy through Sites/Cloudflare D1 with the provided schema migration and secure provider authentication. Local Vite serves UI but cannot reproduce hosted identity or DB without a compatible adapter. The personal daily log uses estimated consumption, not sensor telemetry. 

## Version 6 audit
Personal forecasts require at least three distinct logged days; their mean is extrapolated and the estimate is explicitly preliminary. Missing days are not assumed to have zero use. AC voltage multiplied by current is apparent power (VA) rather than verified watts. Scanner inputs reset for new images. Guest and campus figures are clearly separated. Automated tests: 24.

## Version 7 — properties, installable PWA and data controls
- Sign in, open **More → Properties** or the profile menu, and create a home, apartment, office or building. Existing records remain attached to the default **My home** property. Each property has its own tariff, budget and emission factor. Select the active property above the page to scope personal logs, overview, forecast, assistant and personal footprint. Campus simulation stays independent.
- Up to 20 properties including the default, and 500 entries total per account. Additional properties must be empty before removal. The default property's settings are edited in My energy.
- Open **Profile → Privacy & data management** to export all private logs and property settings in a JSON backup or explicitly reset all EnergiX data. Reset requires typing DELETE MY DATA; it does not delete the identity provider account. No cross-account admin access is exposed.
- Open **Profile → Install EnergiX AI** for Android, iOS and desktop install steps. The production site includes a web app manifest, icons, and a service worker caching only public static app files. Private data and identity endpoints are never cached; internet is required for personal data and account changes.
- Migration `0001_properties.sql` is additive and leaves existing records and preferences intact. New account-scoped API routes manage properties and export/reset user-owned data. Tests require Node 22.13+ (Node 24 recommended) for the built-in SQLite test adapter; tests exercise real SQL against a locally migrated database, plus service-worker cache isolation.

## Sample database (fictional data)
The [demo folder](demo/README.md) contains 3 fictional accounts, 6 logical properties (3 default and 3 additional), and 126 simulated appliance records. Run `node demo/create-demo-db.mjs` to create a separate local SQLite database. This does not create login accounts or modify the hosted database. Never commit actual passwords, private records, or live database exports.
