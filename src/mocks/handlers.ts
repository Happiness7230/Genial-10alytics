import { delay, http, HttpResponse } from 'msw';
import burnoutTrendData from '@backend/mocks/burnout-trend.json';
import cancerTrendsData from '@backend/mocks/cancer-trends.json';
import countryComparisonIcuData from '@backend/mocks/country-comparison-icu.json';
import electiveTopMoversData from '@backend/mocks/elective-top-movers.json';
import nordicsRecoveryData from '@backend/mocks/nordics-recovery.json';
import respiratoryIllnessData from '@backend/mocks/respiratory-illness.json';
import shockRecoveryGbrData from '@backend/mocks/shock-recovery-GBR.json';
import spendingUkVsEuData from '@backend/mocks/spending-uk-vs-eu.json';
import ukVsEuElectiveData from '@backend/mocks/uk-vs-eu-elective.json';
import wasteRiskIndexData from '@backend/mocks/waste-risk-index.json';
import workforceScatterData from '@backend/mocks/workforce-scatter.json';
import numbersData from '@exports/numbers.json';
import type { UserRecord } from '@/features/users/schemas/user.schema';
import { mockConfig } from '@/mocks/mockConfig';

const SEED_USERS: UserRecord[] = [
  {
    id: 'usr_1',
    name: 'Ada Lovelace',
    email: 'ada@genial.example.com',
    role: 'owner',
    status: 'active',
    department: 'Platform',
    lastActiveAt: '2026-11-28T06:00:00Z',
    createdAt: '2026-01-12T09:00:00Z',
  },
  {
    id: 'usr_2',
    name: 'Grace Hopper',
    email: 'grace@genial.example.com',
    role: 'admin',
    status: 'active',
    department: 'Infrastructure',
    lastActiveAt: '2026-11-28T05:30:00Z',
    createdAt: '2026-02-04T11:20:00Z',
  },
  {
    id: 'usr_3',
    name: 'Alan Turing',
    email: 'alan@genial.example.com',
    role: 'admin',
    status: 'active',
    department: 'Security',
    lastActiveAt: '2026-11-27T21:15:00Z',
    createdAt: '2026-03-19T14:40:00Z',
  },
  {
    id: 'usr_4',
    name: 'Barbara Liskov',
    email: 'barbara@genial.example.com',
    role: 'member',
    status: 'active',
    department: 'Design Systems',
    lastActiveAt: '2026-11-27T17:00:00Z',
    createdAt: '2026-04-02T08:10:00Z',
  },
  {
    id: 'usr_5',
    name: 'Margaret Hamilton',
    email: 'margaret@genial.example.com',
    role: 'member',
    status: 'invited',
    department: 'Reliability',
    lastActiveAt: '2026-11-26T12:00:00Z',
    createdAt: '2026-11-20T10:00:00Z',
  },
  {
    id: 'usr_6',
    name: 'Ken Thompson',
    email: 'ken@genial.example.com',
    role: 'viewer',
    status: 'suspended',
    department: 'Compliance',
    lastActiveAt: '2026-10-15T16:45:00Z',
    createdAt: '2026-05-11T13:05:00Z',
  },
];

let usersDb: UserRecord[] = [...SEED_USERS];

export function resetMockDb(): void {
  usersDb = [...SEED_USERS];
}

async function applyMockMiddleware(): Promise<Response | null> {
  if (mockConfig.latencyMs > 0) {
    await delay(mockConfig.latencyMs);
  }
  if (mockConfig.failureMode === 'offline') {
    return HttpResponse.error();
  }
  if (mockConfig.failureMode === '500') {
    return HttpResponse.json(
      { code: 'INTERNAL_ERROR', message: 'Simulated upstream server failure.' },
      { status: 500, headers: { 'x-request-id': 'req_mock_500' } },
    );
  }
  if (mockConfig.failureMode === '429') {
    return HttpResponse.json(
      { code: 'RATE_LIMITED', message: 'Rate limit exceeded. Try again shortly.' },
      { status: 429, headers: { 'Retry-After': '15' } },
    );
  }
  if (mockConfig.failNext401) {
    mockConfig.failNext401 = false;
    return HttpResponse.json(
      { code: 'TOKEN_EXPIRED', message: 'Access token expired.' },
      { status: 401 },
    );
  }
  return null;
}

