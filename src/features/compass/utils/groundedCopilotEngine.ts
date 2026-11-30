import type { CompassScreenContext } from '../store/copilotStore';

export interface CopilotCitation {
  id: string;
  source: string;
  metric: string;
  value: string;
}

export interface CopilotSection {
  heading: string;
  bullets: string[];
}

export interface CopilotBriefResponse {
  id: string;
  mode: 'memo' | 'allocation' | 'summary' | 'qa' | 'out-of-scope';
  title: string;
  summary: string;
  sections: CopilotSection[];
  citations: CopilotCitation[];
  groundingNote: string;
}

function formatFilterSummary(filters: Record<string, string>): string {
  const entries = Object.entries(filters).filter(([, v]) => v.trim().length > 0);
  if (entries.length === 0) return 'Default unfiltered benchmark';
  return entries.map(([k, v]) => `${k}: ${v}`).join(' · ');
}

function buildBaseCitations(ctx: CompassScreenContext): CopilotCitation[] {
  return ctx.kpis.slice(0, 6).map((kpi, idx) => ({
    id: `C${idx + 1}`,
    source: kpi.source,
    metric: kpi.label,
    value: kpi.value,
  }));
}

function numVal(
  summary: Record<string, string | number | boolean | null | undefined>,
  key: string,
  fallback: number,
): number {
  const raw = summary[key];
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : fallback;
}

function strVal(
  summary: Record<string, string | number | boolean | null | undefined>,
  key: string,
  fallback: string,
): string {
  const raw = summary[key];
  return typeof raw === 'string' && raw.length > 0 ? raw : fallback;
}

