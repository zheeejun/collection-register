<script setup lang="ts">
withDefaults(defineProps<{ items: readonly string[]; label?: string }>(), {
  label: "麵包屑導覽",
});
</script>

<template>
  <nav :aria-label="label">
    <ol class="flex flex-wrap items-center gap-x-1 text-gray-500">
      <li
        v-for="(item, index) in items"
        :key="index"
        class="flex items-center gap-x-1 text-xs tracking-wider"
      >
        <span class="text-[8px]" v-if="index > 0" aria-hidden="true"> / </span>
        <span :aria-current="index === items.length - 1 ? 'page' : undefined">{{
          item
        }}</span>
      </li>
    </ol>
  </nav>
</template>
