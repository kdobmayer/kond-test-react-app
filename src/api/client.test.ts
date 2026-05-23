import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiClient, ApiError, addRequestInterceptor } from '../api/client';

describe('API Client', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('makes GET request', async () => {
    const mockResponse = { data: 'test' };
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockResponse), { status: 200 })
    );
    const result = await apiClient.get('/test');
    expect(result).toEqual(mockResponse);
  });

  it('makes POST request with body', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 1 }), { status: 201 })
    );
    const result = await apiClient.post('/test', { name: 'test' });
    expect(result).toEqual({ id: 1 });
  });

  it('throws ApiError on non-ok response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Not Found', { status: 404, statusText: 'Not Found' })
    );
    await expect(apiClient.get('/missing')).rejects.toThrow(ApiError);
  });

  it('retries on 500 errors', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('', { status: 500, statusText: 'Internal Server Error' }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const result = await apiClient.get('/flaky', { retryDelay: 1 });
    expect(result).toEqual({ ok: true });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('applies request interceptors', async () => {
    addRequestInterceptor((config) => ({
      ...config,
      headers: { ...config.headers as object, 'X-Custom': 'test' },
    }));
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({}), { status: 200 })
    );
    await apiClient.get('/test');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ headers: expect.objectContaining({ 'X-Custom': 'test' }) })
    );
  });

  it('handles empty response body', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('', { status: 200 })
    );
    const result = await apiClient.delete('/item/1');
    expect(result).toBeNull();
  });

  it('returns text for non-JSON success responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('ok', {
        status: 200,
        headers: { 'Content-Type': 'text/plain' },
      })
    );
    const result = await apiClient.get<string>('/status');
    expect(result).toBe('ok');
  });
});
