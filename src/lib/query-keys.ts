export interface UsersListParams {
  page?: number | undefined;
  pageSize?: number | undefined;
  search?: string | undefined;
  role?: string | undefined;
  status?: string | undefined;
  sortBy?: string | undefined;
  sortDir?: 'asc' | 'desc' | undefined;
}

export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    me: () => [...queryKeys.auth.all, 'me'] as const,
    sessions: () => [...queryKeys.auth.all, 'sessions'] as const,
  },
  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (params: UsersListParams) => [...queryKeys.users.lists(), params] as const,
    infinite: (params: Omit<UsersListParams, 'page'>) =>
      [...queryKeys.users.all, 'infinite', params] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.users.details(), id] as const,
  },
  audit: {
    all: ['audit'] as const,
    list: (params: Record<string, unknown>) => [...queryKeys.audit.all, 'list', params] as const,
  },
  files: {
    all: ['files'] as const,
    list: (folderId?: string) => [...queryKeys.files.all, 'list', folderId ?? 'root'] as const,
  },
} as const;
