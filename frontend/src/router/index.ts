import { defineRouter } from '#q-app';
import { createMemoryHistory, createRouter, createWebHashHistory, createWebHistory } from 'vue-router';
import PublicLayout from '@/layouts/PublicLayout.vue';
import AdminLayout from '@/layouts/AdminLayout.vue';
import ProductCatalogPage from '@/pages/public/ProductCatalogPage.vue';
import LoginPage from '@/pages/auth/LoginPage.vue';
import DashboardPage from '@/pages/admin/DashboardPage.vue';
import ProductsPage from '@/pages/admin/ProductsPage.vue';
import CategoriesPage from '@/pages/admin/CategoriesPage.vue';
import StoreSettingsPage from '@/pages/admin/StoreSettingsPage.vue';
import NotFoundPage from '@/pages/NotFoundPage.vue';
import { useAuthStore } from '@/stores/auth-store';

export default defineRouter(() => {
  const history = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory()
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE)
      : createWebHashHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE);

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    strict: true,
    history,
    routes: [
      {
        path: '/',
        component: PublicLayout,
        children: [{ path: '', component: ProductCatalogPage }],
      },
      { path: '/admin/login', component: LoginPage, meta: { guestOnly: true } },
      {
        path: '/admin',
        component: AdminLayout,
        meta: { requiresAuth: true },
        children: [
          { path: 'dashboard', component: DashboardPage },
          { path: 'products', component: ProductsPage },
          { path: 'categories', component: CategoriesPage },
          { path: 'settings', component: StoreSettingsPage },
        ],
      },
      { path: '/:pathMatch(.*)*', component: NotFoundPage },
    ],
  });

  Router.beforeEach(async (to) => {
    const auth = useAuthStore();
    await auth.initialize();
    if (to.meta.requiresAuth && !auth.token) return '/admin/login';
    if (to.meta.guestOnly && auth.token) return '/admin/dashboard';
  });

  return Router;
});