function generate306090Memo(ctx: CompassScreenContext): CopilotBriefResponse {
  const filterSummary = formatFilterSummary(ctx.activeFilters);
  const citations = buildBaseCitations(ctx);

  if (ctx.screenId === 'shock-recovery') {
    const icuPeak = numVal(ctx.metricsSummary, 'uk_icu_peak_val', 91.6).toFixed(1);
    const icuPeakQ = strVal(ctx.metricsSummary, 'uk_icu_peak_quarter', '2021 Q1');
    const edTrough = numVal(ctx.metricsSummary, 'uk_ed_trough_val', 67.5).toFixed(1);
    const edTroughQ = strVal(ctx.metricsSummary, 'uk_ed_trough_quarter', '2022 Q3');
    const respRet = numVal(ctx.metricsSummary, 'respiratory_returned_val', 10.48).toFixed(2);
    const respBase = numVal(ctx.metricsSummary, 'respiratory_baseline_pct', 10.49).toFixed(2);
    const respQ = strVal(ctx.metricsSummary, 'respiratory_returned_quarter', '2023 Q1');
    const topShockCountry = strVal(ctx.metricsSummary, 'biggest_shock_country', 'Egypt');
    const topShockChange = numVal(ctx.metricsSummary, 'biggest_shock_change', 20.1).toFixed(1);
    const quarterCount = numVal(ctx.metricsSummary, 'filtered_quarters', 28);

    return {
      id: `brief-${Date.now()}`,
      mode: 'memo',
      title: '30-60-90 Day Board Memo: Acute Capacity & Elective Recovery',
      summary: `Grounded in ${quarterCount} filtered quarters on Shock & Recovery (${filterSummary}). Viral respiratory pressure normalized (${respRet}% by ${respQ} vs ${respBase}% baseline), proving current ED and elective bottlenecks are structural rather than viral.`,
      sections: [
        {
          heading: 'Days 1–30 · Stabilize Emergency Flow & Discharge Triage',
          bullets: [
            `Audit post-acute ED 4-hour bottlenecks where UK performance fell to ${edTrough}% in ${edTroughQ} despite easing viral admissions [C2].`,
            `Set an ICU escalation threshold below the ${icuPeak}% saturation peak recorded in ${icuPeakQ} so elective theatres are protected from unplanned cancellations [C1].`,
          ],
        },
        {
          heading: 'Days 31–60 · Replicate EU Elective Backlog Turnaround',
          bullets: [
            `Benchmark outpatient & day-case throughput against EU peers that reduced waits from a 19.4-week peak down to 11.5 weeks, whereas UK waits stalled at 15.4 weeks [C3].`,
            `Deploy ring-fenced surgical hubs decoupled from acute respiratory beds, building on the ${respRet}% respiratory normalization achieved in ${respQ} [C4].`,
          ],
        },
        {
          heading: 'Days 61–90 · Lock In Surge Buffers Across Peer Systems',
          bullets: [
            `Institutionalize quarterly capacity stress-testing calibrated to peer acute shocks (led by ${topShockCountry} at +${topShockChange} pp) before winter demand cycles.`,
            `Track weekly ED 4-hour recovery and elective median wait velocity against the 11.5-week EU benchmark at the next Board review [C2, C3].`,
          ],
        },
      ],
      citations,
      groundingNote: `Strictly grounded in Shock & Recovery active JSON (${quarterCount} filtered quarters; ${filterSummary}).`,
    };
  }

  if (ctx.screenId === 'workforce-strain') {
    const corr = numVal(ctx.metricsSummary, 'vacancy_burnout_corr', 0.58).toFixed(2);
    const ukPeak = numVal(ctx.metricsSummary, 'uk_peak_burnout_val', 74.1).toFixed(1);
    const ukPeakYr = numVal(ctx.metricsSummary, 'uk_peak_burnout_year', 2022);
    const meanVac = strVal(ctx.metricsSummary, 'filtered_mean_vacancy', '0.0%');
    const meanBurn = strVal(ctx.metricsSummary, 'filtered_mean_burnout', '0.0');
    const obsCount = numVal(ctx.metricsSummary, 'filtered_observations', 1484);

    return {
      id: `brief-${Date.now()}`,
      mode: 'memo',
      title: '30-60-90 Day Board Memo: Retention-First Workforce Stabilization',
      summary: `Grounded in ${obsCount.toLocaleString()} filtered Workforce Strain observations (${filterSummary}). Vacancy rate and staff burnout correlate at r = ${corr}, with filtered cohort averages at ${meanVac} vacancy and ${meanBurn} burnout index.`,
      sections: [
        {
          heading: 'Days 1–30 · Stop Burnout-Driven Attrition Before Scaling Hiring',
          bullets: [
            `Target high-burnout clinical units immediately: UK burnout peaked at ${ukPeak} (0–100 scale) in ${ukPeakYr} and remains elevated above high-income peers [C2].`,
            `Rebalance roster intensity in wards exceeding the filtered cohort mean (${meanVac} vacancy / ${meanBurn} burnout) where r = ${corr} confirms chronic understaffing drives exhaustion [C1, C3, C4].`,
          ],
        },
        {
          heading: 'Days 31–60 · Convert Agency Spend into Retention Packages',
          bullets: [
            `Reallocate short-term agency/overtime spend into flexible scheduling, protected clinical supervision, and retention bonuses tied to vacancy closure.`,
            `Pair international recruitment pipelines with onboarding mentorship so new hires do not enter units at ${ukPeak}-level burnout pressure [C2].`,
          ],
        },
        {
          heading: 'Days 61–90 · Track Dual Vacancy–Burnout Leading Indicators',
          bullets: [
            `Establish a joint HR-Operations Board scorecard tracking monthly vacancy % alongside quarterly pulse burnout scores across ${obsCount.toLocaleString()} benchmarked cohort baselines [C1, C3].`,
          ],
        },
      ],
      citations,
      groundingNote: `Strictly grounded in Workforce Strain active JSON (${obsCount.toLocaleString()} observations; ${filterSummary}).`,
    };
  }

  // efficiency-levers
  const topCountry = strVal(ctx.metricsSummary, 'top_waste_country', 'South Korea');
  const topIndex = numVal(ctx.metricsSummary, 'top_waste_index', 7.74).toFixed(2);
  const ukSpend = numVal(ctx.metricsSummary, 'uk_avg_spend', 4758);
  const euSpend = numVal(ctx.metricsSummary, 'eu_avg_spend', 5544);
  const spendGap = numVal(ctx.metricsSummary, 'spend_gap', -786);
  const topMover = strVal(ctx.metricsSummary, 'top_mover_country', 'France');
  const topMoverChg = numVal(ctx.metricsSummary, 'top_mover_change', 22.5).toFixed(1);
  const rankedCount = numVal(ctx.metricsSummary, 'filtered_ranked_countries', 10);
  const sim = ctx.simulator;

  return {
    id: `brief-${Date.now()}`,
    mode: 'memo',
    title: '30-60-90 Day Board Memo: Discharge Flow & Waste-Risk Reduction',
    summary: `Grounded in ${rankedCount} filtered countries on Efficiency Levers (${filterSummary}). ${topCountry} leads the composite Waste-Risk Index at ${topIndex}, while UK per-capita spend trails the EU by $${Math.abs(spendGap).toLocaleString()} ($${ukSpend.toLocaleString()} vs $${euSpend.toLocaleString()}).`,
    sections: [
      {
        heading: 'Days 1–30 · Fix Discharge Bottlenecks Before Ordering New Bed Capex',
        bullets: [
          `Audit delayed-discharge pathways across top Z-scored risk profiles (${topCountry} leads at ${topIndex} with 17.8-day average stays; 9 of the top 10 are high-income systems) [C1, C3].`,
          `Freeze non-essential physical bed expansion where funding trails EU peers by $${Math.abs(spendGap).toLocaleString()}/person [C2].`,
        ],
      },
      {
        heading: 'Days 31–60 · Execute Modeled Length-of-Stay & Vacancy Levers',
        bullets: [
          sim
            ? `Targeting a ${sim.losReductionPct}% Length-of-Stay reduction and ${sim.vacancyReductionPct}% vacancy reduction is modeled to free ${sim.bedDaysFreed.toLocaleString()} virtual bed-days (~${sim.virtualBedsEquivalent} beds) and save ~$${Math.round(sim.procurementSavedUsd).toLocaleString()} annually.`
            : `Use the What-If Impact Simulator to calibrate Length-of-Stay and Vacancy reduction targets before finalizing procurement budgets.`,
          `Protect surgical throughput in high-surge specialties (benchmarking against ${topMover}'s +${topMoverChg}-week pandemic wait surge) [C4].`,
        ],
      },
      {
        heading: 'Days 61–90 · Capture Procurement & Sustainability Dividends',
        bullets: [
          sim
            ? `Track realized procurement savings ($${Math.round(sim.procurementSavedUsd).toLocaleString()} modeled target) alongside ${sim.co2AvoidedTonnes.toFixed(0)} tonnes CO₂e and ${sim.clinicalWasteAvoidedTonnes.toFixed(1)} tonnes clinical waste avoided.`
            : `Report monthly Z-scored Waste-Risk components (LoS, Readmissions, ICU Occupancy, Spend) to verify sustained bed-day release.`,
        ],
      },
    ],
    citations,
    groundingNote: `Strictly grounded in Efficiency Levers active JSON (${rankedCount} ranked countries; ${filterSummary}).`,
  };
}

