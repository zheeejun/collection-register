import { computed } from 'vue'
import { daysUntil, normalizeBorrower } from '../library'
import type { LibraryStore } from './useLibraryStore'
import type { LibraryNavigation } from '../app/app.navigation'

export function useLibraryCatalog(store: LibraryStore, navigation: LibraryNavigation) {
  const { data, today } = store
  const { page, query, locationFilter, borrowerFilter, dueFilter } = navigation
  const borrowed = computed(() => data.value.books.filter(book => book.status === 'borrowed'))
  const reserved = computed(() => data.value.books.filter(book => book.status === 'reserved'))
  const overdue = computed(() => borrowed.value.filter(book => daysUntil(book.dueOn, today.value) < 0))
  const soon = computed(() => borrowed.value.filter(book => {
    const days = daysUntil(book.dueOn, today.value)
    return days >= 0 && days <= 3
  }))
  const locationName = (id: string) => data.value.locations.find(place => place.id === id)?.name || '未指定地點'

  const keyword = computed(() => query.value.trim().toLocaleLowerCase())
  // 有關鍵字時搜尋所有清單；到期篩選只適用於借閱中的圖書，因此保留原範圍。
  const listPage = computed(() => keyword.value && dueFilter.value === 'all' ? 'all' : page.value)
  const filteredBooks = computed(() => {
    const books = data.value.books.filter(book => {
      if (listPage.value === 'reserved' && book.status !== 'reserved') return false
      if (listPage.value === 'borrowed' && book.status !== 'borrowed') return false
      if (listPage.value === 'available' && book.status !== 'available') return false
      if (listPage.value === 'read' && book.status !== 'returned') return false
      if (locationFilter.value && book.locationId !== locationFilter.value) return false
      if (borrowerFilter.value && normalizeBorrower(book.author) !== normalizeBorrower(borrowerFilter.value)) return false
      if (page.value === 'borrowed' && dueFilter.value !== 'all') {
        const days = daysUntil(book.dueOn, today.value)
        if (dueFilter.value === 'overdue' && days >= 0) return false
        if (dueFilter.value === 'soon' && (days < 0 || days > 3)) return false
      }
      return !keyword.value || [book.title, book.author, book.sn, locationName(book.locationId), book.notes].some(value => value.toLocaleLowerCase().includes(keyword.value))
    })
    return listPage.value === 'borrowed' ? books.sort((a, b) => a.dueOn.localeCompare(b.dueOn)) : books
  })
  // 願望清單與已購書籍沒有館藏地點或到期日，套用這些篩選時不列入。
  const matchedReadingItems = computed(() => !keyword.value || locationFilter.value || dueFilter.value !== 'all' ? [] : (data.value.readingList ?? []).filter(item =>
    (!borrowerFilter.value || normalizeBorrower(item.author) === normalizeBorrower(borrowerFilter.value))
    && [item.title, item.author, item.notes].some(value => value.toLocaleLowerCase().includes(keyword.value)),
  ))
  const filteredLocations = computed(() => data.value.locations.filter(place =>
    [place.name, place.address, place.floor, place.shelf, place.notes].some(value => value.toLocaleLowerCase().includes(keyword.value)),
  ))


  const counts = computed(() => ({ all: data.value.books.length, reserved: reserved.value.length, borrowed: borrowed.value.length, available: data.value.books.filter(book => book.status === 'available').length, read: data.value.books.filter(book => book.status === 'returned').length, locations: data.value.locations.length, 'book-wish': (data.value.readingList ?? []).filter(item => item.kind === 'wish').length, purchased: (data.value.readingList ?? []).filter(item => item.kind === 'purchased').length }))
  return { reserved, borrowed, overdue, soon, listPage, filteredBooks, matchedReadingItems, filteredLocations, counts }
}
