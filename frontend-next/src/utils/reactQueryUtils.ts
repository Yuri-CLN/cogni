import type {
  QueryFunctionContext,
  UseInfiniteQueryOptions,
  UseInfiniteQueryResult,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';

export function useApiQuery<TData = unknown, TError = unknown>(
  key: string | unknown[],
  fetcher: () => Promise<TData>,
  options?: Omit<UseQueryOptions<TData, TError>, 'queryKey' | 'queryFn'>,
): UseQueryResult<TData, TError> {
  return useQuery<TData, TError>({
    queryKey: Array.isArray(key) ? key : [key],
    queryFn: fetcher,
    ...options,
  });
}

export function useApiMutation<
  TData = unknown,
  TError = unknown,
  TVariables = void,
  TContext = unknown,
>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: Omit<UseMutationOptions<TData, TError, TVariables, TContext>, 'mutationFn'>,
): UseMutationResult<TData, TError, TVariables, TContext> {
  return useMutation<TData, TError, TVariables, TContext>({
    mutationFn,
    ...options,
  });
}

export function useApiInfiniteQuery<TData = unknown, TError = unknown, TPageParam = number>(
  options: Omit<
    UseInfiniteQueryOptions<TData, TError, TData, unknown[], TPageParam>,
    'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam'
  > & {
    queryKey: string | unknown[];
    queryFn: (context: QueryFunctionContext<unknown[], TPageParam>) => Promise<TData>;
    initialPageParam: TPageParam;
    getNextPageParam: (lastPage: TData, allPages: TData[]) => TPageParam | undefined;
  },
): UseInfiniteQueryResult<TData, TError> {
  const { queryKey, queryFn, initialPageParam, getNextPageParam, ...rest } = options;
  return useInfiniteQuery<TData, TError, TData, unknown[], TPageParam>({
    queryKey: Array.isArray(queryKey) ? queryKey : [queryKey],
    queryFn,
    initialPageParam,
    getNextPageParam,
    ...rest,
  });
}
