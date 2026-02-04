import { Handler, HandlerEvent, HandlerContext } from '@netlify/functions';

const BPS_API_BASE_URL = 'https://webapi.bps.go.id/v1/api';
const BPS_API_KEY = process.env.BPS_API_KEY;

interface BPSApiResponse {
  status: string;
  'data-availability'?: string;
  data?: any;
  error?: string;
}

/**
 * Netlify Function to proxy BPS Web API requests
 * This keeps the API key secure on the server side
 */
export const handler: Handler = async (
  event: HandlerEvent,
  context: HandlerContext
) => {
  // Only allow GET requests
  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method Not Allowed' }),
    };
  }

  // Check if API key is configured
  if (!BPS_API_KEY) {
    console.error('BPS_API_KEY is not configured');
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'API key not configured' }),
    };
  }

  try {
    // Parse query parameters
    const params = event.queryStringParameters || {};
    const endpoint = params.endpoint || '';

    if (!endpoint) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing endpoint parameter' }),
      };
    }

    // Build the BPS API URL
    const url = new URL(`${BPS_API_BASE_URL}/${endpoint}`);
    
    // Add all query parameters except 'endpoint'
    Object.entries(params).forEach(([key, value]) => {
      if (key !== 'endpoint' && value) {
        url.searchParams.append(key, value);
      }
    });

    // Add the API key
    url.searchParams.append('key', BPS_API_KEY);

    console.log(`Fetching BPS API: ${endpoint}`);

    // Make the request to BPS API
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`BPS API returned ${response.status}: ${response.statusText}`);
    }

    const data: BPSApiResponse = await response.json();

    // Return the response
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      },
      body: JSON.stringify(data),
    };
  } catch (error) {
    console.error('Error calling BPS API:', error);
    
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Failed to fetch data from BPS API',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
    };
  }
};
