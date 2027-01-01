import { computed, defineComponent, nextTick, ref, watch } from 'vue'
import type { PropType } from 'vue'
import { useTableDragScroll } from '../../composables/useTableDragScroll'
import { ebookPlatformLabels } from '../../library'
import type { ReadingListItem } from '../../library'
import { LiButton, LiForm, LiFormField, LiIcon, LiInput, LiRadioButton, LiSelect, LiTextarea } from '../../li-components'


type ReadingListDraft = Omit<ReadingListItem, 'ebookPlatform' | 'ownership'> & {
  // 表單的「未指定」選項使用空字串，儲存資料則不包含空的平台值。
  ebookPlatform?: ReadingListItem['ebookPlatform'] | ''
  ownership?: ReadingListItem['ownership'] | ''
}

export default defineComponent({
  name: 'ReadingList',
  components: { LiButton, LiForm, LiFormField, LiIcon, LiInput, LiRadioButton, LiSelect, LiTextarea },
  props: {
    kind: { type: String as PropType<ReadingListItem['kind']>, required: true },
    items: { type: Array as PropType<ReadingListItem[]>, required: true },
    saving: { type: Boolean, required: true },
    disabled: { type: Boolean, required: true },
    saveItem: { type: Function as PropType<(item: ReadingListItem) => Promise<boolean>>, required: true },
    deleteItem: { type: Function as PropType<(item: ReadingListItem) => Promise<boolean>>, required: true },
    initialItem: { type: Object as PropType<ReadingListItem | null>, default: undefined },
  },
  emits: {
    transfer: (_item: ReadingListItem, _destination: 'library' | 'purchased') => true,
    cancelTransfer: () => true,
  },
  setup(props, { emit }) {
    const draft = ref<ReadingListDraft | null>(null)
    const editorForm = ref<{ $el: HTMLElement } | null>(null)
    const similarTitles = computed(() => {
      const query = draft.value?.title.trim().toLocaleLowerCase()
      if (!query) return []
      return [...new Set(props.items
        .filter(item => item.id !== draft.value?.id && item.title.trim().toLocaleLowerCase().includes(query))
        .map(item => item.title.trim()))].slice(0, 5)
    })
    const title = computed(() => props.kind === 'wish' ? '書籍願望清單' : '已購書籍')
    const formats = { ebook: '電子書', print: '紙本書' } as const
    const formatFilter = ref<'all' | 'ebook' | 'print'>('all')
    const purchaseDateSort = ref<'none' | 'ascending' | 'descending'>('none')
    const filteredItems = computed(() => {
      const items = formatFilter.value === 'all' ? props.items : props.items.filter(item => item.format === formatFilter.value)
      if (props.kind !== 'purchased' || purchaseDateSort.value === 'none') return items

      const direction = purchaseDateSort.value === 'ascending' ? 1 : -1
      return [...items].sort((first, second) => {
        if (!first.purchasedOn || !second.purchasedOn) {
          return Number(!first.purchasedOn) - Number(!second.purchasedOn)
        }
        return direction * first.purchasedOn.localeCompare(second.purchasedOn)
      })
    })

    function togglePurchaseDateSort() {
      purchaseDateSort.value = purchaseDateSort.value === 'ascending' ? 'descending' : 'ascending'
    }

    async function showSimilarTitle(title: string) {
      const item = props.items.find(entry => entry.id !== draft.value?.id && entry.title.trim() === title)
      if (!item) return
      formatFilter.value = 'all'
      await nextTick()
      document.getElementById(`reading-item-${item.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      document.getElementById(`reading-item-${item.id}`)?.focus({ preventScroll: true })
    }
    watch(() => props.initialItem, item => { if (item) edit({ ...item, id: '', kind: 'purchased' }) }, { immediate: true })

    function edit(item?: ReadingListItem) {
      emit('cancelTransfer')
      // 複製既有項目，避免尚未儲存的修改直接影響清單。
      draft.value = item ? { ...item, ownership: item.ownership ?? '' } : { id: '', kind: props.kind, title: '', author: '', notes: '', ownership: '' }
      if (props.kind === 'purchased') draft.value.format ??= 'print'
    }

    async function editFromTable(item: ReadingListItem) {
      edit(item)
      await nextTick()
      const editor = editorForm.value?.$el
      editor?.scrollIntoView({ block: 'start', behavior: 'instant' })
      editor?.querySelector<HTMLInputElement>('input[name="title"]')?.focus({ preventScroll: true })
    }

    async function save() {
      if (!draft.value) return
      const { ebookPlatform, purchasedOn, purchaseAmount, ownership, ...item } = draft.value
      // 只保留適用於書籍格式和清單種類的選填欄位。
      const savedItem: ReadingListItem = {
        ...item,
        ...(ownership ? { ownership } : {}),
        ...(item.format === 'ebook' && ebookPlatform ? { ebookPlatform } : {}),
        ...(item.kind === 'purchased' && purchasedOn ? { purchasedOn } : {}),
        ...(item.kind === 'purchased' && purchaseAmount !== undefined ? { purchaseAmount } : {}),
      }
      if (await props.saveItem(savedItem)) draft.value = null
    }

    async function remove(item: ReadingListItem) {
      if (!window.confirm(`確定刪除「${item.title}」？`)) return
      if (await props.deleteItem(item) && draft.value?.id === item.id) draft.value = null
    }

    return { draft, editorForm, similarTitles, showSimilarTitle, title, formats, formatFilter, filteredItems, purchaseDateSort, togglePurchaseDateSort, ebookPlatformLabels, edit, editFromTable, save, remove, emit, ...useTableDragScroll() }
  },
})
