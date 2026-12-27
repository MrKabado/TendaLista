<template>
  <q-page class="q-pa-md q-pa-lg-lg">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold admin-page-title">Products</div>
        <div class="page-description">Manage store products and prices.</div>
      </div>
      <q-btn unelevated color="primary" icon="add" label="Add Product" @click="openForm()" />
    </div>
    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-md-6">
        <q-input v-model="search" outlined dense clearable placeholder="Search products">
          <template #prepend><q-icon name="search" /></template>
        </q-input>
      </div>
      <div class="col-6 col-md-3">
        <q-select
          v-model="categoryFilter"
          outlined
          dense
          clearable
          emit-value
          map-options
          :options="categoryOptions"
          label="Category"
        />
      </div>
      <div class="col-6 col-md-3">
        <q-select
          v-model="availabilityFilter"
          outlined
          dense
          emit-value
          map-options
          :options="availabilityOptions"
          label="Availability"
        />
      </div>
    </div>
    <div v-if="loading && !loaded" class="row justify-center q-pa-xl">
      <q-spinner-dots size="40px" color="primary" />
    </div>
    <q-banner v-else-if="error && !loaded" class="bg-negative text-white q-mb-md">{{
      error
    }}</q-banner>
    <q-card v-else flat bordered class="admin-list-card">
      <q-banner v-if="error" class="bg-negative text-white">{{ error }}</q-banner>
      <q-table
        class="admin-list-table admin-list-table--products"
        :rows="filteredProducts"
        :columns="columns"
        :visible-columns="visibleColumns"
        row-key="id"
        flat
        :loading="loading"
        :pagination="pagination"
        :rows-per-page-options="[10, 25, 50]"
        @request="onTableRequest"
      >
        <template #top-right>
          <q-toggle v-model="showDescriptions" dense label="Show descriptions" />
        </template>
        <template #body-cell-name="props">
          <q-td :props="props">
            <span class="admin-product-name">{{ props.row.name }}</span>
            <div class="admin-product-mobile-meta lt-md">
              <span>{{ props.row.category.name }}</span>
              <AvailabilityBadge class="lt-sm" :available="props.row.isAvailable" />
            </div>
          </q-td>
        </template>
        <template #body-cell-description="props">
          <q-td :props="props">
            <div class="admin-list-description">{{ props.row.description || '—' }}</div>
          </q-td>
        </template>
        <template #body-cell-category="props">
          <q-td :props="props">
            <div class="row items-center no-wrap q-gutter-sm">
              <img :src="stickerUrl(props.row.category.sticker)" class="table-sticker" alt="" />
              <span>{{ props.row.category.name }}</span>
            </div>
          </q-td>
        </template>
        <template #body-cell-updatedAt="props"
          ><q-td :props="props">{{ formatDate(props.row.updatedAt) }}</q-td></template
        >
        <template #body-cell-previousPrice="props"
          ><q-td :props="props">{{
            props.row.previousPrice ? `₱${props.row.previousPrice}` : '—'
          }}</q-td></template
        >
        <template #body-cell-currentPrice="props"
          ><q-td :props="props"
            ><strong>₱{{ props.row.currentPrice }}</strong></q-td
          ></template
        >
        <template #body-cell-isAvailable="props"
          ><q-td :props="props"><AvailabilityBadge :available="props.row.isAvailable" /></q-td
        ></template>
        <template #body-cell-actions="props">
          <q-td :props="props">
            <q-btn-dropdown
              flat
              dense
              round
              dropdown-icon="more_horiz"
              :loading="
                deleteProductId === props.row.id ||
                (submittingAvailability && availabilityProductId === props.row.id)
              "
              aria-label="Product actions"
            >
              <q-list dense style="min-width: 170px">
                <q-item clickable v-close-popup @click="openDetails(props.row)">
                  <q-item-section avatar><q-icon name="visibility" /></q-item-section>
                  <q-item-section>View</q-item-section>
                </q-item>
                <q-item clickable v-close-popup @click="openForm(props.row)">
                  <q-item-section avatar><q-icon name="edit" /></q-item-section>
                  <q-item-section>Edit</q-item-section>
                </q-item>
                <q-item clickable v-close-popup @click="openPrice(props.row)">
                  <q-item-section avatar><q-icon name="sell" /></q-item-section>
                  <q-item-section>Update price</q-item-section>
                </q-item>
                <q-item clickable v-close-popup @click="toggleAvailability(props.row)">
                  <q-item-section avatar
                    ><q-icon :name="props.row.isAvailable ? 'toggle_off' : 'toggle_on'"
                  /></q-item-section>
                  <q-item-section>{{
                    props.row.isAvailable ? 'Mark unavailable' : 'Mark available'
                  }}</q-item-section>
                </q-item>
                <q-separator />
                <q-item
                  clickable
                  v-close-popup
                  class="text-negative"
                  @click="confirmDelete(props.row)"
                >
                  <q-item-section avatar><q-icon name="delete" color="negative" /></q-item-section>
                  <q-item-section>Delete</q-item-section>
                </q-item>
              </q-list>
            </q-btn-dropdown>
          </q-td>
        </template>
        <template #no-data
          ><div class="full-width text-center q-pa-lg text-grey-7">
            No products match the filters.
          </div></template
        >
      </q-table>
    </q-card>

    <q-dialog v-model="formOpen">
      <q-card class="app-dialog" style="width: 480px">
        <q-card-section class="app-dialog__header row items-center no-wrap">
          <q-avatar color="grey-2" text-color="dark" icon="inventory_2" size="38px" />
          <div class="q-ml-md col">
            <div class="app-dialog__title">{{ editing ? 'Edit product' : 'Add a product' }}</div>
            <div class="app-dialog__subtitle">
              {{
                editing ? 'Update the product information.' : 'Add an item to your store catalog.'
              }}
            </div>
          </div>
          <q-btn
            flat
            round
            dense
            icon="close"
            aria-label="Close dialog"
            :disable="submittingSave"
            v-close-popup
          />
        </q-card-section>
        <q-form @submit="saveProduct">
          <q-card-section class="app-dialog__body q-gutter-md">
            <q-input
              v-model="form.name"
              outlined
              label="Product name"
              :rules="[(v) => !!v || 'Required']"
            />
            <q-select
              v-model="form.categoryId"
              outlined
              emit-value
              map-options
              :options="categoryOptions.slice(1)"
              label="Category"
              :rules="[(v) => !!v || 'Required']"
            />
            <q-toggle
              :model-value="showDescriptionInput"
              label="Add description"
              @update:model-value="setDescriptionInputEnabled"
            />
            <q-input
              v-if="showDescriptionInput"
              v-model="form.description"
              outlined
              type="textarea"
              label="Description (optional)"
            />
            <q-input
              v-if="!editing"
              v-model="form.currentPrice"
              outlined
              label="Current price"
              prefix="₱"
              :rules="[
                (value) =>
                  (value !== '' && value !== null && value !== undefined) || 'Enter a price',
                priceRule,
              ]"
            />
            <div class="availability-setting">
              <div>
                <div class="availability-setting__title">Availability</div>
                <div class="availability-setting__description">
                  Let customers know this product is in stock.
                </div>
              </div>
              <q-toggle v-model="form.isAvailable" aria-label="Available" />
            </div>
          </q-card-section>
          <q-card-actions class="app-dialog__actions" align="right">
            <q-btn outline label="Cancel" v-close-popup :disable="submittingSave" />
            <q-btn
              unelevated
              color="primary"
              type="submit"
              label="Save product"
              :loading="submittingSave"
              :disable="submittingSave"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <q-dialog v-model="priceOpen">
      <q-card class="app-dialog" style="width: 420px">
        <q-card-section class="app-dialog__header row items-center no-wrap">
          <q-avatar color="grey-2" text-color="dark" icon="sell" size="38px" />
          <div class="q-ml-md col">
            <div class="app-dialog__title">Update price</div>
            <div class="app-dialog__subtitle">{{ priceProduct?.name }}</div>
          </div>
          <q-btn
            flat
            round
            dense
            icon="close"
            aria-label="Close dialog"
            :disable="submittingPrice"
            v-close-popup
          />
        </q-card-section>
        <q-form @submit.prevent="savePrice">
          <q-card-section class="app-dialog__body">
            <div class="price-summary q-mb-md">
              <span class="price-summary__label">Current price</span>
              <strong>₱{{ priceProduct?.currentPrice }}</strong>
            </div>
            <q-input
              v-model="newPrice"
              outlined
              type="number"
              min="0"
              step="0.01"
              inputmode="decimal"
              label="New price"
              prefix="₱"
              :rules="[
                (value) =>
                  (value !== '' && value !== null && value !== undefined) || 'Enter a price',
                priceRule,
              ]"
            />
          </q-card-section>
          <q-card-actions class="app-dialog__actions" align="right">
            <q-btn outline label="Cancel" v-close-popup :disable="submittingPrice" />
            <q-btn
              unelevated
              color="primary"
              type="submit"
              label="Save price"
              :loading="submittingPrice"
              :disable="submittingPrice"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <q-dialog v-model="detailsOpen">
      <q-card class="app-dialog" style="width: 480px">
        <q-card-section class="app-dialog__header row items-center no-wrap">
          <q-avatar color="grey-2" text-color="dark" icon="inventory_2" size="38px" />
          <div class="q-ml-md col">
            <div class="app-dialog__title">{{ detailsProduct?.name || 'Product details' }}</div>
            <div class="app-dialog__subtitle">Item #{{ detailsProduct?.itemNumber }}</div>
          </div>
          <q-btn flat round dense icon="close" aria-label="Close dialog" v-close-popup />
        </q-card-section>
        <q-card-section v-if="detailsProduct" class="app-dialog__body">
          <div class="product-details-grid">
            <div class="product-detail">
              <span class="product-detail__label">Category</span>
              <strong>{{ detailsProduct.category.name }}</strong>
            </div>
            <div class="product-detail">
              <span class="product-detail__label">Availability</span>
              <q-badge
                :color="detailsProduct.isAvailable ? 'positive' : 'grey-7'"
                :label="detailsProduct.isAvailable ? 'Available' : 'Unavailable'"
              />
            </div>
            <div class="product-detail product-detail--wide">
              <span class="product-detail__label">Description</span>
              <span>{{ detailsProduct.description || 'No description' }}</span>
            </div>
            <div class="product-detail">
              <span class="product-detail__label">Previous price</span>
              <span>{{
                detailsProduct.previousPrice ? `₱${detailsProduct.previousPrice}` : '—'
              }}</span>
            </div>
            <div class="product-detail">
              <span class="product-detail__label">Current price</span>
              <strong class="product-detail__price">₱{{ detailsProduct.currentPrice }}</strong>
            </div>
          </div>
        </q-card-section>
        <q-card-actions class="app-dialog__actions" align="right">
          <q-btn unelevated color="primary" label="Close" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useQuasar } from 'quasar';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { toast } from 'vue-sonner';
