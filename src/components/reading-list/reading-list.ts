import { computed, defineComponent, ref, watch } from 'vue'
import type { PropType } from 'vue'
import { ebookPlatformLabels } from '../../library'
import type { ReadingListItem } from '../../library'
import { LiButton, LiForm, LiFormField, LiIcon, LiInput, LiSelect, LiTextarea } from '../../li-components'

type ReadingListDraft = Omit<ReadingListItem, 'ebookPlatform' | 'ownership'> & {
  // 表單的「未指定」選項使用空字串，儲存資料則不包含空的平台值。
  ebookPlatform?: ReadingListItem['ebookPlatform'] | ''
  ownership?: ReadingListItem['ownership'] | ''
}

export default defineComponent({
  name: 'ReadingList',
  components: { LiButton, LiForm, LiFormField, LiIcon, LiInput, LiSelect, LiTextarea },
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
    const title = computed(() => props.kind === 'wish' ? '書籍願望清單' : '已購書籍')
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

    return { draft, title, formats, formatFilter, filteredItems, ebookPlatformLabels, edit, save, remove, emit }
  },
})
