import { LiButton, LiIcon, LiInput, LiSelect, LiTag } from '../../li-components'
import { computed, defineComponent } from 'vue'
import type { PropType } from 'vue'
import BookTable from '../book-table/book-table.vue'
import LocationList from '../location-list/location-list.vue'
import { pages } from '../../app/app.navigation'
import type { Book, LibraryLocation, ReadingListItem } from '../../library'
import { normalizeBorrower } from '../../library'
import type { RecordsPanelProps } from './records-panel.interface'
import '../../styles/main.css'

export default defineComponent({
  name: 'RecordsPanel',
  components: { LiButton, LiIcon, LiInput, LiSelect, LiTag, BookTable, LocationList },
  props: {
    page: { type: String as PropType<RecordsPanelProps['page']>, required: true },
    listPage: { type: String as PropType<RecordsPanelProps['listPage']>, required: true },
    matchedReadingItems: { type: Array as PropType<ReadingListItem[]>, required: true },
    filteredBooks: { type: Array as PropType<Book[]>, required: true },
    filteredLocations: { type: Array as PropType<LibraryLocation[]>, required: true },
    allBooks: { type: Array as PropType<Book[]>, required: true },
    allLocations: { type: Array as PropType<LibraryLocation[]>, required: true },
    total: { type: Number, required: true },
    today: { type: String, required: true },
    query: { type: String, required: true },
    locationFilter: { type: String, required: true },
    borrowerFilter: { type: String, required: true },
    dueFilter: { type: String, required: true },
    loading: Boolean,
    saving: Boolean,
    sharing: Boolean,
    fatalError: { type: String, default: '' },
  },
  emits: {
    'update:query': (value: string) => typeof value === 'string',
    'update:locationFilter': (value: string) => typeof value === 'string',
    'update:borrowerFilter': (value: string) => typeof value === 'string',
    'update:dueFilter': (value: string) => typeof value === 'string',
    'add-book': () => true, 'add-location': () => true, share: () => true,
    borrow: (book: Book) => !!book, return: (book: Book) => !!book,
    review: (book: Book) => !!book,
    renew: (book: Book) => !!book,
    reservation: (value: { id: string; hasReservation: boolean }) => !!value.id,
    'edit-book': (book: Book) => !!book, 'delete-book': (book: Book) => !!book,
    'edit-location': (place: LibraryLocation) => !!place, 'delete-location': (place: LibraryLocation) => !!place,
  },
  setup(props, { emit }) {
    const currentPage = computed(() => pages.find(item => item.id === props.page)!)
    const query = computed({ get: () => props.query, set: value => emit('update:query', value) })
    const locationFilter = computed({ get: () => props.locationFilter, set: value => emit('update:locationFilter', value) })
    const borrowerFilter = computed({ get: () => props.borrowerFilter, set: value => emit('update:borrowerFilter', value) })
    const dueFilter = computed({ get: () => props.dueFilter, set: value => emit('update:dueFilter', value) })
    const borrowers = computed(() => [...new Set([
      normalizeBorrower(props.borrowerFilter),
      ...props.allBooks.map(book => normalizeBorrower(book.author)),
    ])].filter(Boolean).sort((a, b) => a.localeCompare(b)))
    const hasBookFilters = computed(() => Boolean(
      props.query || props.locationFilter || props.borrowerFilter || props.dueFilter !== 'all',
    ))
    // 地點頁只在搜尋時列出圖書。
    const showBooks = computed(() => props.filteredBooks.length > 0 && (props.page !== 'locations' || !!props.query.trim()))
    const resultCount = computed(() => props.matchedReadingItems.length
      + (showBooks.value ? props.filteredBooks.length : 0)
      + (props.page === 'locations' ? props.filteredLocations.length : 0))
    return { emit, showBooks, resultCount, currentPage, query, locationFilter, borrowerFilter, dueFilter, borrowers, hasBookFilters }
  },
})