import AvailabilityBadge from '@/components/common/AvailabilityBadge.vue';
import { productService, type ProductListParams } from '@/services/product.service';
import { categoryService } from '@/services/category.service';
import { queryKeys } from '@/services/query-keys';
import type { Product } from '@/types/models';

const $q = useQuasar();
const queryClient = useQueryClient();
const submittingAvailability = ref(false);
const availabilityProductId = ref('');
const deleteProductId = ref('');
const submittingSave = ref(false);
const submittingPrice = ref(false);
const search = ref('');
const debouncedSearch = ref('');
const categoryFilter = ref<string | null>(null);
const availabilityFilter = ref<string>('all');
const showDescriptions = ref(false);
const formOpen = ref(false);
const showDescriptionInput = ref(false);
const editing = ref<Product | null>(null);
const priceOpen = ref(false);
const priceProduct = ref<Product | null>(null);
const detailsOpen = ref(false);
const detailsProduct = ref<Product | null>(null);
const newPrice = ref('');
const form = reactive({
  name: '',
  categoryId: '',
  description: '',
  currentPrice: '',
  isAvailable: true,
});
const pagination = ref({
  sortBy: 'createdAt',
  descending: true,
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0,
});
const queryParams = computed<ProductListParams>(() => ({
  page: pagination.value.page,
  limit: pagination.value.rowsPerPage,
  sort: 'createdAt',
  order: 'desc',
  ...(debouncedSearch.value ? { search: debouncedSearch.value } : {}),
  ...(categoryFilter.value ? { categoryId: categoryFilter.value } : {}),
  ...(availabilityFilter.value !== 'all'
    ? { isAvailable: availabilityFilter.value === 'available' }
    : {}),
}));
const productQuery = useQuery({
  queryKey: computed(() => queryKeys.adminProducts(queryParams.value)),
  queryFn: ({ queryKey }) => productService.list(queryKey[2]),
  staleTime: 5 * 60 * 1000,
});
const categoriesQuery = useQuery({
  queryKey: queryKeys.categories(),
  queryFn: () => categoryService.list(),
  staleTime: 30 * 60 * 1000,
});
const products = computed(() => productQuery.data.value?.data ?? []);
const categories = computed(() => categoriesQuery.data.value ?? []);
const loading = computed(() => productQuery.isFetching.value);
const loaded = computed(() => productQuery.data.value !== undefined);
const error = computed(() =>
  productQuery.isError.value && !productQuery.data.value
    ? getErrorMessage(productQuery.error.value, 'Unable to load products')
    : '',
);
watch(productQuery.data, (result) => {
  if (!result) return;
  pagination.value = {
    ...pagination.value,
    page: result.pagination.page,
    rowsPerPage: result.pagination.limit,
    rowsNumber: result.pagination.total,
  };
});

