import { defineComponent } from 'vue'
import type { PropType } from 'vue'
import { daysUntil, dueLabel, normalizeBorrower, renewalBlockReason, statusLabels } from '../../library'
import type { Book } from '../../library'
import type { BookTableProps } from './book-table.interface'
import { LiButton, LiCheckbox, LiTag } from '../../li-components'
import BookSpine from './book-spine.vue'

export default defineComponent({
  name: 'BookTable',
  components: { BookSpine, LiButton, LiCheckbox, LiTag },
  props: {
    books: { type: Array as PropType<BookTableProps['books']>, required: true },
    locations: { type: Array as PropType<BookTableProps['locations']>, required: true },
    page: { type: String as PropType<BookTableProps['page']>, required: true },
    today: { type: String, required: true },
    saving: Boolean,
  },
  emits: {
    borrow: (book: Book) => !!book,
    return: (book: Book) => !!book,
    renew: (book: Book) => !!book,
    reservation: (value: { id: string; hasReservation: boolean }) => !!value.id,
    edit: (book: Book) => !!book,
    review: (book: Book) => !!book,
    delete: (book: Book) => !!book,
  },
  setup(props, { emit }) {
    const locationName = (id: string) => props.locations.find(place => place.id === id)?.name || '未指定地點'
    function locationDetail(id: string) {
      const place = props.locations.find(item => item.id === id)
      return place ? [place.floor, place.shelf].filter(Boolean).join(' · ') : ''
    }
    function changeReservation(book: Book, event: Event) {
      const input = event.target as HTMLInputElement
      emit('reservation', { id: book.id, hasReservation: input.checked })
      // Keep the checkbox at its saved value until the database confirms the change.
      input.checked = !!book.hasReservation
    }
    function scrollToTop() {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
    return { emit, locationName, locationDetail, daysUntil, dueLabel, normalizeBorrower, renewalBlockReason, statusLabels, changeReservation, scrollToTop }
  },
})
