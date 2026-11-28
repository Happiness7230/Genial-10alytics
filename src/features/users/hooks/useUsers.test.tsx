import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { clearAuthSession, createDemoSession, setAuthSession } from '@/lib/auth';
import { resetMockDb } from '@/mocks/handlers';
import { setMockFailureMode, setMockLatency } from '@/mocks/mockConfig';
import { server } from '@/mocks/server';
import { useUpdateUser, useUsersList } from './useUsers';

function createWrapper(client: QueryClient) {
  return function QueryWrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

beforeEach(() => {
  setMockLatency(0);
  setMockFailureMode('none');
  setAuthSession(createDemoSession('owner'));
});

afterEach(() => {
  server.resetHandlers();
  resetMockDb();
  setMockLatency(120);
  setMockFailureMode('none');
  clearAuthSession({ broadcast: false });
});

afterAll(() => {
  server.close();
});

describe('Phase 6 TanStack Query users hooks', () => {
  it('applies optimistic update on useUpdateUser and commits on server success', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    setMockLatency(30);

    const wrapper = createWrapper(queryClient);
    const { result } = renderHook(
      () => ({
        list: useUsersList({ page: 1, pageSize: 10, sortBy: 'name', sortDir: 'asc' }),
        update: useUpdateUser(),
      }),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.list.isSuccess).toBe(true);
    });

    const firstUser = result.current.list.data?.items[0];
    expect(firstUser?.id).toBe('usr_1');

    act(() => {
      result.current.update.mutate({
        id: 'usr_1',
        input: { name: 'Ada Byron' },
      });
    });

    await waitFor(() => {
      expect(result.current.list.data?.items[0]?.name).toBe('Ada Byron');
    });

    await waitFor(() => {
      expect(result.current.update.isSuccess).toBe(true);
    });
    expect(result.current.list.data?.items[0]?.name).toBe('Ada Byron');
  });

  it('rolls back optimistic update when useUpdateUser fails', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    const wrapper = createWrapper(queryClient);
    const { result } = renderHook(
      () => ({
        list: useUsersList({ page: 1, pageSize: 10, sortBy: 'name', sortDir: 'asc' }),
        update: useUpdateUser(),
      }),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.list.isSuccess).toBe(true);
    });

    const originalName = result.current.list.data?.items[0]?.name;
    expect(originalName).toBe('Ada Lovelace');

    let releasePatch: () => void = () => undefined;
    const patchGate = new Promise<void>((resolve) => {
      releasePatch = resolve;
    });

    server.use(
      http.patch('*/api/users/:id', async () => {
        await patchGate;
        return HttpResponse.json(
          { code: 'SERVER_ERROR', message: 'Cannot persist change' },
          { status: 500 },
        );
      }),
    );

    act(() => {
      result.current.update.mutate({
        id: 'usr_1',
        input: { name: 'Optimistic Transient Name' },
      });
    });

    await waitFor(() => {
      expect(result.current.list.data?.items[0]?.name).toBe('Optimistic Transient Name');
    });

    releasePatch();

    await waitFor(() => {
      expect(result.current.update.isError).toBe(true);
    });

    await waitFor(() => {
      expect(result.current.list.data?.items[0]?.name).toBe('Ada Lovelace');
    });
  });
});
