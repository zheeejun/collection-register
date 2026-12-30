<script setup lang="ts">
import { computed } from "vue";
import LiIcon from "../li-icon/li-icon.vue";

// 無標籤的非 search 類型維持 input 為根元素，呼叫端會透過 ref 的 $el 操作它。
defineOptions({ inheritAttrs: false });

const inputClass =
  "min-h-10 w-full min-w-0 rounded-md border px-2 py-2 text-sm border-gray-400 hover:border-indigo-400 bg-white placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    type?: string;
    label?: string;
    modelModifiers?: Record<string, boolean>;
  }>(),
  {
    modelValue: "",
    type: "text",
    modelModifiers: () => ({}),
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const model = computed({
  get: () => props.modelValue,
  set: (value: string) =>
    emit("update:modelValue", props.modelModifiers.trim ? value.trim() : value),
});

const inputRow = computed(() => props.label ? 'row-start-2' : 'row-start-1');
</script>

<template>
  <component
    :is="label ? 'label' : 'span'"
    v-if="label || type === 'search'"
    class="isolate grid w-full min-w-0 text-gray-600 text-sm"
    :class="{ 'gap-1': label }"
  >
    <LiIcon
      v-if="type === 'search'"
      name="search"
      class="pointer-events-none z-10 col-start-1 ms-3 size-4 self-center"
      :class="inputRow"
    />
    <span v-if="label" class="col-start-1 row-start-1">{{ label }}</span>
    <input
      v-bind="$attrs"
      v-model="model"
      :type="type"
      class="col-start-1"
      :class="[inputClass, inputRow, { 'ps-9': type === 'search' }, model === '' ? 'text-gray-500' : 'text-gray-600']"
    />
  </component>
  <input
    v-else
    v-bind="$attrs"
    v-model="model"
    :type="type"
    :class="[inputClass, model === '' ? 'text-gray-500' : 'text-gray-600']"
  />
</template>
