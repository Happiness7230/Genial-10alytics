import { apiRequest } from '@/lib/http';
import type { UsersListParams } from '@/lib/query-keys';
import {
  paginatedUsersSchema,
  userSchema,
  type CreateUserInput,
  type PaginatedUsers,
  type UpdateUserInput,
  type UserRecord,
} from '../schemas/user.schema';

export const usersApi = {
  list(params: UsersListParams = {}, signal?: AbortSignal): Promise<PaginatedUsers> {
    const searchParams = new URLSearchParams();
    if (params.page) searchParams.set('page', String(params.page));
    if (params.pageSize) searchParams.set('pageSize', String(params.pageSize));
    if (params.search) searchParams.set('search', params.search);
    if (params.role) searchParams.set('role', params.role);
    if (params.status) searchParams.set('status', params.status);
    if (params.sortBy) searchParams.set('sortBy', params.sortBy);
    if (params.sortDir) searchParams.set('sortDir', params.sortDir);

    const qs = searchParams.toString();
    return apiRequest<PaginatedUsers>(`/users${qs ? `?${qs}` : ''}`, {
      schema: paginatedUsersSchema,
      ...(signal ? { signal } : {}),
    });
  },

  detail(id: string, signal?: AbortSignal): Promise<UserRecord> {
    return apiRequest<UserRecord>(`/users/${encodeURIComponent(id)}`, {
      schema: userSchema,
      ...(signal ? { signal } : {}),
    });
  },

  create(input: CreateUserInput): Promise<UserRecord> {
    return apiRequest<UserRecord>('/users', {
      method: 'POST',
      json: input,
      schema: userSchema,
    });
  },

  update(id: string, input: UpdateUserInput): Promise<UserRecord> {
    return apiRequest<UserRecord>(`/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      json: input,
      schema: userSchema,
    });
  },

  async remove(id: string): Promise<void> {
    await apiRequest<undefined>(`/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
