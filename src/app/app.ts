import { LiBreadcrumbs, LiButton } from '../li-components'
import { computed, defineComponent, nextTick, useTemplateRef, watch } from 'vue'
import LibrarySidebar from '../components/library-sidebar/library-sidebar.vue'
import LibraryStats from '../components/library-stats/library-stats.vue'
import BookForm from '../components/book-form/book-form.vue'
import BookReview from '../components/book-review/book-review.vue'
import LocationForm from '../components/location-form/location-form.vue'
import RecordsPanel from '../components/records-panel/records-panel.vue'
import ReadingList from '../components/reading-list/reading-list.vue'
import type { ReadingListItem } from '../library'
import SharedCollection from '../components/shared-collection/shared-collection.vue'
import ShareLinkDialog from '../components/share-link-dialog/share-link-dialog.vue'
import { useLibraryNavigation } from './app.navigation'
import { useLibraryStore } from '../composables/useLibraryStore'
import { useLibraryCatalog } from '../composables/useLibraryCatalog'
import { useLibraryEditor } from '../composables/useLibraryEditor'
import { useLibrarySharing } from '../composables/useLibrarySharing'
import '../styles/main.css'

export default defineComponent({
  name: 'LibraryApp',
  props: { userId: String, email: String },
  emits: ['sign-out'],
  components: { LiBreadcrumbs, LiButton, LibrarySidebar, LibraryStats, BookForm, BookReview, LocationForm, RecordsPanel, ReadingList, SharedCollection, ShareLinkDialog },
  setup(props, { emit }) {
    const isSharedView = window.location.hash.startsWith('#share=')
    const navigation = useLibraryNavigation(!isSharedView)
    const store = useLibraryStore(!isSharedView, props.userId)
    const catalog = useLibraryCatalog(store, navigation)
    const editor = useLibraryEditor(store, navigation.page)
    const editorFrame = useTemplateRef<HTMLDivElement>('editorFrame')
    const sharing = useLibrarySharing(store, catalog.filteredBooks, isSharedView)
    const hasLibraryData = computed(() => !!(store.data.value.books.length || store.data.value.locations.length || store.data.value.readingList?.length))
    watch(navigation.page, editor.closeEditor)

    async function scrollToEditor() {
      await nextTick()
      editorFrame.value?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }

    async function saveReadingItem(item: ReadingListItem) {
      if (!item.title.trim()) { store.error.value = '請輸入書名。'; return false }
      const next = store.snapshot()
      const list = next.readingList ?? []
      const saved = { ...item, id: item.id || crypto.randomUUID(), title: item.title.trim(), author: item.author.trim(), notes: item.notes.trim() }
      const index = list.findIndex(entry => entry.id === saved.id)
      if (index < 0) list.unshift(saved)
      else list[index] = saved
      next.readingList = list
      return store.commit(next, '書籍資料已儲存')
    }

    async function deleteReadingItem(item: ReadingListItem) {
      const next = store.snapshot()
      next.readingList = (next.readingList ?? []).filter(entry => entry.id !== item.id)
      return store.commit(next, '書籍資料已刪除')
    }

    async function refreshLibrary() {
      if (store.saving.value || store.loading.value) return
      if ((editor.editor.value || editor.pendingDelete.value) && !window.confirm('重新讀取會關閉目前表單，尚未儲存的內容將捨棄。確定繼續？')) return
      editor.closeEditor()
      editor.pendingDelete.value = null
      await store.reload()
    }

    function signOut() {
      if (store.saving.value) return
      if (editor.editor.value && !window.confirm('登出會捨棄尚未儲存的內容。確定是否要登出？')) return
      emit('sign-out')
    }

    return { isSharedView, ...navigation, ...store, ...catalog, ...editor, ...sharing, hasLibraryData, scrollToEditor, refreshLibrary, signOut, saveReadingItem, deleteReadingItem }
  },
})
