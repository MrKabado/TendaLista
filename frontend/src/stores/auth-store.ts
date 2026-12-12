import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { User } from '@/types/models';
import { authService } from '@/services/auth.service';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('tendalist_token'));
  const admin = ref<User | null>(
    JSON.parse(localStorage.getItem('tendalist_admin') || 'null') as User | null,
  );
  const initializing = ref(false);
  const initialized = ref(false);

  function setSession(accessToken: string, user: User) {
    token.value = accessToken;
    admin.value = user;
    localStorage.setItem('tendalist_token', accessToken);
    localStorage.setItem('tendalist_admin', JSON.stringify(user));
  }

  function clearSession() {
    token.value = null;
    admin.value = null;
    localStorage.removeItem('tendalist_token');
    localStorage.removeItem('tendalist_admin');
  }

  async function initialize() {
    if (initialized.value || initializing.value) return;
    initializing.value = true;
    try {
      if (!token.value) return;
      admin.value = await authService.me();
    } catch {
      clearSession();
    } finally {
      initializing.value = false;
      initialized.value = true;
    }
  }

  async function logout() {
    try {
      await authService.logout();
    } finally {
      clearSession();
    }
  }

  return { token, admin, initializing, initialized, setSession, clearSession, initialize, logout };
});
