<script setup lang="ts">
import { ref } from 'vue'
import { LiButton, LiBreadcrumbs, LiForm, LiFormField, LiInput, LiSelect, LiTextarea, LiCheckbox, LiRadioButton, LiToggle, LiToast, LiTag, LiIconButton, LiIcon, DragHandleIcon, ChevronDownIcon } from './li-components'

const variants = ['primary', 'secondary', 'success', 'info', 'warn', 'help', 'danger', 'contrast'] as const
const tagVariants = ['primary', 'secondary', 'success', 'info', 'warn', 'danger', 'contrast'] as const
const appearances = ['filled', 'text', 'outlined', 'link'] as const
const text = ref('範例文字')
const choice = ref('one')
const radioChoice = ref('one')
const checked = ref(true)
const toggled = ref(false)
const showToast = ref(false)
</script>

<template>
  <main class="min-h-screen bg-slate-100 p-6 text-slate-800 md:p-10">
    <div class="mx-auto max-w-6xl space-y-6">
      <header><h1 class="text-3xl font-bold">UI Kit</h1><p class="mt-2 text-slate-500">Li components · 元件與狀態</p></header>
      <section class="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
        <h2 class="text-xl font-semibold">LiButton</h2>
        <div v-for="appearance in appearances" :key="appearance" class="space-y-2">
          <h3 class="font-medium capitalize">{{ appearance }}</h3>
          <div class="flex flex-wrap gap-2"><LiButton v-for="variant in variants" :key="variant" :variant="variant" :appearance="appearance">{{ variant }}</LiButton></div>
        </div>
        <div class="flex flex-wrap gap-2"><LiButton variant="primary" disabled>Disabled</LiButton><LiButton variant="primary" raised>Raised</LiButton><LiButton variant="primary" rounded>Rounded</LiButton><LiButton variant="info" rounded icon-only aria-label="圖示按鈕"><ChevronDownIcon /></LiButton><LiButton variant="quiet">Quiet</LiButton><LiButton variant="quiet" armed>Armed</LiButton></div>
        <div class="flex flex-wrap items-center gap-2"><LiButton v-for="size in (['sm', 'md', 'lg'] as const)" :key="size" variant="primary" :size="size">{{ size }}</LiButton></div>
      </section>
      <section class="space-y-4 rounded-xl border border-slate-200 bg-white p-6"><h2 class="text-xl font-semibold">LiTag</h2><div class="flex flex-wrap gap-2"><LiTag v-for="variant in tagVariants" :key="variant" :variant="variant">{{ variant }}</LiTag></div></section>
      <section class="space-y-4 rounded-xl border border-slate-200 bg-white p-6"><h2 class="text-xl font-semibold">LiBreadcrumbs</h2><LiBreadcrumbs :items="['首頁', '元件', 'UI Kit']" /></section>
      <section class="space-y-4 rounded-xl border border-slate-200 bg-white p-6"><h2 class="text-xl font-semibold">LiForm · LiFormField · 表單控制項</h2>
        <LiForm title="表單範例" label="範例表單" submit-label="儲存" @submit="showToast = true">
          <LiFormField label="LiInput" required><LiInput v-model="text" /></LiFormField>
          <LiFormField label="LiSelect"><LiSelect v-model="choice"><option value="one">選項一</option><option value="two">選項二</option></LiSelect></LiFormField>
          <LiFormField label="LiTextarea"><LiTextarea v-model="text" rows="2" /></LiFormField>
          <LiFormField label="停用"><LiInput model-value="停用狀態" disabled /></LiFormField>
          <LiCheckbox v-model="checked" label="LiCheckbox" /><LiCheckbox :model-value="true" label="已停用" disabled />
          <fieldset>
            <legend class="text-sm">LiRadioButton</legend>
            <div class="mt-1.5 flex flex-wrap gap-4">
              <LiRadioButton v-model="radioChoice" name="example-radio" value="one" label="選項一" />
              <LiRadioButton v-model="radioChoice" name="example-radio" value="two" label="選項二" />
              <LiRadioButton v-model="radioChoice" name="example-radio" value="three" label="已停用" disabled />
            </div>
          </fieldset>
          <div class="flex flex-wrap gap-4">
            <LiToggle v-model="toggled" label="LiToggle" />
            <LiToggle :model-value="true" label="已停用" disabled />
          </div>
        </LiForm>
      </section>
      <section class="space-y-4 rounded-xl border border-slate-200 bg-white p-6"><h2 class="text-xl font-semibold">圖示與提示</h2><div class="flex items-center gap-4"><LiIcon name="favicon" /><DragHandleIcon /><ChevronDownIcon /><LiIconButton aria-label="圖示按鈕"><ChevronDownIcon /></LiIconButton><LiButton @click="showToast = !showToast">切換 LiToast</LiButton></div><p class="text-sm text-slate-500">LiIcon · DragHandleIcon · ChevronDownIcon · LiIconButton · LiToast</p></section>
      <LiToast v-if="showToast" msg="這是提示訊息" can-undo @undo="showToast = false" />
    </div>
  </main>
</template>
