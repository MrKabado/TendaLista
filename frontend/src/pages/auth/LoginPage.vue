<template>
  <q-layout view="lHh Lpr lFf" class="login-layout">
    <q-page-container>
      <q-page class="flex flex-center q-pa-md">
        <q-card flat bordered class="login-card">
          <q-card-section class="text-center q-pb-sm">
            <div class="text-h5 text-weight-bold">TendaLista</div>
            <div class="text-subtitle1 text-weight-bold q-mt-md">Administrator Login</div>
            <div class="text-caption text-grey-7">Enter the store administrator password</div>
          </q-card-section>
          <q-card-section>
            <q-form @submit="submit">
              <q-input
                v-model="password"
                outlined
                label="Password"
                :type="showPassword ? 'text' : 'password'"
                :rules="[(value) => !!value || 'Password is required']"
                autocomplete="current-password"
              >
                <template #append>
                  <q-icon
                    :name="showPassword ? 'visibility_off' : 'visibility'"
                    class="cursor-pointer"
                    @click="showPassword = !showPassword"
                  />
                </template>
              </q-input>
              <div v-if="error" class="text-negative text-caption q-mt-sm">{{ error }}</div>
              <q-btn
                class="full-width q-mt-md"
                unelevated
                color="primary"
                type="submit"
                label="Login"
                :loading="loading"
              />
            </q-form>
          </q-card-section>
          <q-card-actions align="center">
            <q-btn flat to="/" label="Back to catalog" />
          </q-card-actions>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth-store';
import { authService } from '@/services/auth.service';
import { toast } from 'vue-sonner';

const password = ref('');
const showPassword = ref(false);
const loading = ref(false);
const error = ref('');
const router = useRouter();
const auth = useAuthStore();

async function submit() {
  loading.value = true;
  error.value = '';
  try {
    const result = await authService.login(password.value);
    auth.setSession(result.token, result.admin);
    await router.replace('/admin/dashboard');
  } catch {
    error.value = 'Invalid password.';
    toast.error(error.value);
  } finally {
    loading.value = false;
  }
}
</script>
