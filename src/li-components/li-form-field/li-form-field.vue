<script setup lang="ts">
defineProps<{
  label: string;
  required?: boolean;
}>();
</script>

<template>
  <label
    class="block text-sm [&_input]:mt-1.5 [&_input]:block [&_textarea]:mt-1.5 [&_textarea]:block [&>select]:mt-1.5 [&>select]:block [&_.li-select]:mt-1.5"
  >
    {{ label }}
    <span v-if="required" class="text-rose-700" aria-hidden="true">*</span>
    <slot />
  </label>
</template>
