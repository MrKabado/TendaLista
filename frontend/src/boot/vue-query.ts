import { VueQueryPlugin } from '@tanstack/vue-query';
import { boot } from 'quasar/wrappers';
import { queryClient } from '@/services/query-client';
import { restoreAndSubscribeToQueryCache } from '@/services/query-persistence';

export default boot(async ({ app }) => {
  await restoreAndSubscribeToQueryCache();

  VueQueryPlugin.install(app, { queryClient });
});
