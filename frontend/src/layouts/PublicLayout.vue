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
    </q-header>
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { Capacitor } from '@capacitor/core';

const isNativeApp = Capacitor.isNativePlatform();
</script>
