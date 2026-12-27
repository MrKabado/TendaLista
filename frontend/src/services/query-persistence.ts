import {
  persistQueryClient,
  persistQueryClientSave,
  type PersistedClient,
  type PersistedQueryClientSaveOptions,
} from '@tanstack/query-persist-client-core';
import { del, get, set } from 'idb-keyval';
import { queryCacheMaxAge, queryClient } from '@/services/query-client';

const cacheKey = 'tendalista-query-cache';
const cacheBuster = 'tendalista-cache-v1';

const persister = {
  persistClient: (client: PersistedClient) => set(cacheKey, client),
  restoreClient: () => get<PersistedClient | undefined>(cacheKey),
  removeClient: () => del(cacheKey),
};

const dehydrateOptions = {
  shouldDehydrateQuery: (query) =>
    query.state.data !== undefined &&
    !query.queryKey.some(
      (part) => typeof part === 'string' && part.toLowerCase().includes('auth'),
    ) &&
    !(query.queryKey[0] === 'products' && query.queryKey[1] === 'version'),
} satisfies NonNullable<PersistedQueryClientSaveOptions['dehydrateOptions']>;

type PersistableQueryClient = Parameters<typeof persistQueryClient>[0]['queryClient'];

export async function restoreAndSubscribeToQueryCache() {
  const [, restored] = persistQueryClient({
    queryClient: queryClient as PersistableQueryClient,
    maxAge: queryCacheMaxAge,
    buster: cacheBuster,
    persister,
    dehydrateOptions,
  });
  await restored;
}

export async function persistQueryCache() {
  await persistQueryClientSave({
    queryClient: queryClient as Parameters<typeof persistQueryClientSave>[0]['queryClient'],
    buster: cacheBuster,
    persister,
    dehydrateOptions,
  });
}
