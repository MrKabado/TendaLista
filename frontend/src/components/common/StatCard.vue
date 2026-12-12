<template>
  <div class="metric-panel">
    <div class="metric-label">{{ label }}</div>
    <div class="metric-value">{{ value }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; value: number; icon?: string; color?: string }>();
</script>
