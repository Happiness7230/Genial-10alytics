import { COMPASS_DATASETS, sendJson } from '../_mockData.mjs';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed.' });
  }

  const querySlug = typeof req.query?.slug === 'string' ? req.query.slug : undefined;
  const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
  const slug = querySlug ?? pathname.replace(/^\/api\/compass\//, '').replace(/\/+$/, '');

  const dataset = Object.hasOwn(COMPASS_DATASETS, slug) ? COMPASS_DATASETS[slug] : undefined;
  if (!dataset) {
    return sendJson(res, 404, { code: 'NOT_FOUND', message: 'Unknown compass endpoint.' });
  }

  return sendJson(res, 200, dataset);
}
