<template>
  <q-badge :color="available ? 'positive' : 'grey-5'" :label="available ? 'Available' : 'Unavailable'" />
</template>

<script setup lang="ts">
defineProps<{ available: boolean }>();
</script>
