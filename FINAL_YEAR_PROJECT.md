# EnergiX AI: Intelligent campus energy digital twin
## Abstract
The prototype demonstrates energy monitoring, consumption prediction and abnormal load identification with an interactive digital representation of a campus. A deterministic hourly dataset of nine rooms and four appliance groups supports reproducible experimentation. A seasonal statistical forecast, Z-score and occupancy rules, and what-if optimizer turn the simulated readings into explainable recommendations. No physical sensors or external AI services are used.

## Problem and proposed system
Campus administrators lack a unified view of appliance-level electricity usage and may struggle to identify inefficient schedules. The proposed system visualizes synthetic usage in a building, detects deviations, forecasts consumption and estimates cost and emission reductions. Benefits are illustrative and must be validated using metered building data before deployment.

## Architecture
```mermaid
flowchart LR
 A[Seeded hourly generator] --> B[Room readings]
 B --> C[Aggregate analytics]
 B --> D[Anomaly rules]
 C --> E[Weekly forecast]
 C --> F[What-if optimizer]
 D --> G[Recommendations]
 B --> H[3D visual state]
 E --> I[Report exports]
 F --> I
 G --> I
 H --> J[React dashboard]
```
## Requirements
Functional: navigate modules, inspect room, run/pause/reset simulation, inject abnormal demand, view energy breakdown, forecast, explain detection, adjust tariffs and reductions, export CSV.
Nonfunctional: responsive desktop/mobile interface; deterministic and explainable algorithms; no paid runtime APIs; reduced motion control; fallback without GPU; explicit simulation labels.
## Dataset
720 historical hourly frames × nine rooms = 6480 readings, plus current frame. Time index starts 1 December 2026 UTC. Each row contains room, floor (room metadata), timestamp, four category power/energy values, occupancy and temperature. One-hour interval means average kW × 1 hour = kWh. Occupancy is scheduled on weekdays; deterministic pseudorandom variation and scheduled load patterns create synthetic variability.
## Methodology
Aggregate categories and rooms to hourly and rolling 24-hour block totals. Forecast next seven blocks by repeating the latest seven; 30-day projection repeats the same pattern. Evaluate against last seven held-out blocks using earlier data; MAE = mean absolute errors, RMSE = square root of mean squared errors, MAPE = mean absolute percentage error for positive observations.
Anomaly detection compares current power to historical values of the same hour and weekday/weekend type. Z = (observed − baseline mean)/max(standard deviation, 0.25 kW). Z ≥ 3 flags high loads, Z > 6 critical. Empty-room cooling above 2 kW also triggers a finding. Cause is a possibility, not a fault diagnosis.
Optimizer multiplies category usage by (1 − reduction/100), sums remaining load, applies solar offset, subtracts from baseline. Estimated cost = avoided grid kWh × tariff. CO₂ = avoided grid kWh × configurable factor. Annual projection = monthly estimate × 12. Solar is modeled as grid offset, not load reduction. Avoid double-counting overlapping recommendations.
## Testing
Node tests cover reproducibility, category consistency, anomaly injection, forecast and error metrics, savings including zero load, and CSV escaping. Browser preview checked page rendering, spike detection, and resetting reductions. Production bundle builds. WebGL renderer needs testing on a GPU-capable browser; the software projection is available when WebGL is missing.
## Evaluation at the default simulation timestamp
Synthetic holdout: MAE 4.29 kWh; RMSE 5.14 kWh; MAPE 0.79%. Injected lab: 22.41 kW versus 11.02 kW expected; Z 29.8. Estimated monthly grid savings 2273.53 kWh, ₹18188.24 at assumed ₹8/kWh. Not actual measured performance.
## Future work
Use measured smart-meter records, calibrate per-building baselines, add CSV validation and real uploads, authenticated multi-building data, weather features, model comparisons and real tariff structures. Benchmark alert precision and recall against labeled events. Validate recommended interventions with real meter readings and operational constraints.
## Conclusion
The prototype combines 3D visualization and explainable analytics into a repeatable academic demonstration. Real-world deployment requires validated data, safety review and integration.
