<template>
  <q-page class="q-pa-md q-pa-lg-lg">
    <div class="page-heading">
      <div class="text-h5 text-weight-bold">Store Settings</div>
      <div class="page-description">Update the information customers see about your store.</div>
    </div>
    <q-card flat bordered style="max-width: 720px">
      <q-form @submit="save">
        <q-card-section class="q-gutter-md">
          <q-input
            v-model="form.storeName"
            outlined
            label="Store Name"
            :rules="[(v) => !!v || 'Required']"
          />
          <q-input v-model="form.description" outlined type="textarea" label="Store Description" />
          <q-input v-model="form.contactNumber" outlined label="Contact Number (optional)" />
          <q-input
            v-model="form.address"
            outlined
            type="textarea"
            label="Store Address (optional)"
          />
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn unelevated color="primary" type="submit" label="Save Changes" :loading="loading" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { toast } from 'vue-sonner';
import { settingsService } from '@/services/settings.service';

const loading = ref(false);
const form = reactive({ storeName: '', description: '', contactNumber: '', address: '' });
async function save() {
  loading.value = true;
  try {
    Object.assign(form, await settingsService.update(form));
    toast.success('Store settings saved');
  } catch (requestError) {
    toast.error(getErrorMessage(requestError, 'Unable to save store settings'));
  } finally {
    loading.value = false;
  }
}
onMounted(async () => {
  try {
    Object.assign(form, await settingsService.get());
  } catch (requestError) {
    toast.error(getErrorMessage(requestError, 'Unable to load store settings'));
  }
});

function getErrorMessage(requestError: unknown, fallback: string) {
  if (typeof requestError === 'object' && requestError !== null && 'response' in requestError) {
    const response = (requestError as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || fallback;
  }
  return fallback;
}
</script>
