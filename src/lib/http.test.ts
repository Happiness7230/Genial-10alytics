import { QueryClient } from '@tanstack/react-query';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { clearAuthSession, createDemoSession, getAuthSession, registerLogoutCleanup, setAuthSession } from '@/lib/auth';
import { apiRequest, isApiError } from '@/lib/http';
import { usersApi } from '@/features/users';
import { resetMockDb } from '@/mocks/handlers';
import { server } from '@/mocks/server';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  resetMockDb();
  clearAuthSession({ broadcast: false });
});

afterAll(() => {
  server.close();
});

describe('Phase 6 HTTP client, Auth session & Users API', () => {
  it('blocks requests to non-allowlisted origins', async () => {
    await expect(apiRequest('https://evil.attacker.example/steal')).rejects.toSatisfy(
      (err: unknown) => isApiError(err) && err.code === 'DISALLOWED_ORIGIN',
    );
  });

  it('attaches X-CSRF-Token and Idempotency-Key on POST mutations', async () => {
    let seenCsrf = '';
    let seenIdem = '';

    server.use(
      http.post('*/api/users', ({ request }) => {
        seenCsrf = request.headers.get('X-CSRF-Token') ?? '';
        seenIdem = request.headers.get('Idempotency-Key') ?? '';
        return HttpResponse.json(
          {
            id: 'usr_new',
            name: 'New User',
            email: 'new@genial.example.com',
            role: 'member',
            status: 'invited',
            department: 'Engineering',
            lastActiveAt: '2026-11-28T00:00:00Z',
            createdAt: '2026-11-28T00:00:00Z',
          },
          { status: 201 },
        );
      }),
    );

    setAuthSession(createDemoSession('owner'));
    const created = await usersApi.create({
      name: 'New User',
      email: 'new@genial.example.com',
      role: 'member',
      department: 'Engineering',
    });

    expect(created.id).toBe('usr_new');
    expect(seenCsrf.length).toBeGreaterThan(0);
    expect(seenIdem.length).toBeGreaterThan(0);
  });

  it('deduplicates concurrent 401 refreshes via single-flight and retries once', async () => {
    let refreshCalls = 0;
    let firstWaveAttempts = 0;

    server.use(
      http.get('*/api/users', () => {
        firstWaveAttempts += 1;
        if (firstWaveAttempts <= 2) {
          return HttpResponse.json({ code: 'EXPIRED', message: 'Expired' }, { status: 401 });
        }
        return HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 10 });
      }),
      http.post('*/api/auth/refresh', () => {
        refreshCalls += 1;
        return HttpResponse.json({
          accessToken: 'mem_refreshed_token',
          expiresInSeconds: 900,
        });
      }),
    );

    setAuthSession(createDemoSession('owner'));
    const [a, b] = await Promise.all([usersApi.list(), usersApi.list()]);

    expect(a.items).toEqual([]);
    expect(b.items).toEqual([]);
    expect(refreshCalls).toBe(1);
    expect(getAuthSession()?.accessToken).toBe('mem_refreshed_token');
  });

  it('validates API responses with Zod and clears QueryClient on logout', async () => {
    const qc = new QueryClient();
    const clearSpy = vi.spyOn(qc, 'clear');
    registerLogoutCleanup(() => {
      qc.clear();
    });

    server.use(
      http.get('*/api/users/bad', () =>
        HttpResponse.json({ id: 123, broken: true }),
      ),
    );

    await expect(usersApi.detail('bad')).rejects.toSatisfy(
      (err: unknown) => isApiError(err) && err.code === 'INVALID_RESPONSE_SCHEMA',
    );

    setAuthSession(createDemoSession('owner'));
    clearAuthSession({ broadcast: false });
    expect(getAuthSession()).toBeNull();
    expect(clearSpy).toHaveBeenCalledTimes(1);
  });
});
