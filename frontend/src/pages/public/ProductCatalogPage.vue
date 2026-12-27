<template>
  <q-page class="catalog-page catalog-page--contained">
    <div class="catalog-header q-mb-md">
      <div>
        <div class="catalog-kicker">Store catalog</div>
        <h1 class="catalog-title">{{ storeName }}</h1>
        <p class="catalog-description">Browse products and current prices</p>
      </div>
    </div>

    <div class="catalog-filters">
      <q-input
        v-model="search"
        class="catalog-filter"
        outlined
        dense
        clearable
        placeholder="Search products"
        aria-label="Search products"
      >
        <template #prepend><q-icon name="search" /></template>
      </q-input>
      <q-select
        v-model="categoryId"
        class="catalog-filter"
        outlined
        dense
        emit-value
        map-options
        :options="categoryOptions"
        label="All categories"
      />
    </div>

    <section class="catalog-results" aria-label="Product list">
      <div
        v-if="productQueryIsPending"
        class="catalog-result-state column items-center justify-center q-gutter-sm"
      >
        <q-spinner-dots size="40px" color="primary" />
        <span class="text-body2 text-grey-8">Loading products...</span>
      </div>
      <q-banner v-else-if="productQueryIsError && !catalogSnapshot" class="bg-negative text-white">
        {{ productError }}
        <template #action>
          <q-btn flat color="white" label="Retry" @click="refetchProducts()" />
        </template>
      </q-banner>
      <q-card
        v-else-if="catalogProducts.length === 0"
        flat
        bordered
        class="empty-state catalog-empty-state text-center"
      >
        <q-icon name="inventory_2" size="48px" color="grey-7" />
        <div class="text-h6 q-mt-sm">No products found</div>
        <div class="text-body2 text-grey-8">Try another search or category.</div>
      </q-card>
      <template v-else>
        <q-banner v-if="productQueryIsError" class="bg-warning text-dark q-mb-sm" dense>
          Could not update products. Showing the saved list.
        </q-banner>
        <div class="catalog-list-container">
          <q-card flat bordered class="catalog-table gt-xs">
            <q-table
              :rows="catalogProducts"
              :columns="columns"
              row-key="id"
              flat
              hide-bottom
              :pagination="{ rowsPerPage: 0 }"
            >
              <template #body-cell-name="props">
                <q-td :props="props" class="catalog-name-cell">
                  <span class="catalog-product-name">{{ props.row.name }}</span>
                </q-td>
              </template>
              <template #body-cell-category="props">
                <q-td :props="props">{{ props.row.category.name }}</q-td>
              </template>
              <template #body-cell-price="props">
                <q-td :props="props" class="text-right">
                  <span class="catalog-price">₱{{ props.row.currentPrice }}</span>
                </q-td>
              </template>
              <template #body-cell-availability="props">
                <q-td :props="props" class="text-center">
                  <AvailabilityBadge :available="props.row.isAvailable" />
                </q-td>
              </template>
            </q-table>
          </q-card>
          <q-card flat bordered class="catalog-mobile-list lt-sm">
            <q-list separator>
              <q-item
                v-for="product in catalogProducts"
                :key="product.id"
                class="catalog-mobile-item"
              >
                <q-item-section>
                  <q-item-label class="catalog-product-name">{{ product.name }}</q-item-label>
                  <q-item-label caption>{{ product.category.name }}</q-item-label>
                  <div class="row items-center justify-between q-mt-sm">
                    <span class="catalog-price">₱{{ product.currentPrice }}</span>
                    <AvailabilityBadge :available="product.isAvailable" />
                  </div>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card>
        </div>
        <div class="catalog-list-footer">
          <span class="catalog-list-range">{{ productRangeLabel }}</span>
          <q-pagination
            v-if="totalPages > 1"
            v-model="pagination.page"
            :max="totalPages"
            :max-pages="5"
            direction-links
            boundary-links
          />
        </div>
      </template>
    </section>

    <section v-if="!isNativeApp" id="download-app" class="app-download-section">
      <q-card flat bordered class="app-download-card">
        <div class="app-download-card__intro">
          <div class="app-download-card__icon">
            <q-icon name="phone_android" size="26px" />
          </div>
          <div>
            <div class="app-download-card__eyebrow">ANDROID APP · TEST BUILD</div>
            <h2 class="app-download-card__title">TendaLista on your phone</h2>
            <p class="app-download-card__description">
              Keep the store catalog close and check prices wherever you are.
            </p>
          </div>
        </div>
        <a class="app-download-button" :href="androidAppUrl" download="TendaLista.apk">
          <q-icon name="download" size="18px" />
          Download Android app
        </a>
        <div class="app-download-card__note">
          Android APK · Testing version · Allow installs from your browser when prompted
        </div>
      </q-card>
    </section>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { Platform } from 'quasar';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import AvailabilityBadge from '@/components/common/AvailabilityBadge.vue';
