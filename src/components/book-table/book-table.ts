import { defineComponent, ref } from 'vue'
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
    // 觸控裝置已有原生滑動，這裡只處理滑鼠拖曳水平捲動。
    const canDrag = ref(false)
    const dragging = ref(false)
    let dragOrigin = 0
    function checkOverflow(event: PointerEvent) {
      const el = event.currentTarget as HTMLElement
      canDrag.value = event.pointerType === 'mouse' && el.scrollWidth > el.clientWidth
    }
    function startDrag(event: PointerEvent) {
      const el = event.currentTarget as HTMLElement
      const target = event.target as Element
      checkOverflow(event)
      // target 為容器本身時，按到的是捲軸。
      if (!canDrag.value || event.button !== 0 || target === el || target.closest('button, a, input, label')) return
      el.setPointerCapture(event.pointerId)
      dragOrigin = event.clientX + el.scrollLeft
      dragging.value = true
    }
    function drag(event: PointerEvent) {
      if (dragging.value) (event.currentTarget as HTMLElement).scrollLeft = dragOrigin - event.clientX
    }
    return { emit, canDrag, dragging, checkOverflow, startDrag, drag, locationName, locationDetail, daysUntil, dueLabel, normalizeBorrower, renewalBlockReason, statusLabels, changeReservation }
  },
})
