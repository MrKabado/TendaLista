<template>
  <q-layout view="hHh lpR fFf">
    <q-header class="bg-white text-dark" bordered>
      <q-toolbar class="q-px-md">
        <q-toolbar-title class="text-weight-semibold" style="font-size: 15px">
          TendaLista
        </q-toolbar-title>
        <q-btn outline color="primary" label="Admin login" to="/admin/login" />
      </q-toolbar>
    </q-header>
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
