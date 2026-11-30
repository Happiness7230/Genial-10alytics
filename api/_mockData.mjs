import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export const COMPASS_DATASETS = {
  numbers: require('../exports/numbers.json'),
  'shock-recovery': require('../backend/mocks/shock-recovery-GBR.json'),
  'country-icu': require('../backend/mocks/country-comparison-icu.json'),
  'uk-vs-eu-elective': require('../backend/mocks/uk-vs-eu-elective.json'),
  'nordics-recovery': require('../backend/mocks/nordics-recovery.json'),
  'respiratory-illness': require('../backend/mocks/respiratory-illness.json'),
  'workforce-scatter': require('../backend/mocks/workforce-scatter.json'),
  'burnout-trend': require('../backend/mocks/burnout-trend.json'),
  'waste-risk': require('../backend/mocks/waste-risk-index.json'),
  'spending-uk-vs-eu': require('../backend/mocks/spending-uk-vs-eu.json'),
  'cancer-trends': require('../backend/mocks/cancer-trends.json'),
  'elective-top-movers': require('../backend/mocks/elective-top-movers.json'),
};

export function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (statusCode === 200) {
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600');
  }
  res.end(JSON.stringify(payload));
}