const categoryOptions = computed(() => [
  { label: 'All categories', value: null },
  ...categories.value.map((category) => ({ label: category.name, value: category.id })),
]);
const availabilityOptions = [
  { label: 'All availability', value: 'all' },
  { label: 'Available', value: 'available' },
  { label: 'Unavailable', value: 'unavailable' },
];
const filteredProducts = computed(() => products.value);
const columns = [
  { name: 'itemNumber', label: 'Item Number', field: 'itemNumber', align: 'left' as const },
  { name: 'name', label: 'Product', field: 'name', align: 'left' as const },
  { name: 'description', label: 'Description', field: 'description', align: 'left' as const },
  { name: 'category', label: 'Category', field: 'category', align: 'left' as const },
  {
    name: 'previousPrice',
    label: 'Previous Price',
    field: 'previousPrice',
    align: 'right' as const,
  },
  { name: 'currentPrice', label: 'Current Price', field: 'currentPrice', align: 'right' as const },
  { name: 'isAvailable', label: 'Availability', field: 'isAvailable', align: 'center' as const },
  { name: 'updatedAt', label: 'Last Updated', field: 'updatedAt', align: 'left' as const },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'right' as const },
];
const visibleColumns = computed(() => {
  let visible: string[];
  if ($q.screen.lt.sm) visible = ['name', 'description', 'currentPrice', 'actions'];
  else if ($q.screen.lt.md) {
    visible = ['name', 'description', 'currentPrice', 'isAvailable', 'actions'];
  } else if ($q.screen.lt.lg) {
    visible = ['itemNumber', 'name', 'category', 'currentPrice', 'isAvailable', 'actions'];
  } else {
    visible = columns.map((column) => column.name);
  }
  return showDescriptions.value ? visible : visible.filter((column) => column !== 'description');
});

