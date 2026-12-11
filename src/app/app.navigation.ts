import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Page, PageDefinition } from './app.interface'

export const pages: PageDefinition[] = [
  { id: 'all', label: '全部圖書', },
  { id: 'borrowed', label: '已借書清單' },
  { id: 'reserved', label: '已預約清單' },
  { id: 'available', label: '館藏中清單' },
  { id: 'read', label: '已閱讀清單' },
  { id: 'book-wish', label: '書籍願望清單' },
  { id: 'purchased', label: '已購書籍' },
  { id: 'locations', label: '館藏地點' },
]

function readPage(): Page {
  const value = window.location.hash.slice(1).split('?')[0]
  return pages.some(item => item.id === value) ? value as Page : 'all'
}

function readSearch(): string {
  const [hashPage, queryString] = window.location.hash.slice(1).split('?')
  return hashPage === 'all' ? new URLSearchParams(queryString).get('search') ?? '' : ''
}

export function useLibraryNavigation(active: boolean) {
  const page = ref<Page>(readPage())
  const currentPage = computed(() => pages.find(item => item.id === page.value)!)
  const query = ref(readSearch())
  const locationFilter = ref('')
  const borrowerFilter = ref('')
  function readDueFilter() {
    const [hashPage, queryString] = window.location.hash.slice(1).split('?')
    const value = new URLSearchParams(queryString).get('due')
    return hashPage === 'borrowed' && (value === 'overdue' || value === 'soon') ? value : 'all'
  }
  const dueFilter = ref(readDueFilter())

  function onHashChange() {
    page.value = readPage()
    query.value = readSearch()
    locationFilter.value = ''
    borrowerFilter.value = ''
    dueFilter.value = readDueFilter()
  }

  onMounted(() => { if (active) window.addEventListener('hashchange', onHashChange) })
  onBeforeUnmount(() => window.removeEventListener('hashchange', onHashChange))

  return { page, currentPage, query, locationFilter, borrowerFilter, dueFilter }
}

export type LibraryNavigation = ReturnType<typeof useLibraryNavigation>
