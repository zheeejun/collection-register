import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Page, PageDefinition } from './app.interface'

export const pages: PageDefinition[] = [
  { id: 'all', label: '全部圖書', },
  { id: 'borrowed', label: '已借書清單' },
  { id: 'reserved', label: '已預約清單' },
  { id: 'locations', label: '實際館藏地點' },
  { id: 'book-wish', label: '書籍願望清單' },
  { id: 'purchased', label: '已購書籍' },
]

function readPage(): Page {
  const value = window.location.hash.slice(1)
  return pages.some(item => item.id === value) ? value as Page : 'all'
}

export function useLibraryNavigation(active: boolean) {
  const page = ref<Page>(readPage())
  const currentPage = computed(() => pages.find(item => item.id === page.value)!)
  const query = ref('')
  const locationFilter = ref('')
  const borrowerFilter = ref('')
  const dueFilter = ref('all')

  function onHashChange() {
    page.value = readPage()
    query.value = ''
    locationFilter.value = ''
    borrowerFilter.value = ''
    dueFilter.value = 'all'
  }

  onMounted(() => { if (active) window.addEventListener('hashchange', onHashChange) })
  onBeforeUnmount(() => window.removeEventListener('hashchange', onHashChange))

  return { page, currentPage, query, locationFilter, borrowerFilter, dueFilter }
}

export type LibraryNavigation = ReturnType<typeof useLibraryNavigation>