function stickerUrl(sticker: string) {
  const supported = [
    'beverages',
    'snacks',
    'canned-goods',
    'instant-noodles',
    'personal-care',
    'household',
    'condiments',
    'rice-and-grains',
    'others',
  ];
  return `/stickers/${supported.includes(sticker) ? sticker : 'others'}.svg`;
}
function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

function priceRule(value: string) {
  return (
    !value ||
    (!Number.isNaN(Number(value)) && Number(value) >= 0) ||
    'Enter a valid non-negative price'
  );
}
function openForm(product?: Product) {
  editing.value = product || null;
  showDescriptionInput.value = Boolean(product?.description?.trim());
  Object.assign(
    form,
    product
      ? {
          name: product.name,
          categoryId: product.categoryId,
          description: product.description || '',
          currentPrice: product.currentPrice,
          isAvailable: product.isAvailable,
        }
      : { name: '', categoryId: '', description: '', currentPrice: '', isAvailable: true },
  );
  formOpen.value = true;
}
function setDescriptionInputEnabled(enabled: boolean) {
  showDescriptionInput.value = enabled;
  if (!enabled) form.description = '';
}
async function saveProduct() {
  if (submittingSave.value) return;
  submittingSave.value = true;
  try {
    if (editing.value) {
      await productService.update(editing.value.id, {
        name: form.name,
        categoryId: form.categoryId,
        description: form.description,
      });
    } else {
      await productService.create({
        name: form.name,
        categoryId: form.categoryId,
        description: form.description,
        currentPrice: Number(form.currentPrice).toFixed(2),
        isAvailable: form.isAvailable,
      });
    }
    await invalidateProductData();
    formOpen.value = false;
    toast.success('Product saved');
  } catch (requestError) {
    toast.error(getErrorMessage(requestError, 'Unable to save product'));
  } finally {
    submittingSave.value = false;
  }
}
function openPrice(product: Product) {
  priceProduct.value = product;
  newPrice.value = product.currentPrice;
  priceOpen.value = true;
}
function openDetails(product: Product) {
  detailsProduct.value = product;
  detailsOpen.value = true;
}
async function savePrice() {
  if (!priceProduct.value || Number(newPrice.value) < 0) return;
  if (newPrice.value === priceProduct.value.currentPrice) {
    priceOpen.value = false;
    return;
  }
  if (submittingPrice.value) return;
  submittingPrice.value = true;
  try {
    const updated = await productService.updatePrice(
      priceProduct.value.id,
      Number(newPrice.value).toFixed(2),
    );
    await invalidateProductData();
    priceOpen.value = false;
    toast.success(`Price updated to ₱${updated.currentPrice}`);
  } catch (requestError) {
    toast.error(getErrorMessage(requestError, 'Unable to update price'));
  } finally {
    submittingPrice.value = false;
  }
}
function toggleAvailability(product: Product) {
  $q.dialog({
    title: `${product.isAvailable ? 'Mark unavailable' : 'Mark available'}?`,
    message: `This changes whether customers can see "${product.name}" as available in the catalog.`,
    cancel: { label: 'Cancel' },
    ok: {
      label: product.isAvailable ? 'Mark unavailable' : 'Mark available',
      unelevated: true,
    },
    persistent: true,
  }).onOk(() => {
    void (async () => {
      if (submittingAvailability.value) return;
      submittingAvailability.value = true;
      availabilityProductId.value = product.id;
      try {
        await productService.updateAvailability(product.id, !product.isAvailable);
        await invalidateProductData();
      } catch (requestError) {
        toast.error(getErrorMessage(requestError, 'Unable to update availability'));
      } finally {
        submittingAvailability.value = false;
        availabilityProductId.value = '';
      }
    })();
  });
}
function confirmDelete(product: Product) {
  $q.dialog({
    title: 'Delete product?',
    message: `"${product.name}" will be permanently removed. This action cannot be undone.`,
    cancel: { label: 'Cancel' },
    ok: { label: 'Delete product', color: 'negative', unelevated: true },
    persistent: true,
  }).onOk(() => {
    void (async () => {
      if (deleteProductId.value) return;
      deleteProductId.value = product.id;
      try {
        await productService.delete(product.id);
        await invalidateProductData();
        toast.success('Product deleted');
      } catch (requestError) {
        toast.error(getErrorMessage(requestError, 'Unable to delete product'));
      } finally {
        deleteProductId.value = '';
      }
    })();
  });
}
function onTableRequest(request: {
  pagination: {
    sortBy: string;
    descending: boolean;
    page: number;
    rowsPerPage: number;
    rowsNumber?: number;
  };
}) {
  if (!loaded.value) return;
  pagination.value = {
    ...request.pagination,
    rowsNumber: request.pagination.rowsNumber ?? pagination.value.rowsNumber,
  };
}
function getErrorMessage(requestError: unknown, fallback: string) {
  if (typeof requestError === 'object' && requestError !== null && 'response' in requestError) {
    const response = (requestError as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || fallback;
  }
  return fallback;
}
let searchTimer: ReturnType<typeof setTimeout> | undefined;
watch(search, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    debouncedSearch.value = search.value;
    pagination.value.page = 1;
  }, 300);
});
watch(categoryFilter, () => {
  pagination.value.page = 1;
});
watch(availabilityFilter, () => {
  pagination.value.page = 1;
});

async function invalidateProductData() {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ['products', 'admin'] }),
    queryClient.invalidateQueries({ queryKey: ['categories', 'list'] }),
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboardSummary }),
  ]);
}
</script>
