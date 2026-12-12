<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-white text-dark">
      <q-toolbar>
        <q-btn flat dense round icon="menu" @click="drawer = !drawer" />
        <q-toolbar-title class="text-weight-medium" style="font-size: 13px">
          Store management
        </q-toolbar-title>
        <q-btn flat round dense icon="more_horiz" aria-label="Account options">
          <q-menu>
            <q-card flat>
              <q-card-section>
                <div class="text-subtitle2">{{ auth.admin?.name || 'Administrator' }}</div>
                <div class="text-caption text-grey-7">{{ auth.admin?.email }}</div>
              </q-card-section>
              <q-separator />
              <q-card-actions>
                <q-btn
                  flat
                  color="negative"
                  icon="logout"
                  label="Logout"
                  :loading="submittingLogout"
                  :disable="submittingLogout"
                  @click="logout"
                />
              </q-card-actions>
            </q-card>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawer" show-if-above bordered :width="224">
      <div class="admin-nav-brand">TendaLista</div>
      <q-list padding class="q-pt-none">
        <q-item-label header class="text-caption">Workspace</q-item-label>
        <q-item v-for="item in navItems" :key="item.path" :to="item.path" clickable v-ripple exact>
          <q-item-section avatar><q-icon :name="item.icon" /></q-item-section>
          <q-item-section>{{ item.label }}</q-item-section>
        </q-item>
      </q-list>
      <div class="admin-sidebar-footer">
        <div class="row items-center no-wrap q-px-sm q-py-xs">
          <q-avatar size="30px" color="grey-3" text-color="dark" icon="person" />
          <div class="q-ml-sm col">
            <div class="text-caption text-weight-medium ellipsis">
              {{ auth.admin?.name || 'Administrator' }}
            </div>
            <div class="text-caption text-grey-7 ellipsis">{{ auth.admin?.email }}</div>
          </div>
          <q-btn
            flat
            dense
            round
            size="sm"
            icon="logout"
            aria-label="Logout"
            :loading="submittingLogout"
            @click="logout"
          />
        </div>
      </div>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';
import { useAuthStore } from '@/stores/auth-store';

const drawer = ref(false);
const router = useRouter();
const auth = useAuthStore();
const submittingLogout = ref(false);

const navItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: '/admin/products', label: 'Products', icon: 'inventory_2' },
  { path: '/admin/categories', label: 'Categories', icon: 'category' },
  { path: '/admin/settings', label: 'Store Settings', icon: 'store' },
];

async function logout() {
  if (submittingLogout.value) return;
  submittingLogout.value = true;
  try {
    await auth.logout();
    toast.success('Logged out successfully');
  } finally {
    submittingLogout.value = false;
    await router.replace('/');
  }
}
</script>