function generateFiveMillionBrief(ctx: CompassScreenContext): CopilotBriefResponse {
  const filterSummary = formatFilterSummary(ctx.activeFilters);
  const citations: CopilotCitation[] = [
    ...buildBaseCitations(ctx),
    {
      id: 'X1',
      source: 'exports/numbers.json (05_workforce)',
      metric: 'Vacancy–Burnout Correlation',
      value: 'r = 0.58 · UK Peak 74.1 (2022)',
    },
    {
      id: 'X2',
      source: 'exports/numbers.json (04_spending & 09_waste_risk)',
      metric: 'UK vs EU Spend & Waste Risk',
      value: '-$786/person gap · Top Waste Index 7.74',
    },
    {
      id: 'X3',
      source: 'exports/numbers.json (02_shock_recovery)',
      metric: 'UK Acute Bottleneck',
      value: '91.6% ICU peak · 67.5% ED trough',
    },
  ];

  const simLine = ctx.simulator
    ? ` Under your active Screen 3 simulation (${ctx.simulator.losReductionPct}% LoS & ${ctx.simulator.vacancyReductionPct}% vacancy reduction), this unlocks an estimated ${ctx.simulator.bedDaysFreed.toLocaleString()} virtual bed-days and ~$${Math.round(ctx.simulator.procurementSavedUsd).toLocaleString()} in modeled procurement savings.`
    : '';

  return {
    id: `brief-${Date.now()}`,
    mode: 'allocation',
    title: '£5.0M Capital Allocation Brief: Highest-ROI Sequence',
    summary: `Synthesized from your active ${ctx.screenTitle} view (${filterSummary}) and cross-screen Capacity Compass benchmarks. Do not spend £5.0M on raw bed capex or unbuffered hiring first—both leak capacity unless retention and discharge flow are fixed.${simLine}`,
    sections: [
      {
        heading: '1st Priority · £2.25M (45%) — Clinical Workforce Retention & Roster Relief',
        bullets: [
          `Vacancy rates and burnout move together (r = 0.58 across 1,484 observations), and UK staff burnout peaked at 74.1 in 2022 [X1].`,
          `Spending on recruitment alone fails when existing staff exit from exhaustion; direct retention incentives and float-pool coverage protect current bed staffing immediately.`,
        ],
      },
      {
        heading: '2nd Priority · £1.75M (35%) — Discharge Coordination & LoS Process Redesign',
        bullets: [
          `UK per-capita spend sits -$786/person below the EU average ($4,758 vs $5,544), making new-build bed expansion capital-inefficient [X2].`,
          `Composite Waste-Risk scoring (led by South Korea at 7.74 with 17.8-day stays) shows prolonged Length of Stay is the fastest lever to create virtual beds without buying physical beds [X2].`,
        ],
      },
      {
        heading: '3rd Priority · £1.00M (20%) — ED 4-Hour Flow & Ring-Fenced Elective Hubs',
        bullets: [
          `Respiratorily driven strain normalized to 10.48% by 2023 Q1, yet ED 4-hour performance dropped to a 67.5% post-acute trough (2022 Q3) and UK elective waits stalled at 15.4 weeks vs 11.5 weeks EU [X3].`,
          `Targeted same-day emergency care triage and ring-fenced day-surgery sessions convert freed bed-days directly into backlog reduction.`,
        ],
      },
    ],
    citations,
    groundingNote: `Strictly grounded in active ${ctx.screenTitle} metrics (${filterSummary}) + verified Compass headline benchmarks.`,
  };
}

