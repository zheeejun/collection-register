<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ebookPlatformLabels } from '../../library'
import type { ReadingListItem } from '../../library'
import { LiButton, LiForm, LiFormField, LiInput, LiSelect, LiTextarea } from '../../li-components'

const props = defineProps<{
  kind: ReadingListItem['kind']
  items: ReadingListItem[]
  saving: boolean
  disabled: boolean
  saveItem: (item: ReadingListItem) => Promise<boolean>
  deleteItem: (item: ReadingListItem) => Promise<boolean>
  initialItem?: ReadingListItem | null
}>()
const emit = defineEmits<{ transfer: [item: ReadingListItem, destination: 'library' | 'purchased']; cancelTransfer: [] }>()

type ReadingListDraft = Omit<ReadingListItem, 'ebookPlatform' | 'ownership'> & {
  // 表單的「未指定」選項使用空字串，儲存資料則不包含空的平台值。
  ebookPlatform?: ReadingListItem['ebookPlatform'] | ''
  ownership?: ReadingListItem['ownership'] | ''
}

const draft = ref<ReadingListDraft | null>(null)
const title = props.kind === 'wish' ? '書籍願望清單' : '已購書籍'
const formats = { ebook: '電子書', print: '紙本書' } as const
const formatFilter = ref<'all' | 'ebook' | 'print'>('all')
const filteredItems = computed(() => formatFilter.value === 'all' ? props.items : props.items.filter(item => item.format === formatFilter.value))
watch(() => props.initialItem, item => { if (item) edit({ ...item, id: '', kind: 'purchased' }) }, { immediate: true })

function edit(item?: ReadingListItem) {
  emit('cancelTransfer')
  // 複製既有項目，避免尚未儲存的修改直接影響清單。
  draft.value = item ? { ...item, ownership: item.ownership ?? '' } : { id: '', kind: props.kind, title: '', author: '', notes: '', ownership: '' }
}

async function save() {
  if (!draft.value) return

  const { ebookPlatform, purchasedOn, ownership, ...item } = draft.value
  // 只保留適用於書籍格式和清單種類的選填欄位。
  const savedItem: ReadingListItem = {
    ...item,
    ...(ownership ? { ownership } : {}),
    ...(item.format === 'ebook' && ebookPlatform ? { ebookPlatform } : {}),
    ...(item.kind === 'purchased' && purchasedOn ? { purchasedOn } : {}),
  }
  if (await props.saveItem(savedItem)) draft.value = null
}

async function remove(item: ReadingListItem) {
  if (!window.confirm(`確定刪除「${item.title}」？`)) return
  if (await props.deleteItem(item) && draft.value?.id === item.id) draft.value = null
}

function selectDestination(item: ReadingListItem, event: Event) {
  const select = event.target as HTMLSelectElement
  if (select.value === 'library' || select.value === 'purchased') emit('transfer', item, select.value)
  select.value = ''
}
</script>

<template>
  <LiForm
    v-if="draft"
    :title="draft.id ? '編輯書籍' : '新增書籍'"
    label="書籍資料"
    submit-label="儲存"
    :saving="saving"
    :submit-disabled="disabled"
    @submit="save"
    @cancel="draft = null; emit('cancelTransfer')"
  >
    <LiFormField label="書名" required>
      <LiInput v-model="draft.title" required maxlength="300" />
    </LiFormField>
    <LiFormField label="作者">
      <LiInput v-model="draft.author" maxlength="300" />
    </LiFormField>
    <LiFormField v-if="kind === 'purchased'" label="書籍格式" required>
      <LiSelect v-model="draft.format" required>
        <option value="" disabled>請選擇書籍格式</option>
        <option v-for="(label, format) in formats" :key="format" :value="format">{{ label }}</option>
      </LiSelect>
    </LiFormField>
    <LiFormField v-if="kind === 'purchased' && draft.format === 'ebook'" label="電子書平台">
      <LiSelect v-model="draft.ebookPlatform" aria-label="電子書平台">
        <option value="">未指定</option>
        <option v-for="(label, platform) in ebookPlatformLabels" :key="platform" :value="platform">{{ label }}</option>
      </LiSelect>
    </LiFormField>
    <LiFormField v-if="kind === 'purchased'" label="購買日期">
      <LiInput v-model="draft.purchasedOn" type="date" max="9999-12-31" />
    </LiFormField>
    <LiFormField label="備註" class="full-width">
      <LiTextarea v-model="draft.notes" maxlength="2000" rows="2" />
    </LiFormField>
  </LiForm>
  <section class="rounded-xl border border-gray-200 bg-white p-6" :aria-label="title">
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-base font-semibold text-gray-800">{{ title }} <span class="text-sm text-gray-500">{{ items.length }}</span></h2>
      <LiButton variant="primary" :disabled="disabled || saving" @click="edit()">新增書籍</LiButton>
    </div>
    <label class="mt-4 flex items-center gap-2 text-sm text-gray-600">
      書籍格式
      <select v-model="formatFilter" class="rounded-md border border-gray-300 bg-white px-2 py-1">
        <option value="all">全部</option>
        <option value="ebook">電子書</option>
        <option value="print">紙本書</option>
      </select>
    </label>
    <p v-if="!items.length" class="mt-6 text-sm text-gray-500">目前沒有書籍，新增一本開始記錄。</p>
    <p v-else-if="!filteredItems.length" class="mt-6 text-sm text-gray-500">沒有符合篩選條件的書籍。</p>

    <ul v-else class="mt-4 divide-y divide-gray-200">
      <li v-for="item in filteredItems" :key="item.id" class="flex flex-wrap items-start justify-between gap-3 py-4">
        <div class="min-w-0">
          <h5 class="font-medium text-gray-800">{{ item.title }}</h5>
          <p v-if="item.format" class="mt-1 text-sm text-gray-500">
            {{ formats[item.format] }}<template v-if="item.ebookPlatform"> · {{ ebookPlatformLabels[item.ebookPlatform] }}</template>
          </p>
          <p v-if="kind === 'purchased' && item.purchasedOn" class="mt-1 text-sm text-gray-500">
            購買日期 <time :datetime="item.purchasedOn">{{ item.purchasedOn }}</time>
          </p>
          <p v-if="item.author" class="mt-1 text-sm text-gray-500">{{ item.author }}</p>
          <p v-if="item.ownership" class="mt-1 text-sm text-gray-500">{{ item.ownership === 'library' ? '有館藏' : '已購買' }}</p>
          <p v-if="item.notes" class="mt-1 whitespace-pre-wrap text-sm text-gray-500">{{ item.notes }}</p>
        </div>
        <div class="flex gap-2">
          <LiButton :disabled="disabled || saving" @click="edit(item)" appearance="outlined" variant="primary" size="sm">編輯</LiButton>
          <select class="rounded-md border border-gray-300 bg-white px-2 text-xs" :disabled="disabled || saving" :aria-label="`選擇「${item.title}」的目的地`" @change="selectDestination(item, $event)">
            <option value="">選擇清單</option>
            <option value="library">有館藏</option>
            <option value="purchased">已購買</option>
          </select>
          <LiButton :disabled="disabled || saving" @click="remove(item)" appearance="outlined" variant="danger" size="sm">刪除</LiButton>
        </div>
      </li>
    </ul>
  </section>
</template>
