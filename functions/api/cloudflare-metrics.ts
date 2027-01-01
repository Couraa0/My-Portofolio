/**
 * Cloudflare Pages Function / Worker Endpoint: GET /api/cloudflare-metrics
 *
 * Optional server-side proxy for Cloudflare GraphQL Analytics API (zero CORS issues,
 * keeps CF_API_TOKEN secret on Cloudflare Edge).
 *
 * Required Environment Variables in Cloudflare Dashboard (Pages / Workers -> Settings -> Variables):
 *   - CF_API_TOKEN : Cloudflare API Token with "Zone -> Analytics -> Read" permission
 *   - CF_ZONE_ID   : Zone ID of mrakha.my.id
 */

interface Env {
  CF_API_TOKEN?: string;
  CF_ZONE_ID?: string;
}

export const onRequestGet = async (context: { env: Env }) => {
  const token = context.env?.CF_API_TOKEN;
  const zoneId = context.env?.CF_ZONE_ID;

  const jsonHeaders = {
    'content-type': 'application/json;charset=UTF-8',
    'cache-control': 'no-store',
  };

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