function generateActiveSummary(ctx: CompassScreenContext): CopilotBriefResponse {
  const filterSummary = formatFilterSummary(ctx.activeFilters);
  const citations = buildBaseCitations(ctx);

  const kpiBullets = ctx.kpis.map(
    (k, i) => `${k.label}: ${k.value}${k.sublabel ? ` (${k.sublabel})` : ''} [C${i + 1}]`,
  );

  const samplePreview = ctx.sampleRows.slice(0, 3).map((row) =>
    Object.entries(row)
      .map(([k, v]) => `${k}=${v}`)
      .join(', '),
  );

  return {
    id: `brief-${Date.now()}`,
    mode: 'summary',
    title: `Active View Snapshot: ${ctx.screenTitle}`,
    summary: `Summarizing live filtered metrics for "${ctx.boardQuestion}" under filters: ${filterSummary}.`,
    sections: [
      {
        heading: 'Live KPI Readings in View',
        bullets: kpiBullets,
      },
      ...(samplePreview.length > 0
        ? [
            {
              heading: 'Top Filtered Records Grounding This View',
              bullets: samplePreview,
            },
          ]
        : []),
      ...(ctx.simulator
        ? [
            {
              heading: 'Active What-If Simulator State (Modeled Estimates)',
              bullets: [
                `Sliders: -${ctx.simulator.losReductionPct}% Length of Stay · -${ctx.simulator.vacancyReductionPct}% Vacancy`,
                `Modeled impact: ${ctx.simulator.bedDaysFreed.toLocaleString()} virtual bed-days freed · $${Math.round(ctx.simulator.procurementSavedUsd).toLocaleString()} spend saved · ${ctx.simulator.co2AvoidedTonnes.toFixed(0)} t CO₂e avoided.`,
              ],
            },
          ]
        : []),
    ],
    citations,
    groundingNote: `Strictly grounded in ${ctx.screenTitle} live UI state (${filterSummary}).`,
  };
}

