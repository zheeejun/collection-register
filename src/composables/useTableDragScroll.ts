import { ref } from 'vue'

export function useTableDragScroll() {
  // Touch devices already support native horizontal scrolling.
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
    // A click directly on the container may be on the scrollbar.
    if (!canDrag.value || event.button !== 0 || target === el || target.closest('button, a, input, label')) return
    el.setPointerCapture(event.pointerId)
    dragOrigin = event.clientX + el.scrollLeft
    dragging.value = true
  }

  function drag(event: PointerEvent) {
    if (dragging.value) (event.currentTarget as HTMLElement).scrollLeft = dragOrigin - event.clientX
  }

  return { canDrag, dragging, checkOverflow, startDrag, drag }
}
