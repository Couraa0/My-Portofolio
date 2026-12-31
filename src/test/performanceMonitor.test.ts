import { describe, it, expect } from 'vitest';
import {
  computePercentile,
  computeWebVitalsScore,
  isCloudflareProxyIp,
  parseCloudflareTraceText,
  resolveColoCity,
} from '@/lib/performanceMonitor';

describe('Cloudflare & DB Performance Monitor Helpers', () => {
  it('parses /cdn-cgi/trace key-value payload and ignores HTML SPA fallbacks', () => {
    const sampleTrace = `fl=451f102
h=mrakha.my.id
ip=203.0.113.42
colo=CGK
http=http/3
loc=ID
tls=TLSv1.3
warp=off`;

    const parsed = parseCloudflareTraceText(sampleTrace);
    expect(parsed.colo).toBe('CGK');
    expect(parsed.http).toBe('http/3');
    expect(parsed.tls).toBe('TLSv1.3');
    expect(parsed.loc).toBe('ID');

    expect(parseCloudflareTraceText('<!doctype html><html><body>SPA</body></html>')).toEqual({});
  });

  it('resolves IATA Cloudflare PoP codes to human-readable cities', () => {
    expect(resolveColoCity('CGK')).toBe('CGK — Jakarta, Indonesia');
    expect(resolveColoCity('sin')).toBe('SIN — Singapore, SG');
    expect(resolveColoCity('XYZ')).toBe('XYZ — Cloudflare Edge');
    expect(resolveColoCity(null)).toBe('Local / Direct');
  });

  it('detects Cloudflare Anycast IPv4 proxy ranges accurately', () => {
    expect(isCloudflareProxyIp('104.21.45.112')).toBe(true);
    expect(isCloudflareProxyIp('172.67.188.14')).toBe(true);
    expect(isCloudflareProxyIp('8.8.8.8')).toBe(false);
    expect(isCloudflareProxyIp('127.0.0.1')).toBe(false);
  });

  it('computes Core Web Vitals performance score and rating accurately', () => {
    const fast = computeWebVitalsScore({
      ttfbMs: 85,
      fcpMs: 650,
      lcpMs: 1200,
      domLoadMs: 1100,
      cls: 0.01,
    });
    expect(fast.score).toBeGreaterThanOrEqual(90);
    expect(fast.rating).toBe('good');

    const slow = computeWebVitalsScore({
      ttfbMs: 1600,
      fcpMs: 3800,
      lcpMs: 5200,
      domLoadMs: 6500,
      cls: 0.35,
    });
    expect(slow.score).toBeLessThan(60);
    expect(slow.rating).toBe('poor');
  });

  it('calculates P50 and P95 percentiles cleanly', () => {
    const latencies = [40, 55, 60, 75, 80, 90, 100, 110, 130, 420];
    expect(computePercentile(latencies, 50)).toBe(80);
    expect(computePercentile(latencies, 95)).toBe(420);
    expect(computePercentile([], 95)).toBe(0);
  });
});
