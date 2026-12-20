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
        v-if="loading"
        class="catalog-result-state column items-center justify-center q-gutter-sm"
      >
        <q-spinner-dots size="40px" color="primary" />
        <span class="text-body2 text-grey-8">Loading products...</span>
      </div>
      <q-banner v-else-if="error" class="bg-negative text-white">
        {{ error }}
        <template #action>
          <q-btn flat color="white" label="Retry" @click="loadCatalog" />
        </template>
      </q-banner>
      <q-card
        v-else-if="filteredProducts.length === 0"
        flat
        bordered
        class="empty-state catalog-empty-state text-center"
      >
        <q-icon name="inventory_2" size="48px" color="grey-7" />
        <div class="text-h6 q-mt-sm">No products found</div>
        <div class="text-body2 text-grey-8">Try another search or category.</div>
      </q-card>
      <template v-else>
        <div class="catalog-list-container">
          <q-card flat bordered class="catalog-table gt-xs">
            <q-table
              :rows="filteredProducts"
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
                v-for="product in filteredProducts"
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
            v-if="pagination.totalPages > 1"
            v-model="pagination.page"
            :max="pagination.totalPages"
            :max-pages="5"
            direction-links
            boundary-links
            @update:model-value="loadCatalog"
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
import { computed, onMounted, ref, watch } from 'vue';
import { Platform } from 'quasar';
import AvailabilityBadge from '@/components/common/AvailabilityBadge.vue';
import { catalogService } from '@/services/catalog.service';
import type { Category, Product } from '@/types/models';
import { settingsService } from '@/services/settings.service';

const search = ref('');
const categoryId = ref('all');
const categories = ref<Category[]>([]);
const products = ref<Product[]>([]);
const loading = ref(true);
const error = ref('');
const storeName = ref('TendaLista Store');
const isNativeApp = Platform.is.capacitor;
const androidAppUrl = import.meta.env.DEV
  ? 'https://tenda-lista.vercel.app/downloads/tendalista.apk'
  : '/downloads/tendalista.apk';
const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 1 });
const productRangeLabel = computed(() => {
  const { page, limit, total } = pagination.value;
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

const filteredProducts = computed(() => products.value);

async function loadCatalog() {
  loading.value = true;
  error.value = '';
  try {
    const params: {
      search: string;
      categoryId?: string;
      page: number;
      limit: number;
    } = {
      search: search.value,
      page: pagination.value.page,
      limit: pagination.value.limit,
    };
    if (categoryId.value !== 'all') params.categoryId = categoryId.value;
    const result = await catalogService.listProducts(params);
    products.value = result.data;
    pagination.value = result.pagination;
  } catch (requestError) {
    error.value = getErrorMessage(requestError, 'Unable to load products.');
  } finally {
    loading.value = false;
  }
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
    pagination.value.page = 1;
    void loadCatalog();
  }, 300);
});
watch(categoryId, () => {
  pagination.value.page = 1;
  void loadCatalog();
});

onMounted(async () => {
  try {
    [categories.value] = await Promise.all([catalogService.listCategories()]);
    const settings = await settingsService.get();
    storeName.value = settings.storeName;
  } catch {
    // Catalog categories and settings remain usable with defaults.
  }
  await loadCatalog();
});
</script>
