import { computed, reactive } from 'vue';
import { get, set } from 'idb-keyval';
import { toast } from 'vue-sonner';
import type { ProductListVersion } from '@/types/models';
import { queryClient } from '@/services/query-client';
import { persistQueryCache } from '@/services/query-persistence';
import type { CatalogProductSnapshot } from './catalog.service';

const cachedVersionKey = 'tendalista-product-list-version';

export const productUpdateState = reactive({
  serverVersion: null as ProductListVersion | null,
  cachedVersion: null as number | null,
  online: typeof navigator === 'undefined' ? true : navigator.onLine,
  refreshing: false,
});

export const hasPriceListUpdate = computed(
  () =>
    productUpdateState.serverVersion !== null &&
    productUpdateState.cachedVersion !== null &&
    productUpdateState.serverVersion.version > productUpdateState.cachedVersion,
);

let initialization: Promise<void> | null = null;
let refreshHandler: (() => Promise<ProductListVersion>) | null = null;

export function initializeCachedProductVersion() {
  if (!initialization) {
    initialization = (async () => {
      const savedVersion = await get<number | undefined>(cachedVersionKey);
      if (typeof savedVersion === 'number' && Number.isInteger(savedVersion)) {
        productUpdateState.cachedVersion = savedVersion;
        return;
      }

      const cachedProducts = queryClient.getQueriesData<CatalogProductSnapshot>({
        queryKey: ['products', 'catalog'],
      });
      if (cachedProducts.length) {
        const versions = cachedProducts.map(([, data]) => data?.productVersion?.version ?? 0);
        productUpdateState.cachedVersion = Math.min(...versions);
      }
    })();
  }
  return initialization;
}

export async function recordInitialProductVersion(version: number) {
  await initializeCachedProductVersion();
  if (productUpdateState.cachedVersion !== null) return;
  await set(cachedVersionKey, version);
  productUpdateState.cachedVersion = version;
}

export async function recordSynchronizedProductVersion(version: number) {
  await set(cachedVersionKey, version);
  productUpdateState.cachedVersion = version;
}

export function observeServerProductVersion(version: ProductListVersion) {
  productUpdateState.serverVersion = version;
}

export function updateOnlineStatus(online: boolean) {
  productUpdateState.online = online;
}

export function registerProductRefreshHandler(handler: () => Promise<ProductListVersion>) {
  refreshHandler = handler;
  return () => {
    if (refreshHandler === handler) refreshHandler = null;
  };
}

export async function refreshProductPrices() {
  if (productUpdateState.refreshing) return;
  if (!productUpdateState.online) {
    toast.error('Connect to the internet to refresh product prices.');
    return;
  }
  if (!refreshHandler) {
    toast.error('Product refresh is not ready yet. Please try again.');
    return;
  }

  productUpdateState.refreshing = true;
  try {
    const version = await refreshHandler();
    await persistQueryCache();
    await recordSynchronizedProductVersion(version.version);
    observeServerProductVersion(version);
    toast.success('Product prices refreshed');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to refresh product prices.';
    toast.error(message);
  } finally {
    productUpdateState.refreshing = false;
  }
}
