// Netlify serverless function: fetch publications for Dr. M. Loreto Mardones
// Uses the ADS / SciXplorer API (same token, same endpoint)
// Author disambiguation via author_facet_hier (decoded from SciXplorer search URL)

exports.handler = async function (event) {
  // CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, OPTIONS'
      },
      body: ''
    };
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  const ADS_API_TOKEN = process.env.ADS_API_TOKEN;
  // TODO: Replace with Dr. Mardones' ORCID when known
  // const ORCID_ID = '0000-0000-0000-0000';

  if (!ADS_API_TOKEN) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: false, error: 'ADS_API_TOKEN not configured' })
    };
  }

  const queryParams = event.queryStringParameters || {};
  const page = Math.max(1, parseInt(queryParams.page) || 1);
  const pageSize = Math.min(500, Math.max(1, parseInt(queryParams.pageSize) || 10));
  const start = (page - 1) * pageSize;

  // Disambiguated author query decoded from the user-supplied SciXplorer URL.
  // The outer OR selects any Mardones, M entry; the AND inner clause ensures we
  // only keep records that match one of the confirmed name variants for M. Loreto.
  const fqAuthor = [
    'author_facet_hier:"1/Mardones, M/Mardones, Mar\\u00eda"',
    'author_facet_hier:"1/Mardones, M/Mardones, Maria Loreto"',
    'author_facet_hier:"1/Mardones, M/Mardones, M  L"',
    'author_facet_hier:"1/Mardones, M/Mardones, M  Loreto"',
    'author_facet_hier:"1/Mardones, M/Mardones, ML"'
  ].join(' OR ');

  const baseUrl = 'https://api.adsabs.harvard.edu/v1/search/query';
  const fl = 'title,author,pub,year,bibcode,citation_count,abstract,doi';

  const params = new URLSearchParams({
    q: 'author:"Mardones"',
    fq: `(${fqAuthor})`,
    fl,
    rows: pageSize,
    start,
    sort: 'date desc'
  });

  const queryUrl = `${baseUrl}?${params.toString()}`;

  try {
    const fetchStart = Date.now();
    const response = await fetch(queryUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${ADS_API_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    const fetchTime = Date.now() - fetchStart;

    if (!response.ok) {
      const errorText = await response.text();
      return {
        statusCode: 500,
        headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: false, error: `ADS API error: ${response.status}`, details: errorText })
      };
    }

    const data = await response.json();
    if (!data.response) {
      return {
        statusCode: 500,
        headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: false, error: 'Unexpected ADS response structure' })
      };
    }

    const docs = data.response.docs || [];
    const numFound = data.response.numFound || 0;

    const publications = docs.map(doc => ({
      title: (Array.isArray(doc.title) ? doc.title[0] : doc.title) || 'Untitled',
      authors: doc.author || [],
      journal: doc.pub || 'Unknown',
      year: doc.year || 'N/A',
      bibcode: doc.bibcode || '',
      citations: doc.citation_count || 0,
      abstract: doc.abstract || '',
      doi: (Array.isArray(doc.doi) ? doc.doi[0] : doc.doi) || null
    }));

    const totalPages = Math.ceil(numFound / pageSize);
    const totalCitations = publications.reduce((sum, p) => sum + p.citations, 0);

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        success: true,
        publications,
        pagination: {
          currentPage: page,
          pageSize,
          totalResults: numFound,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
          start,
          end: Math.min(start + pageSize, numFound)
        },
        stats: {
          totalPublications: numFound,
          citationsThisPage: totalCitations
        },
        debug: { fetchTimeMs: fetchTime }
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: false, error: error.message })
    };
  }
};
