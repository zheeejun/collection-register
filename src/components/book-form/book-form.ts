import { defineComponent, reactive, toRaw, watch } from 'vue'
import type { PropType } from 'vue'
import { addLoanDays, initialLoanDueDate, LOAN_DAYS, statusLabels } from '../../library'
import type { Book } from '../../library'
import type { BookFormProps } from './book-form.interface'
import { LiCheckbox, LiForm, LiFormField, LiInput, LiSelect, LiTextarea } from '../../li-components'

export default defineComponent({
  name: 'BookForm',
  components: { LiCheckbox, LiForm, LiFormField, LiInput, LiSelect, LiTextarea },
  props: {
    initial: { type: Object as PropType<BookFormProps['initial']>, required: true },
    locations: { type: Array as PropType<BookFormProps['locations']>, required: true },
    saving: Boolean,
  },
  emits: { submit: (value: Book) => !!value, cancel: () => true },
  setup(props, { emit }) {
    const form = reactive({ ...props.initial })
    watch(() => props.initial, value => Object.assign(form, value), { deep: true })
    watch(() => form.status, status => {
      if (status === 'borrowed' && props.initial.status !== 'borrowed') updateBorrowedOn(form.borrowedOn)
    })
    function updateBorrowedOn(borrowedOn: string) {
      form.borrowedOn = borrowedOn
      const dueOn = initialLoanDueDate(borrowedOn)
      const renewalCount = props.initial.status === 'borrowed' ? props.initial.renewalCount ?? 0 : 0
      form.dueOn = renewalCount ? addLoanDays(dueOn, LOAN_DAYS * renewalCount) : dueOn
    }
    function submit() { emit('submit', { ...toRaw(form) }) }
    return { form, updateBorrowedOn, submit, emit, statusLabels }
  },
})
