import { COMPASS_DATASETS, sendJson } from './_mockData.mjs';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed.' });
  }

  return sendJson(res, 200, COMPASS_DATASETS['waste-risk']);
}
