<template>
  <div class="metric-panel">
    <div class="metric-panel__top">
      <div class="metric-label">{{ label }}</div>
      <div v-if="icon" class="metric-icon" :class="color ? `text-${color}` : 'text-primary'">
        <q-icon :name="icon" size="19px" />
      </div>
    </div>
    <div class="metric-value">{{ value }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; value: number; icon?: string; color?: string }>();
</script>
