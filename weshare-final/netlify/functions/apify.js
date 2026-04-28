exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };

  try {
    const APIFY_TOKEN = process.env.APIFY_TOKEN;
    const { action, runId, datasetId, handle } = JSON.parse(event.body || '{}');

    let url, options;

    if (action === 'start-posts') {
      url = `https://api.apify.com/v2/acts/apify~instagram-scraper/runs?token=${APIFY_TOKEN}`;
      options = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          directUrls: [`https://www.instagram.com/${handle}/`],
          resultsType: 'posts',
          resultsLimit: 30,
          addParentData: true,
          proxy: { useApifyProxy: true, apifyProxyGroups: ['RESIDENTIAL'] }
        })
      };
    } else if (action === 'start-profile') {
      url = `https://api.apify.com/v2/acts/apify~instagram-profile-scraper/runs?token=${APIFY_TOKEN}`;
      options = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: [handle] })
      };
    } else if (action === 'status') {
      url = `https://api.apify.com/v2/actor-runs/${runId}?token=${APIFY_TOKEN}`;
      options = { method: 'GET' };
    } else if (action === 'dataset') {
      url = `https://api.apify.com/v2/datasets/${datasetId}/items?token=${APIFY_TOKEN}&limit=35`;
      options = { method: 'GET' };
    } else {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'action invalida' }) };
    }

    const resp = await fetch(url, options);
    const text = await resp.text();
    return { statusCode: resp.status, headers, body: text };

  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
