<script setup lang="ts">
import { ref } from 'vue'
import type { ReadingListItem } from '../../library'
import { LiButton, LiForm, LiFormField, LiInput, LiTextarea } from '../../li-components'

const props = defineProps<{
  kind: ReadingListItem['kind']
  items: ReadingListItem[]
  saving: boolean
  disabled: boolean
  saveItem: (item: ReadingListItem) => Promise<boolean>
  deleteItem: (item: ReadingListItem) => Promise<boolean>
}>()
const draft = ref<ReadingListItem | null>(null)
const title = props.kind === 'wish' ? '書籍願望清單' : '已購書籍'
function edit(item?: ReadingListItem) {
  draft.value = item ? { ...item } : { id: '', kind: props.kind, title: '', author: '', notes: '' }
}
async function save() {
  if (draft.value && await props.saveItem(draft.value)) draft.value = null
}
async function remove(item: ReadingListItem) {
  if (window.confirm(`確定刪除「${item.title}」？`) && await props.deleteItem(item) && draft.value?.id === item.id) draft.value = null
}
function findInLibrary(item: ReadingListItem) {
  window.location.hash = `all?${new URLSearchParams({ search: item.title })}`
}
</script>

<template>
  <LiForm v-if="draft" :title="draft.id ? '編輯書籍' : '新增書籍'" label="書籍資料" submit-label="儲存" :saving="saving" :submit-disabled="disabled" @submit="save" @cancel="draft = null">
    <LiFormField label="書名" required><LiInput v-model="draft.title" required maxlength="300" /></LiFormField>
    <LiFormField label="作者"><LiInput v-model="draft.author" maxlength="300" /></LiFormField>
    <LiFormField label="備註" class="full-width"><LiTextarea v-model="draft.notes" maxlength="2000" rows="2" /></LiFormField>
  </LiForm>
  <section class="rounded-xl border border-slate-200 bg-white p-6" :aria-label="title">
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-base font-semibold text-slate-800">{{ title }} <span class="text-sm text-slate-500">{{ items.length }}</span></h2>
      <LiButton variant="primary" :disabled="disabled || saving" @click="edit()">新增書籍</LiButton>
    </div>
    <p v-if="!items.length" class="mt-6 text-sm text-slate-500">目前沒有書籍，新增一本開始記錄。</p>

    <ul v-else class="mt-4 divide-y divide-slate-200">
      <li v-for="item in items" :key="item.id" class="flex flex-wrap items-start justify-between gap-3 py-4">
        <div class="min-w-0">
          <h5 class="font-medium text-gray-800">{{ item.title }}</h5>
          <p v-if="item.author" class="mt-1 text-sm text-slate-500">{{ item.author }}</p>
          <p v-if="item.notes" class="mt-1 whitespace-pre-wrap text-sm text-slate-500">{{ item.notes }}</p>
        </div>
        <div class="flex gap-2">
          <LiButton :disabled="disabled || saving" @click="edit(item)" size="sm">編輯</LiButton>
          <LiButton :disabled="disabled || saving" @click="findInLibrary(item)" size="sm">有館藏</LiButton>
          <LiButton :disabled="disabled || saving" @click="remove(item)" size="sm">刪除</LiButton>
        </div>
      </li>
    </ul>
  </section>
</template>
