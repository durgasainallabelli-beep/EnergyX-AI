# Viva guide
1. What is EnergiX AI? A smart-campus energy simulation and analysis dashboard.
2. Why energy optimization? To identify inefficient usage and estimate potential savings.
3. What is a digital twin? A digital representation of a physical system; ours is a schematic simulated building.
4. Why Three.js? It renders interactive WebGL geometry in browsers.
5. Why React? UI components react to shared state.
6. Why Vite? Fast local development and optimized static build.
7. Do you use sensors? No; all data is synthetic.
8. Why deterministic simulation? To repeat the same demo and validate results.
9. What's a kW? A measure of power.
10. What's a kWh? Energy equal to 1 kW used for one hour.
11. What is the dataset size? 720 hourly historical frames times nine rooms.
12. What is forecasting? Predicting future values using historical patterns.
13. What method is used? Seasonal naive forecast repeating the last seven daily blocks.
14. Why this method? It is transparent, computationally cheap and matches repeating weekly campus schedules.
15. What is MAE? Average absolute prediction error.
16. What is RMSE? Root mean squared prediction error.
17. What is MAPE? Average absolute percentage error for positive actual values.
18. What is a chronological split? Train on earlier periods and test on later periods to reduce leakage.
19. What is an anomaly? A reading significantly different from expected behavior.
20. What is Z-score? The number of standard deviations from the baseline mean.
21. Why minimum standard deviation? To avoid division by zero and tiny-variance false detections.
22. How is idle cooling detected? Occupancy false and cooling power above 2 kW.
23. How are savings estimated? Baseline minus optimized grid energy, multiplied by tariff.
24. How are carbon reductions estimated? Saved grid kWh multiplied by a configurable emission factor.
25. Does estimated savings equal actual savings? No; actual savings need real meter validation.
26. Why no paid APIs? Core statistical calculations execute locally in the browser.
27. What is the fallback? A software-rendered projected 3D building for browsers without WebGL.
28. How should this improve for final-year submission? Integrate measured datasets, evaluate model alternatives and validate real interventions.
