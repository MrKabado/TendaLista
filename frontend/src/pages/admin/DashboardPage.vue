<template>
  <q-page class="q-pa-md q-pa-lg-lg">
    <div class="page-heading">
      <div class="text-h5 text-weight-bold">Dashboard</div>
      <div class="page-description">Overview of your store.</div>
    </div>
    <div v-if="loading" class="row justify-center q-pa-xl">
      <q-spinner-dots size="48px" color="primary" />
    </div>
    <q-banner v-else-if="error" class="bg-negative text-white q-mb-md">{{ error }}</q-banner>
    <div v-else class="row q-col-gutter-md q-mb-lg">
      <div class="col-6 col-md-3">
        <StatCard
          label="Total Products"
          :value="summary?.totalProducts || 0"
          icon="inventory_2"
          color="primary"
        />
      </div>
      <div class="col-6 col-md-3">
        <StatCard
          label="Categories"
          :value="summary?.totalCategories || 0"
          icon="category"
          color="deep-purple"
        />
      </div>
      <div class="col-6 col-md-3">
        <StatCard
          label="Available"
          :value="summary?.availableProducts || 0"
          icon="check_circle"
          color="positive"
        />
      </div>
      <div class="col-6 col-md-3">
        <StatCard
          label="Unavailable"
          :value="summary?.unavailableProducts || 0"
          icon="cancel"
          color="grey-7"
        />
      </div>
    </div>
    <q-card flat bordered>
      <div class="table-section-title">Recently updated products</div>
      <q-table
        :rows="summary?.recentlyUpdated || []"
        :columns="columns"
        :visible-columns="visibleColumns"
        row-key="id"
        flat
        :pagination="{ rowsPerPage: 5 }"
      >
        <template #body-cell-name="props">
          <q-td :props="props">
            <span class="admin-product-name">{{ props.row.name }}</span>
            <div class="admin-product-mobile-meta lt-md">{{ props.row.category.name }}</div>
          </q-td>
        </template>
        <template #body-cell-category="props"
          ><q-td :props="props">{{ props.row.category.name }}</q-td></template
        >
        <template #body-cell-currentPrice="props"
          ><q-td :props="props">₱{{ props.row.currentPrice }}</q-td></template
        >
        <template #body-cell-isAvailable="props"
          ><q-td :props="props"><AvailabilityBadge :available="props.row.isAvailable" /></q-td
        ></template>
      </q-table>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useQuasar } from 'quasar';
import { useQuery } from '@tanstack/vue-query';
import StatCard from '@/components/common/StatCard.vue';
import AvailabilityBadge from '@/components/common/AvailabilityBadge.vue';
import { dashboardService } from '@/services/dashboard.service';
import { queryKeys } from '@/services/query-keys';

const $q = useQuasar();
const summaryQuery = useQuery({
  queryKey: queryKeys.dashboardSummary,
  queryFn: () => dashboardService.summary(),
  staleTime: 2 * 60 * 1000,
});
const summary = computed(() => summaryQuery.data.value ?? null);
const loading = computed(() => summaryQuery.isPending.value && !summaryQuery.data.value);
const error = computed(() =>
  summaryQuery.isError.value && !summaryQuery.data.value ? 'Unable to load dashboard data.' : '',
);
const columns = [
  { name: 'itemNumber', label: 'Item Number', field: 'itemNumber', align: 'left' as const },
  { name: 'name', label: 'Product', field: 'name', align: 'left' as const },
  { name: 'category', label: 'Category', field: 'category', align: 'left' as const },
  { name: 'currentPrice', label: 'Price', field: 'currentPrice', align: 'right' as const },
  { name: 'isAvailable', label: 'Availability', field: 'isAvailable', align: 'center' as const },
  { name: 'updatedAt', label: 'Last Updated', field: 'updatedAt', align: 'left' as const },
];
const visibleColumns = computed(() =>
  $q.screen.lt.md ? ['name', 'currentPrice', 'isAvailable'] : columns.map((column) => column.name),
);
</script>