export const handlers = [
  http.post('*/api/auth/login', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json({
      accessToken: 'mem_token_initial',
      expiresInSeconds: 900,
      user: {
        id: 'usr_chen',
        name: 'Dr. Sarah Chen',
        email: 'sarah.chen@regionalhealth.org',
        title: 'COO · Regional Health Board',
        role: 'owner',
      },
    });
  }),

  http.post('*/api/auth/refresh', async () => {
    if (mockConfig.latencyMs > 0) await delay(mockConfig.latencyMs);
    return HttpResponse.json({
      accessToken: `mem_token_refreshed_${Date.now()}`,
      expiresInSeconds: 900,
    });
  }),

  http.post('*/api/auth/logout', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('*/api/users', async ({ request }) => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;

    const url = new URL(request.url);
    const page = Math.max(1, Number.parseInt(url.searchParams.get('page') ?? '1', 10));
    const pageSize = Math.max(1, Number.parseInt(url.searchParams.get('pageSize') ?? '10', 10));
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const role = url.searchParams.get('role') ?? '';
    const status = url.searchParams.get('status') ?? '';
    const sortBy = url.searchParams.get('sortBy') ?? 'createdAt';
    const sortDir = url.searchParams.get('sortDir') === 'asc' ? 1 : -1;

    let filtered = usersDb.filter((u) => {
      if (role && u.role !== role) return false;
      if (status && u.status !== status) return false;
      if (search) {
        const hay = `${u.name} ${u.email} ${u.department}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    filtered = [...filtered].sort((a, b) => {
      const readSortValue = (record: UserRecord): string => {
        switch (sortBy) {
          case 'name':
            return record.name;
          case 'email':
            return record.email;
          case 'role':
            return record.role;
          case 'status':
            return record.status;
          case 'department':
            return record.department;
          case 'lastActiveAt':
            return record.lastActiveAt;
          default:
            return record.createdAt;
        }
      };
      return readSortValue(a).localeCompare(readSortValue(b)) * sortDir;
    });

    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    return HttpResponse.json({
      items,
      total: filtered.length,
      page,
      pageSize,
    });
  }),

  http.get('*/api/users/:id', async ({ params }) => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    const found = usersDb.find((u) => u.id === params.id);
    if (!found) {
      return HttpResponse.json(
        { code: 'USER_NOT_FOUND', message: 'User not found.' },
        { status: 404 },
      );
    }
    return HttpResponse.json(found);
  }),

  http.post('*/api/users', async ({ request }) => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    const body = (await request.json()) as {
      name: string;
      email: string;
      role: UserRecord['role'];
      department?: string;
    };
    const now = new Date().toISOString();
    const created: UserRecord = {
      id: `usr_${Date.now()}`,
      name: body.name,
      email: body.email,
      role: body.role,
      status: 'invited',
      department: body.department ?? 'Engineering',
      lastActiveAt: now,
      createdAt: now,
    };
    usersDb = [created, ...usersDb];
    return HttpResponse.json(created, { status: 201 });
  }),

  http.patch('*/api/users/:id', async ({ params, request }) => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    const body = (await request.json()) as Partial<UserRecord>;
    const existing = usersDb.find((u) => u.id === params.id);
    if (!existing) {
      return HttpResponse.json(
        { code: 'USER_NOT_FOUND', message: 'User not found.' },
        { status: 404 },
      );
    }
    const updated: UserRecord = { ...existing, ...body };
    usersDb = usersDb.map((u) => (u.id === params.id ? updated : u));
    return HttpResponse.json(updated);
  }),

  http.delete('*/api/users/:id', async ({ params }) => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    usersDb = usersDb.filter((u) => u.id !== params.id);
    return new HttpResponse(null, { status: 204 });
  }),

  // Capacity Compass Board Analytics Endpoints
  http.get('*/api/compass/numbers', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(numbersData);
  }),

  http.get('*/api/compass/shock-recovery', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(shockRecoveryGbrData);
  }),

  http.get('*/api/compass/country-icu', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(countryComparisonIcuData);
  }),

  http.get('*/api/compass/uk-vs-eu-elective', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(ukVsEuElectiveData);
  }),

  http.get('*/api/compass/nordics-recovery', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(nordicsRecoveryData);
  }),

  http.get('*/api/compass/respiratory-illness', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(respiratoryIllnessData);
  }),

  http.get('*/api/compass/workforce-scatter', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(workforceScatterData);
  }),

  http.get('*/api/compass/burnout-trend', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(burnoutTrendData);
  }),

  http.get('*/api/waste-risk', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(wasteRiskIndexData);
  }),

  http.get('*/api/compass/spending-uk-vs-eu', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(spendingUkVsEuData);
  }),

  http.get('*/api/compass/cancer-trends', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(cancerTrendsData);
  }),

  http.get('*/api/compass/elective-top-movers', async () => {
    const blocked = await applyMockMiddleware();
    if (blocked) return blocked;
    return HttpResponse.json(electiveTopMoversData);
  }),
];
