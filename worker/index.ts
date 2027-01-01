import { onRequestGet as handleCloudflareMetrics } from '../functions/api/cloudflare-metrics';

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: AssetsBinding;
  CF_API_TOKEN?: string;
  CF_ZONE_ID?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  ADMIN_ALLOWED_EMAIL?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/cloudflare-metrics' || url.pathname === '/api/cloudflare-metrics/') {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'access-control-allow-methods': 'GET, OPTIONS',
            'access-control-allow-headers': 'Content-Type, Authorization',
          },
        });
      }
      if (request.method === 'GET') {
        return handleCloudflareMetrics({ request, env });
      }
      return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
        status: 405,
        headers: { 'content-type': 'application/json;charset=UTF-8' },
      });
    }

    if (url.pathname.startsWith('/api/')) {
      return new Response(
        JSON.stringify({ error: 'API endpoint not found', path: url.pathname }),
        {
          status: 404,
          headers: { 'content-type': 'application/json;charset=UTF-8' },
        }
      );
    }

    return env.ASSETS.fetch(request);
  },
};
