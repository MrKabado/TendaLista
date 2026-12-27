<template>
  <q-page class="q-pa-md q-pa-lg-lg">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold admin-page-title">Categories</div>
        <div class="page-description">Organize the products in your store.</div>
      </div>
      <q-btn unelevated color="primary" icon="add" label="Add Category" @click="openForm()" />
    </div>
    <div v-if="loading" class="row justify-center q-pa-xl">
      <q-spinner-dots size="48px" color="primary" />
    </div>
    <q-banner v-else-if="error" class="bg-negative text-white q-mb-md">{{ error }}</q-banner>
    <q-card v-else flat bordered class="admin-list-card">
      <q-table
        class="admin-list-table admin-list-table--categories"
        :rows="categories"
        :columns="columns"
        :visible-columns="visibleColumns"
        row-key="id"
        flat
        :pagination="pagination"
        :rows-per-page-options="[10, 25, 50]"
      >
        <template #top-right>
          <q-toggle v-model="showDescriptions" dense label="Show descriptions" />
        </template>
        <template #body-cell-sticker="props">
          <q-td :props="props">
            <img :src="stickerUrl(props.row.sticker)" class="category-preview" alt="" />
          </q-td>
        </template>
        <template #body-cell-productCount="props">
          <q-td :props="props">{{
            props.row.productCount ?? props.row._count?.products ?? 0
          }}</q-td>
        </template>
        <template #body-cell-actions="props">
          <q-td :props="props">
            <q-btn-dropdown
              flat
              dense
              round
              dropdown-icon="more_horiz"
              aria-label="Category actions"
              :loading="deleteCategoryId === props.row.id"
            >
              <q-list dense style="min-width: 140px">
                <q-item clickable v-close-popup @click="openForm(props.row)">
                  <q-item-section avatar><q-icon name="edit" /></q-item-section
                  ><q-item-section>Edit</q-item-section>
                </q-item>
                <q-item
                  clickable
                  v-close-popup
                  class="text-negative"
                  @click="confirmDelete(props.row)"
                >
                  <q-item-section avatar><q-icon name="delete" color="negative" /></q-item-section
                  ><q-item-section>Delete</q-item-section>
                </q-item>
              </q-list>
            </q-btn-dropdown>
          </q-td>
        </template>
      </q-table>
    </q-card>
    <q-dialog v-model="formOpen">
      <q-card class="app-dialog" style="width: 480px">
        <q-card-section class="app-dialog__header row items-center no-wrap">
          <q-avatar color="grey-2" text-color="dark" icon="category" size="38px" />
          <div class="q-ml-md col">
            <div class="app-dialog__title">{{ editing ? 'Edit category' : 'Add a category' }}</div>
            <div class="app-dialog__subtitle">
              {{
                editing
                  ? 'Update the details used to organize products.'
                  : 'Create a category for your products.'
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
        <q-form @submit="save">
          <q-card-section class="app-dialog__body q-gutter-md">
            <q-input
              v-model="form.name"
              outlined
              label="Category name"
              :rules="[(v) => !!v || 'Required']"
            />
            <q-input
              v-model="form.description"
              outlined
              type="textarea"
              label="Description (optional)"
            />
            <q-select
              v-model="form.sticker"
              outlined
              emit-value
              map-options
              :options="stickerOptions"
              label="Sticker"
            />
            <div v-if="form.sticker" class="sticker-preview-panel">
              <span class="sticker-preview-panel__label">Preview</span>
              <img
                :src="stickerUrl(form.sticker)"
                class="category-preview-large"
                alt="Selected category sticker"
              />
            </div>
          </q-card-section>
          <q-card-actions class="app-dialog__actions" align="right">
            <q-btn outline label="Cancel" v-close-popup :disable="submittingSave" />
            <q-btn
              unelevated
              color="primary"
              type="submit"
              label="Save category"
              :loading="submittingSave"
              :disable="submittingSave"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { toast } from 'vue-sonner';
import { categoryService } from '@/services/category.service';
import { queryKeys } from '@/services/query-keys';
import type { Category } from '@/types/models';

const $q = useQuasar();
const queryClient = useQueryClient();
const categoriesQuery = useQuery({
  queryKey: queryKeys.categories(),
  queryFn: () => categoryService.list(),
  staleTime: 30 * 60 * 1000,
});
const categories = computed(() => categoriesQuery.data.value ?? []);
const loading = computed(() => categoriesQuery.isPending.value && !categoriesQuery.data.value);
const error = computed(() =>
  categoriesQuery.isError.value && !categoriesQuery.data.value
    ? getErrorMessage(categoriesQuery.error.value, 'Unable to load categories.')
    : '',
);
const formOpen = ref(false);
const submittingSave = ref(false);
const deleteCategoryId = ref('');
const editing = ref<Category | null>(null);
const showDescriptions = ref(false);
const pagination = ref({ page: 1, rowsPerPage: 10 });
const form = reactive({ name: '', description: '', sticker: 'others' });
const stickerOptions = [
  'beverages',
  'snacks',
  'canned-goods',
  'instant-noodles',
  'personal-care',
  'household',
  'condiments',
  'rice-and-grains',
  'others',
].map((value) => ({ label: value.replaceAll('-', ' '), value }));
function stickerUrl(sticker: string) {
  const known = stickerOptions.map((item) => item.value);
  return `/stickers/${known.includes(sticker) ? sticker : 'others'}.svg`;
}
const columns = [
  { name: 'name', label: 'Category Name', field: 'name', align: 'left' as const },
  { name: 'description', label: 'Description', field: 'description', align: 'left' as const },
  { name: 'sticker', label: 'Sticker', field: 'sticker', align: 'center' as const },
  { name: 'productCount', label: 'Products', field: 'productCount', align: 'center' as const },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'right' as const },
];
const visibleColumns = computed(() => {
  const visible = $q.screen.lt.sm
    ? ['name', 'description', 'productCount', 'actions']
    : columns.map((column) => column.name);
  return showDescriptions.value ? visible : visible.filter((column) => column !== 'description');
});
function openForm(category?: Category) {
  editing.value = category || null;
  Object.assign(form, category || { name: '', description: '', sticker: 'others' });
  formOpen.value = true;
}
async function save() {
  if (submittingSave.value) return;
  submittingSave.value = true;
  try {
    if (editing.value) await categoryService.update(editing.value.id, form);
    else await categoryService.create(form);
    await invalidateCategoryData();
    formOpen.value = false;
    toast.success('Category saved');
  } catch (requestError) {
    toast.error(getErrorMessage(requestError, 'Unable to save category'));
  } finally {
    submittingSave.value = false;
  }
}
function confirmDelete(category: Category) {
  if ((category.productCount || category._count?.products || 0) > 0) {
    toast.error(
      'This category has products and cannot be deleted until they are reassigned or removed.',
    );
    return;
  }
  $q.dialog({
    title: 'Delete category?',
    message: `"${category.name}" will be permanently removed. This action cannot be undone.`,
    cancel: { label: 'Cancel' },
    ok: { label: 'Delete category', color: 'negative', unelevated: true },
    persistent: true,
  }).onOk(() => {
    void (async () => {
      if (deleteCategoryId.value) return;
      deleteCategoryId.value = category.id;
      try {
        await categoryService.delete(category.id);
        await invalidateCategoryData();
        toast.success('Category deleted');
      } catch (requestError) {
        toast.error(getErrorMessage(requestError, 'Unable to delete category'));
      } finally {
        deleteCategoryId.value = '';
      }
    })();
  });
}
function getErrorMessage(requestError: unknown, fallback: string) {
  if (typeof requestError === 'object' && requestError !== null && 'response' in requestError) {
    const response = (requestError as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || fallback;
  }
  return fallback;
}

async function invalidateCategoryData() {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ['categories', 'list'] }),
    queryClient.invalidateQueries({ queryKey: ['products', 'admin'] }),
  ]);
}
</script>