import { catalogService } from '@/services/catalog.service';
import type { Product, ProductListVersion } from '@/types/models';
import { settingsService } from '@/services/settings.service';
import { queryKeys } from '@/services/query-keys';
import {
  initializeCachedProductVersion,
  recordInitialProductVersion,
  registerProductRefreshHandler,
} from '@/services/product-updates.service';

const search = ref('');
const categoryId = ref('all');
const debouncedSearch = ref('');
const queryClient = useQueryClient();
const pagination = reactive({ page: 1, limit: 10 });
const isNativeApp = Platform.is.capacitor;
const categoriesQuery = useQuery({
  queryKey: queryKeys.categories(),
  queryFn: () => catalogService.listCategories(),
  staleTime: 30 * 60 * 1000,
});
const settingsQuery = useQuery({
  queryKey: queryKeys.storeSettings,
  queryFn: () => settingsService.get(),
  staleTime: 30 * 60 * 1000,
});
const categories = computed(() => categoriesQuery.data.value ?? []);
const storeName = computed(() => settingsQuery.data.value?.storeName ?? 'TendaLista Store');
const androidAppUrl = import.meta.env.DEV
  ? 'https://tenda-lista.vercel.app/downloads/tendalista.apk'
  : '/downloads/tendalista.apk';
const catalogParams = computed(() => ({
  search: debouncedSearch.value,
  ...(categoryId.value !== 'all' ? { categoryId: categoryId.value } : {}),
  page: pagination.page,
  limit: pagination.limit,
}));
const {
  data: productQueryData,
  error: productQueryError,
  isError: productQueryIsError,
  isPending: productQueryIsPending,
  refetch: refetchProducts,
} = useQuery({
  queryKey: computed(() => queryKeys.catalogProducts(catalogParams.value)),
  queryFn: ({ queryKey }) => fetchCatalogSnapshot(queryKey[2]),
  staleTime: 5 * 60 * 1000,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
});
const catalogSnapshot = computed(() => productQueryData.value);
const catalogProducts = computed<Product[]>(() => catalogSnapshot.value?.data ?? []);
const totalPages = computed(() => catalogSnapshot.value?.pagination.totalPages ?? 1);
const productError = computed(() =>
  getErrorMessage(productQueryError.value, 'Unable to load products.'),
);
const productRangeLabel = computed(() => {
  const { page, limit, total } = catalogSnapshot.value?.pagination ?? {
    page: pagination.page,
    limit: pagination.limit,
    total: 0,
    totalPages: 1,
  };
  if (!total) return 'No products';
  const firstProduct = (page - 1) * limit + 1;
  const lastProduct = Math.min(page * limit, total);
  return `Showing ${firstProduct}–${lastProduct} of ${total} products`;
});
const columns = [
  { name: 'name', label: 'Product', field: 'name', align: 'left' as const },
  {
    name: 'category',
    label: 'Category',
    field: (product: Product) => product.category.name,
    align: 'left' as const,
  },
  { name: 'price', label: 'Price', field: 'currentPrice', align: 'right' as const },
  { name: 'availability', label: 'Availability', field: 'isAvailable', align: 'center' as const },
];

const categoryOptions = computed(() => [
  { label: 'All categories', value: 'all' },
  ...categories.value.map((category) => ({ label: category.name, value: category.id })),
]);

async function fetchCatalogSnapshot(params: typeof catalogParams.value) {
  await initializeCachedProductVersion();
  const snapshot = await catalogService.listProductsSnapshot(params);
  await recordInitialProductVersion(snapshot.productVersion.version);
  return snapshot;
}

async function refreshCurrentProductPage(): Promise<ProductListVersion> {
  const params = { ...catalogParams.value };
  await queryClient.invalidateQueries({
    queryKey: ['products', 'catalog'],
    refetchType: 'none',
  });
  const snapshot = await queryClient.fetchQuery({
    queryKey: queryKeys.catalogProducts(params),
    queryFn: () => fetchCatalogSnapshot(params),
    staleTime: 0,
  });
  await queryClient.invalidateQueries({ queryKey: ['categories', 'list'] });
  queryClient.removeQueries({
    queryKey: ['products', 'catalog'],
    type: 'inactive',
  });
  return snapshot.productVersion;
}

function getErrorMessage(requestError: unknown, fallback: string) {
  if (typeof requestError === 'object' && requestError !== null && 'response' in requestError) {
    const response = (requestError as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return requestError instanceof Error && requestError.message ? requestError.message : fallback;
}

let searchTimer: ReturnType<typeof setTimeout> | undefined;
watch(search, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    debouncedSearch.value = search.value;
    pagination.page = 1;
  }, 300);
});
watch(categoryId, () => {
  pagination.page = 1;
});

let unregisterRefreshHandler: (() => void) | undefined;
onMounted(() => {
  unregisterRefreshHandler = registerProductRefreshHandler(refreshCurrentProductPage);
});
onUnmounted(() => {
  clearTimeout(searchTimer);
  unregisterRefreshHandler?.();
});
</script>
