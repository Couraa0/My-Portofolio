interface Env {
  CF_API_TOKEN?: string;
  CF_ZONE_ID?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  ADMIN_ALLOWED_EMAIL?: string;
}

const jsonHeaders = {
  'content-type': 'application/json;charset=UTF-8',
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
};

function unauthorized(message = 'Unauthorized'): Response {
  return new Response(JSON.stringify({ configured: false, error: message }), {
    status: 401,
    headers: jsonHeaders,
  });
}

function forbidden(message = 'Forbidden'): Response {
  return new Response(JSON.stringify({ configured: false, error: message }), {
    status: 403,
    headers: jsonHeaders,
  });
}

async function verifyAdminJwt(request: Request, env: Env): Promise<Response | null> {
  const authHeader = request.headers.get('authorization') || '';
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return unauthorized('Unauthorized');
  }

  const jwt = authHeader.slice(7).trim();
  if (!jwt || jwt.split('.').length !== 3) {
    return unauthorized('Invalid token format');
  }

  const supabaseUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const supabaseAnonKey = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();

  // Fail-closed: never serve metrics publicly if server-side auth verifier is missing
  if (!supabaseUrl || !supabaseAnonKey) {
    return new Response(
      JSON.stringify({
        configured: false,
        errorMessage: 'SUPABASE_URL dan SUPABASE_ANON_KEY belum diatur di Runtime Variables Worker.',
      }),
      { status: 503, headers: jsonHeaders }
    );
  }

  try {
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwt}`,
        apikey: supabaseAnonKey,
      },
    });

    if (!userRes.ok) {
      return unauthorized('Invalid or expired session');
    }

    const user = (await userRes.json()) as { id?: string; email?: string; role?: string };
    if (!user?.id || user.role !== 'authenticated') {
      return unauthorized('Authenticated admin session required');
    }

    const allowedEmail = (env.ADMIN_ALLOWED_EMAIL || '').trim().toLowerCase();
    if (allowedEmail && (user.email || '').trim().toLowerCase() !== allowedEmail) {
      return forbidden('Forbidden');
    }

    return null;
  } catch {
    return unauthorized('Auth verification failed');
  }
}

export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const authError = await verifyAdminJwt(context.request, context.env);
  if (authError) {
    return authError;
  }

  const token = context.env?.CF_API_TOKEN;
  const zoneId = context.env?.CF_ZONE_ID;

  if (!token || !zoneId) {
    return new Response(
      JSON.stringify({
        configured: false,
        periodLabel: '24 Jam Terakhir',
        errorMessage: 'CF_API_TOKEN dan CF_ZONE_ID belum dikonfigurasi di environment Cloudflare.',
      }),
      { status: 200, headers: jsonHeaders }
    );
  }

  const sinceIso = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const query = `
    query GetZonePerformance($zoneTag: String!, $since: Time!) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          httpRequests1hGroups(limit: 24, filter: { datetime_geq: $since }) {
            sum {
              requests
              cachedRequests
              bytes
              cachedBytes
              threats
            }
            uniq {
              uniques
            }
          }
        }
      }
    }
  `;

  try {
    const cfRes = await fetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables: { zoneTag: zoneId, since: sinceIso },
      }),
    });

    if (!cfRes.ok) {
      return new Response(
        JSON.stringify({
          configured: false,
          errorMessage: `Cloudflare GraphQL HTTP ${cfRes.status}`,
        }),
        { status: 200, headers: jsonHeaders }
      );
    }

    const payload = (await cfRes.json()) as {
      errors?: Array<{ message?: string }>;
      data?: {
        viewer?: {
          zones?: Array<{
            httpRequests1hGroups?: Array<{
              sum?: {
                requests?: number;
                cachedRequests?: number;
                bytes?: number;
                cachedBytes?: number;
                threats?: number;
              };
              uniq?: { uniques?: number };
            }>;
          }>;
        };
      };
    };

    if (payload.errors && payload.errors.length > 0) {
      return new Response(
        JSON.stringify({
          configured: false,
          errorMessage: payload.errors[0]?.message || 'Cloudflare GraphQL returned an error.',
        }),
        { status: 200, headers: jsonHeaders }
      );
    }

    const groups = payload.data?.viewer?.zones?.[0]?.httpRequests1hGroups ?? [];
    let totalRequests = 0;
    let cachedRequests = 0;
    let totalBandwidthBytes = 0;
    let cachedBandwidthBytes = 0;
    let threatsBlocked = 0;
    let uniqueVisitors = 0;

    for (const g of groups) {
      totalRequests += g.sum?.requests ?? 0;
      cachedRequests += g.sum?.cachedRequests ?? 0;
      totalBandwidthBytes += g.sum?.bytes ?? 0;
      cachedBandwidthBytes += g.sum?.cachedBytes ?? 0;
      threatsBlocked += g.sum?.threats ?? 0;
      uniqueVisitors += g.uniq?.uniques ?? 0;
    }

    const cacheHitRatioPct =
      totalRequests > 0 ? Math.round((cachedRequests / totalRequests) * 1000) / 10 : 0;

    return new Response(
      JSON.stringify({
        configured: true,
        periodLabel: '24 Jam Terakhir',
        totalRequests,
        cachedRequests,
        cacheHitRatioPct,
        totalBandwidthBytes,
        cachedBandwidthBytes,
        threatsBlocked,
        uniqueVisitors,
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        configured: false,
        errorMessage: err instanceof Error ? err.message : 'Gagal menghubungi Cloudflare GraphQL',
      }),
      { status: 200, headers: jsonHeaders }
    );
  }
};
