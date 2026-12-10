import { defineComponent } from 'vue'
import type { PropType } from 'vue'
import { LiIcon, LiTag } from '../../li-components'
import { pages } from '../../app/app.navigation'
import type { LibrarySidebarProps } from './library-sidebar.interface'

export default defineComponent({
  name: 'LibrarySidebar',
  components: { LiIcon, LiTag },
  props: {
    page: { type: String as PropType<LibrarySidebarProps['page']>, required: true },
    counts: { type: Object as PropType<LibrarySidebarProps['counts']>, required: true },
    loading: Boolean,
    saving: Boolean,
    cloud: Boolean,
    fatalError: { type: String, default: '' },
  },
  setup() {
    function scrollToTop(event: MouseEvent) {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
    return { pages, scrollToTop }
  },
})
