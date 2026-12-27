<template>
  <q-layout view="hHh lpR fFf">
    <q-header class="bg-white text-dark" bordered>
      <q-toolbar class="public-toolbar">
        <q-toolbar-title class="public-toolbar__title">
          <router-link class="public-toolbar__brand" to="/">TendaLista</router-link>
        </q-toolbar-title>
        <div class="public-toolbar__actions">
          <q-btn
            v-if="!isNativeApp"
            class="gt-xs"
            dense
            flat
            color="primary"
            icon="download"
            label="Download app"
            href="#download-app"
          />
          <q-btn
            v-if="!isNativeApp"
            class="lt-sm"
            dense
            flat
            round
            color="primary"
            icon="download"
            aria-label="Download app"
            href="#download-app"
          />
          <q-btn dense outline color="primary" label="Admin login" to="/admin/login" />
        </div>
      </q-toolbar>
      <q-banner v-if="hasPriceListUpdate" class="product-update-banner" dense rounded role="status">
        <template #avatar><q-icon name="price_change" /></template>
        <div class="product-update-banner__content">
          <strong>Price list updated</strong>
          <span>Some product prices or details have changed.</span>
        </div>
        <template #action>
          <q-btn
            flat
            dense
            color="primary"
            icon="refresh"
            label="Refresh Prices"
            :loading="productUpdateState.refreshing"
            :disable="!productUpdateState.online"
            @click="refreshProductPrices"
          />
        </template>
      </q-banner>
      <q-banner v-if="!productUpdateState.online" class="offline-banner" dense>
        <template #avatar><q-icon name="cloud_off" /></template>
        Offline — showing saved product information.
      </q-banner>
    </q-header>
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue';
import { Platform } from 'quasar';
import { App } from '@capacitor/app';
import type { PluginListenerHandle } from '@capacitor/core';
import { useQuery } from '@tanstack/vue-query';
import { catalogService } from '@/services/catalog.service';
import { queryKeys } from '@/services/query-keys';
import {
  hasPriceListUpdate,
  initializeCachedProductVersion,
  observeServerProductVersion,
  productUpdateState,
  refreshProductPrices,
  updateOnlineStatus,
} from '@/services/product-updates.service';

const isNativeApp = Platform.is.capacitor;
const productVersionQuery = useQuery({
  queryKey: queryKeys.productVersion,
  queryFn: () => catalogService.getProductVersion(),
  staleTime: 30 * 1000,
  refetchInterval: 45 * 1000,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  retry: 1,
});
let lastManualCheck = 0;
let resumeListener: PluginListenerHandle | undefined;
let layoutMounted = false;

watch(productVersionQuery.isFetching, (fetching) => {
  if (fetching) lastManualCheck = Date.now();
});

watch(
  productVersionQuery.data,
  (version) => {
    if (version) {
      observeServerProductVersion(version);
      lastManualCheck = Date.now();
    }
  },
  { immediate: true },
);

function checkProductVersion() {
  if (productVersionQuery.isFetching.value) return;
  if (Date.now() - lastManualCheck < 30 * 1000) return;
  lastManualCheck = Date.now();
  void productVersionQuery.refetch();
}

function handleAppVisible() {
  if (document.visibilityState === 'visible') checkProductVersion();
}

function handleOnline() {
  updateOnlineStatus(true);
  checkProductVersion();
}

function handleOffline() {
  updateOnlineStatus(false);
}

onMounted(async () => {
  layoutMounted = true;
  lastManualCheck = Date.now();
  void initializeCachedProductVersion();
  if (isNativeApp) {
    const listener = await App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) checkProductVersion();
    });
    if (!layoutMounted) {
      void listener.remove();
      return;
    }
    resumeListener = listener;
  }
  window.addEventListener('focus', handleAppVisible);
  window.addEventListener('pageshow', handleAppVisible);
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  document.addEventListener('visibilitychange', handleAppVisible);
});

onUnmounted(() => {
  layoutMounted = false;
  void resumeListener?.remove();
  window.removeEventListener('focus', handleAppVisible);
  window.removeEventListener('pageshow', handleAppVisible);
  window.removeEventListener('online', handleOnline);
  window.removeEventListener('offline', handleOffline);
  document.removeEventListener('visibilitychange', handleAppVisible);
});
</script>
