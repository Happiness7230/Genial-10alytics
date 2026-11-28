import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useCallback, useRef } from 'react';
import { queryKeys, type UsersListParams } from '@/lib/query-keys';
import { notify } from '@/lib/toast';
import { usersApi } from '../api/usersApi';
import type {
  CreateUserInput,
  PaginatedUsers,
  UpdateUserInput,
  UserRecord,
} from '../schemas/user.schema';

export function useUsersList(params: UsersListParams) {
  return useQuery({
    queryKey: queryKeys.users.list(params),
    queryFn: ({ signal }) => usersApi.list(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useInfiniteUsers(params: Omit<UsersListParams, 'page'>) {
  return useInfiniteQuery({
    queryKey: queryKeys.users.infinite(params),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => usersApi.list({ ...params, page: pageParam }, signal),
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.pageSize;
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    },
  });
}

export function useUserDetail(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.users.detail(id ?? ''),
    queryFn: ({ signal }) => usersApi.detail(id ?? '', signal),
    enabled: Boolean(id),
  });
}

export function usePrefetchUser() {
  const queryClient = useQueryClient();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  return useCallback(
    (id: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        void queryClient
          .query({
            queryKey: queryKeys.users.detail(id),
            queryFn: ({ signal }) => usersApi.detail(id, signal),
            staleTime: 60_000,
          })
          .catch(() => undefined);
      }, 150);
    },
    [queryClient],
  );
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => usersApi.create(input),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
      notify.success(`Invited ${created.name}`);
    },
  });
}

function mergeUserPatch(user: UserRecord, patch: UpdateUserInput): UserRecord {
  return {
    ...user,
    ...(patch.name !== undefined ? { name: patch.name } : {}),
    ...(patch.email !== undefined ? { email: patch.email } : {}),
    ...(patch.role !== undefined ? { role: patch.role } : {}),
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    ...(patch.department !== undefined ? { department: patch.department } : {}),
  };
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateUserInput }) =>
      usersApi.update(id, input),
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.users.lists() });
      const previousLists = queryClient.getQueriesData<PaginatedUsers>({
        queryKey: queryKeys.users.lists(),
      });
      const previousDetail = queryClient.getQueryData<UserRecord>(queryKeys.users.detail(id));

      queryClient.setQueriesData<PaginatedUsers>(
        { queryKey: queryKeys.users.lists() },
        (old) =>
          old
            ? {
                ...old,
                items: old.items.map((u) => (u.id === id ? mergeUserPatch(u, input) : u)),
              }
            : old,
      );

      if (previousDetail) {
        queryClient.setQueryData<UserRecord>(
          queryKeys.users.detail(id),
          mergeUserPatch(previousDetail, input),
        );
      }

      return { previousLists, previousDetail };
    },
    onError: (_error, { id }, context) => {
      if (context?.previousLists) {
        for (const [key, snapshot] of context.previousLists) {
          queryClient.setQueryData(key, snapshot);
        }
      }
      if (context?.previousDetail) {
        queryClient.setQueryData(queryKeys.users.detail(id), context.previousDetail);
      }
    },
    onSettled: (_data, _err, { id }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.remove(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.users.lists() });
      const previousLists = queryClient.getQueriesData<PaginatedUsers>({
        queryKey: queryKeys.users.lists(),
      });

      queryClient.setQueriesData<PaginatedUsers>(
        { queryKey: queryKeys.users.lists() },
        (old) =>
          old
            ? {
                ...old,
                items: old.items.filter((u) => u.id !== id),
                total: Math.max(0, old.total - 1),
              }
            : old,
      );

      return { previousLists };
    },
    onError: (_err, _id, context) => {
      if (context?.previousLists) {
        for (const [key, snapshot] of context.previousLists) {
          queryClient.setQueryData(key, snapshot);
        }
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}
