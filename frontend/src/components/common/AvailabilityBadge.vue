<template>
  <q-badge
    :color="available ? 'positive' : 'negative'"
    :label="available ? 'Available' : 'Unavailable'"
  />
</template>

<script setup lang="ts">
defineProps<{ available: boolean }>();
</script>
