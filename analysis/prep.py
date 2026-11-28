# analysis/prep.py
import duckdb
from pathlib import Path

# Set up paths so it works no matter where you run it from
ROOT = Path(__file__).resolve().parent.parent
DB   = ROOT / "analysis" / "health.duckdb"
DATA = ROOT / "data"

print(f"Connecting to database at {DB}...")
con = duckdb.connect(str(DB))

# 1. Load raw CSVs
print("Loading raw CSVs...")
for t in ["country", "date", "health_system", "health_performance", "workforce"]:
    f = DATA / f"{t}.csv"
    if not f.exists():
        raise FileNotFoundError(f"Missing CSV: {f}")
    con.execute(f"CREATE OR REPLACE TABLE {t} AS SELECT * FROM read_csv_auto('{f.as_posix()}', header=True)")

# 2. Create country_quarter table (Pop-weighted averages)
print("Building country_quarter table...")
con.execute("""
CREATE OR REPLACE TABLE country_quarter AS
WITH base AS (
  SELECT hp.*, hs.population_thousands, hs.system_code,
         d.year, d.quarter, d.year_quarter, d.pandemic_phase,
         c.iso3, c.country_name, c.income_group, c.is_eu_member, c.who_region
  FROM health_performance hp
  JOIN health_system hs ON hp.system_id  = hs.system_id
  JOIN date d           ON hp.date_id    = d.date_id
  JOIN country c        ON hp.country_id = c.country_id
)
SELECT iso3, country_name, income_group, is_eu_member, who_region,
       date_id, year, quarter, year_quarter, pandemic_phase,
       SUM(icu_occupancy_pct          * population_thousands) / SUM(population_thousands) AS icu_occupancy_pct,
       SUM(ed_4hr_pct                 * population_thousands) / SUM(population_thousands) AS ed_4hr_pct,
       SUM(elective_wait_weeks        * population_thousands) / SUM(population_thousands) AS elective_wait_weeks,
       SUM(health_spend_per_capita_usd* population_thousands) / SUM(population_thousands) AS health_spend_per_capita_usd,
       SUM(avg_length_of_stay_days    * population_thousands) / SUM(population_thousands) AS avg_length_of_stay_days,
       SUM(readmission_30d_pct        * population_thousands) / SUM(population_thousands) AS readmission_30d_pct,
       SUM(beds_per_1000              * population_thousands) / SUM(population_thousands) AS beds_per_1000,
       SUM(respiratory_illness_pct    * population_thousands) / SUM(population_thousands) AS respiratory_illness_pct,
       SUM(excess_mortality_per_100k  * population_thousands) / SUM(population_thousands) AS excess_mortality_per_100k,
       SUM(mortality_per_1000         * population_thousands) / SUM(population_thousands) AS mortality_per_1000,
       SUM(cardiovascular_prevalence_pct * population_thousands) / SUM(population_thousands) AS cardiovascular_prevalence_pct,
       SUM(diabetes_prevalence_pct    * population_thousands) / SUM(population_thousands) AS diabetes_prevalence_pct,
       SUM(cancer_incidence_per_100k  * population_thousands) / SUM(population_thousands) AS cancer_incidence_per_100k,
       SUM(population_thousands) AS pop_k
FROM base GROUP BY ALL
""")

# 3. Create country_year table (Annual averages)
print("Building country_year table...")
con.execute("""
CREATE OR REPLACE TABLE country_year AS
SELECT iso3, country_name, income_group, is_eu_member, who_region, year,
       AVG(icu_occupancy_pct) AS icu_occupancy_pct,
       AVG(ed_4hr_pct) AS ed_4hr_pct,
       AVG(elective_wait_weeks) AS elective_wait_weeks,
       AVG(health_spend_per_capita_usd) AS health_spend_per_capita_usd,
       AVG(avg_length_of_stay_days) AS avg_length_of_stay_days,
       AVG(readmission_30d_pct) AS readmission_30d_pct
FROM country_quarter GROUP BY ALL
""")

# 4. Create workforce_region_year table (Annual survey data)
print("Building workforce_region_year table...")
con.execute("""
CREATE OR REPLACE TABLE workforce_region_year AS
SELECT w.*, hs.system_code, hs.system_name, hs.area_type, hs.population_thousands,
       c.iso3 AS country, c.country_name, c.income_group, c.is_eu_member
FROM workforce w
JOIN health_system hs ON w.system_id  = hs.system_id
JOIN country c       ON w.country_id = c.country_id
""")

# 5. Create phase_summary table (Pre/During/Post averages)
print("Building phase_summary table...")
con.execute("""
CREATE OR REPLACE TABLE phase_summary AS
SELECT iso3, country_name, pandemic_phase,
       AVG(icu_occupancy_pct) AS icu_occupancy_pct,
       AVG(ed_4hr_pct) AS ed_4hr_pct,
       AVG(elective_wait_weeks) AS elective_wait_weeks,
       AVG(health_spend_per_capita_usd) AS health_spend_per_capita_usd
FROM country_quarter GROUP BY ALL
""")

# 6. Create country_lookup table (For UI dropdowns)
print("Building country_lookup table...")
con.execute("""
CREATE OR REPLACE TABLE country_lookup AS
SELECT iso3, country_name, who_region, income_group,
       is_oecd_member, is_eu_member, healthcare_model, population_millions
FROM country ORDER BY country_name
""")

# 7. Sanity Check - Print Row Counts
counts = con.execute("""
    SELECT 'country_quarter' AS table_name, COUNT(*) AS row_count FROM country_quarter
    UNION ALL SELECT 'country_year', COUNT(*) FROM country_year
    UNION ALL SELECT 'workforce_region_year', COUNT(*) FROM workforce_region_year
    UNION ALL SELECT 'phase_summary', COUNT(*) FROM phase_summary
    ORDER BY 1
""").fetchall()
con.close()

print("\n--- Sanity Check Row Counts ---")
for t, n in counts:
    print(f"  {t:<24} {n}")
print(f"\nSuccess! Database built at: {DB}")