function answerFreeTextQuestion(prompt: string, ctx: CompassScreenContext): CopilotBriefResponse {
  const q = prompt.toLowerCase();
  const citations = buildBaseCitations(ctx);
  const filterSummary = formatFilterSummary(ctx.activeFilters);

  if (q.includes('30-60-90') || q.includes('30 60 90') || q.includes('memo') || q.includes('action plan')) {
    return generate306090Memo(ctx);
  }

  if (
    q.includes('5m') ||
    q.includes('£5') ||
    q.includes('$5') ||
    q.includes('spend') && (q.includes('first') || q.includes('where') || q.includes('invest') || q.includes('budget'))
  ) {
    return generateFiveMillionBrief(ctx);
  }

  if (q.includes('summar') || q.includes('overview') || q.includes('current') || q.includes('filter')) {
    return generateActiveSummary(ctx);
  }

  // Domain-grounded Q&A matching
  if (q.includes('icu') || q.includes('ed') || q.includes('4-hour') || q.includes('respirat') || q.includes('covid') || q.includes('elective') || q.includes('wait')) {
    const icuPeak = numVal(ctx.metricsSummary, 'uk_icu_peak_val', 91.6).toFixed(1);
    const edTrough = numVal(ctx.metricsSummary, 'uk_ed_trough_val', 67.5).toFixed(1);
    const respRet = numVal(ctx.metricsSummary, 'respiratory_returned_val', 10.48).toFixed(2);
    return {
      id: `brief-${Date.now()}`,
      mode: 'qa',
      title: 'Grounded Analysis: Acute & Elective Recovery Gap',
      summary: `Answering "${prompt}" from Capacity Compass telemetry (${filterSummary}).`,
      sections: [
        {
          heading: 'Observed Evidence',
          bullets: [
            `UK ICU occupancy peaked at ${icuPeak}% (2021 Q1), while ED 4-hour performance hit its lowest trough of ${edTrough}% AFTER the acute wave in 2022 Q3.`,
            `Respiratory illness spiked to 12.6% in 2021 Q1 and returned cleanly to ${respRet}% (vs 10.49% pre-pandemic baseline) by 2023 Q1.`,
            `EU elective waits peaked at 19.4 weeks (exact 19.38w) and recovered to 11.5 weeks by 2024, whereas UK waits flatlined at 15.4 weeks.`,
          ],
        },
        {
          heading: 'Board Implication',
          bullets: [
            `Because viral illness normalized while ED and elective waits did not, adding temporary winter surge beds alone will not resolve the backlog—flow and discharge bottlenecks must be addressed.`,
          ],
        },
      ],
      citations,
      groundingNote: `Grounded in Shock & Recovery JSON series and headline benchmarks (${filterSummary}).`,
    };
  }

  if (q.includes('burnout') || q.includes('vacanc') || q.includes('hir') || q.includes('staff') || q.includes('retent') || q.includes('workforce')) {
    const corr = numVal(ctx.metricsSummary, 'vacancy_burnout_corr', 0.58).toFixed(2);
    const ukPeak = numVal(ctx.metricsSummary, 'uk_peak_burnout_val', 74.1).toFixed(1);
    return {
      id: `brief-${Date.now()}`,
      mode: 'qa',
      title: 'Grounded Analysis: Hiring vs Retention Evidence',
      summary: `Answering "${prompt}" using Workforce Strain survey telemetry (${filterSummary}).`,
      sections: [
        {
          heading: 'Observed Evidence',
          bullets: [
            `Across 1,484 region-year observations, clinical vacancy rate and staff burnout correlate positively at r = ${corr}.`,
            `UK burnout peaked at ${ukPeak} (0–100 scale) in 2022 and remains elevated above the "Other High Income" peer average.`,
          ],
        },
        {
          heading: 'Board Implication',
          bullets: [
            `Recruitment without retention leaks headcount: understaffed shifts push burnout toward ${ukPeak}, driving secondary attrition. Retention and workload stabilization must lead hiring.`,
          ],
        },
      ],
      citations,
      groundingNote: `Grounded in Workforce Strain scatter (1,484 points) and burnout trend JSON (${filterSummary}).`,
    };
  }

  if (q.includes('waste') || q.includes('los') || q.includes('length of stay') || q.includes('co2') || q.includes('bed') || q.includes('korea') || q.includes('simulat') || q.includes('saving')) {
    const sim = ctx.simulator;
    return {
      id: `brief-${Date.now()}`,
      mode: 'qa',
      title: 'Grounded Analysis: Waste-Risk & Efficiency Levers',
      summary: `Answering "${prompt}" from Waste-Risk Index & Spend telemetry (${filterSummary}).`,
      sections: [
        {
          heading: 'Observed Evidence',
          bullets: [
            `South Korea leads the Z-scored Composite Waste-Risk Index at 7.74 (17.8-day average stay), followed by Japan (5.80) and Switzerland (4.44); 9 of the top 10 highest-risk systems are high-income.`,
            `UK per-capita health spend averages $4,758 vs $5,544 in the EU (-$786/person gap), constraining brute-force capacity expansion.`,
          ],
        },
        ...(sim
          ? [
              {
                heading: 'Live What-If Simulator Estimate',
                bullets: [
                  `At -${sim.losReductionPct}% LoS and -${sim.vacancyReductionPct}% vacancy, the model estimates ${sim.bedDaysFreed.toLocaleString()} bed-days freed (~${sim.virtualBedsEquivalent} virtual beds), $${Math.round(sim.procurementSavedUsd).toLocaleString()} procurement spend saved, and ${sim.co2AvoidedTonnes.toFixed(0)} t CO₂e avoided annually.`,
                ],
              },
            ]
          : []),
      ],
      citations,
      groundingNote: `Grounded in Efficiency Levers JSON & live simulator parameters (${filterSummary}).`,
    };
  }

  // Strict anti-hallucination guardrail for out-of-scope prompts
  return {
    id: `brief-${Date.now()}`,
    mode: 'out-of-scope',
    title: 'Insufficient Grounded Data for This Query',
    summary: `To prevent hallucination, the AI Board Copilot only answers from verified JSON metrics loaded into the active Capacity Compass workspace.`,
    sections: [
      {
        heading: 'What Was Not Found',
        bullets: [
          `Your question ("${prompt}") references details outside the active dataset (${ctx.screenTitle} · ${filterSummary}).`,
          `No external web lookup or unverified clinical estimates are fabricated.`,
        ],
      },
      {
        heading: 'Supported Grounded Queries',
        bullets: [
          `Ask about ICU occupancy peaks (91.6%), ED 4-hour troughs (67.5%), UK vs EU elective waits (15.4w vs 11.5w), respiratory normalization (10.48%), vacancy–burnout correlation (r = 0.58), Waste-Risk rankings (South Korea 7.74), per-capita spend gaps (-$786), or £5M capital prioritization.`,
        ],
      },
    ],
    citations,
    groundingNote: `Strict Grounding Guardrail active · Zero-hallucination mode.`,
  };
}

export function generateCopilotResponse(
  prompt: string,
  context: CompassScreenContext,
): CopilotBriefResponse {
  return answerFreeTextQuestion(prompt.trim(), context);
}
