# Method Notes

## Data Preparation
- Country joins were performed using the `country_id` present directly in the fact tables, avoiding the inactive relationship through `health_system` to prevent ambiguous filter paths.
- Workforce data is an annual Q4 survey; it was never blended with quarterly performance data.
- Rates (ICU, ED, LOS, spend, etc.) are **population-weighted** country averages, using `health_system.population_thousands` as the weight. This prevents small regions from skewing national averages.

## Derived Measures
- **Waste-Risk Index:** Calculated by converting four metrics (LOS, readmissions, ICU occupancy, spend) into z-scores across the 32 countries, then averaging them. Positive = higher risk of resource waste.
- **Recovery Trajectory:** Evaluated by comparing 2019 baseline waits to 2024 post-pandemic waits for the UK, and comparing against the average of all 10 EU member states in the dataset.
- **Respiratory Baseline:** Calculated by taking the average of the Pre-Pandemic phase (2018 Q1 to 2020 Q1), and finding the first Post-Pandemic quarter where the recorded respiratory illness dropped below that baseline.

## Caveats & Limitations
- **Synthetic Data:** Every figure is simulated. This is a training scenario.
- **Crude vs. Age-Adjusted Rates:** `mortality_per_1000` and `cancer_incidence_per_100k` are crude rates. High-income countries will appear to have higher rates mechanically due to older populations and better diagnostic recording. This is a surveillance artefact, not necessarily a higher true burden.
- **Waste Proxies:** As stated in Finding 5, we do not have inventory or emissions data. The waste-risk index is a proxy for operational inefficiency.