# Capacity Compass — Key Findings

> **Data Note:** All figures are derived from a synthetic dataset spanning 32 countries from 2018 to 2024. They do not represent real-world performance. 

### Finding 1: The UK experienced a massive capacity shock, and ED performance never fully recovered.
- **Number:** UK ICU occupancy peaked at **91.6%** in 2021 Q1. However, ED 4-hour performance fell furthest *after* the acute phase, hitting a trough of **67.5%** in 2022 Q3, and remains below pre-pandemic levels today.
- **Measured on:** Population-weighted averages of `icu_occupancy_pct` and `ed_4hr_pct` per quarter.
- **Action:** The board must treat ED wait times as a structural issue, not a temporary pandemic hangover. Capacity funding should target emergency pathways specifically.

### Finding 2: The UK's elective backlog is a structural outlier compared to the EU.
- **Number:** The UK's elective wait times rose from 7.8 weeks (2019) to **15.4 weeks** (2024). The EU average spiked to 19.3 weeks but successfully recovered down to **11.5 weeks**. Furthermore, **11 out of 32 countries** saw their waiting lists jump by 4 to 8 weeks between 2019 and 2021, but the UK failed to bring its numbers back down.
- **Measured on:** Yearly median `elective_wait_weeks`, population-weighted. 
- **Action:** Adopt the Nordic model. The Nordics (Sweden, Norway, Denmark, Finland) and Germany showed rapid, coordinated post-2021 recovery. The UK has flatlined.

### Finding 3: Staff burnout is heavily driven by vacancy rates.
- **Number:** Across 1,484 region-year observations, the correlation between `vacancy_rate_pct` and `burnout_index` is **0.58**. UK burnout peaked in **2022** at **74.1**.
- **Measured on:** Pearson correlation across all region-year combinations.
- **Action:** Spending on recruitment alone will not fix burnout. Retention (reducing the vacancy gap) is the primary lever to lower burnout.

### Finding 4: The UK spends significantly less per head than the EU, while waiting longer.
- **Number:** Average UK spend is **$4,758** per person, compared to the EU average of **$5,544** (a gap of **-$786**).
- **Measured on:** Yearly average `health_spend_per_capita_usd`.
- **Action:** The board cannot efficiency-cut its way out of the backlog. Funding levels are structurally lower than peers.

### Finding 5: The highest risk of resource waste lies in high-income countries with long hospital stays.
- **Number:** South Korea ranks highest on our Waste-Risk Index (score: **7.74**), driven by a 17.8-day average length of stay (LOS). 9 of the top 10 highest-risk countries are high-income.
- **Measured on:** A composite z-score of LOS, 30-day readmissions, ICU occupancy, and spend per capita.
- **Action:** Before funding new beds, the authority should audit discharge processes and procurement in high-LOS regions. 
- **Caveat:** The dataset contains no direct inventory, procurement, energy, or emissions data. This index identifies *where* to audit for waste, not *what* will be found. It is an operational proxy.

### Finding 6: Respiratory illness returned to baseline, but left a permanent capacity scar.
- **Number:** The UK's pre-pandemic baseline for recorded respiratory illness was **10.49%**. It spiked during the acute phase (peaking at 12.6% in 2021 Q1) and returned to baseline in **2023 Q1**.
- **Measured on:** `respiratory_illness_pct` (population-weighted), compared to the 2018-2019 average.
- **Action:** While respiratory consultations have normalized, the ICU and ED capacity damage from that spike has not. The board must focus on structural capacity, not just infectious disease surges.