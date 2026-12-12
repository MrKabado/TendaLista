<template>
  <q-page class="q-pa-md q-pa-lg-xl">
    <div class="catalog-header q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold">{{ storeName }}</div>
        <div class="page-description">Browse products and current prices</div>
      </div>
    </div>

    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-md-7">
        <q-input v-model="search" outlined dense clearable placeholder="Search products">
          <template #prepend><q-icon name="search" /></template>
        </q-input>
      </div>
      <div class="col-12 col-md-5">
        <q-select
          v-model="categoryId"
          outlined
          dense
          emit-value
          map-options
          :options="categoryOptions"
          label="All categories"
        />
      </div>
    </div>

    <div v-if="loading" class="row justify-center q-py-xl">
      <q-spinner-dots size="48px" color="primary" />
    </div>
    <q-banner v-else-if="error" class="bg-negative text-white q-mb-md">{{ error }}</q-banner>
    <q-card
      v-else-if="filteredProducts.length === 0"
      flat
      bordered
      class="empty-state text-center q-pa-xl"
    >
      <q-icon name="inventory_2" size="56px" color="grey-5" />
      <div class="text-h6 q-mt-sm">No products found</div>
      <div class="text-caption text-grey-7">Try another search or category.</div>
    </q-card>
    <template v-else>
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
          <q-item v-for="product in filteredProducts" :key="product.id" class="catalog-mobile-item">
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
    </template>
    <div v-if="pagination.totalPages > 1" class="row justify-center q-mt-md">
      <q-pagination
        v-model="pagination.page"
        :max="pagination.totalPages"
        :max-pages="5"
        direction-links
        boundary-links
        @update:model-value="loadCatalog"
      />
    </div>
    <div
      v-if="!loading && !error && pagination.total > 0"
      class="text-caption text-grey-7 q-mt-sm text-center"
    >
      {{ pagination.total }} products
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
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
const pagination = ref({ page: 1, limit: 20, total: 0, totalPages: 1 });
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
