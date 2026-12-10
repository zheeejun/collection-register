<script setup lang="ts">
import { LiForm, LiFormField, LiTextarea } from '../../li-components'

defineProps<{ form: { title: string; rating: number; review: string }; saving: boolean }>()
const emit = defineEmits<{ submit: []; cancel: [] }>()
</script>

<template>
  <LiForm :title="`評價《${form.title}》`" label="圖書評價" submit-label="儲存評價" :saving="saving" :submit-disabled="!form.rating" @submit="emit('submit')" @cancel="emit('cancel')">
    <fieldset class="full-width">
      <legend class="mb-2 text-sm">星級評分</legend>
      <div class="flex flex-wrap gap-3">
        <label v-for="star in 5" :key="star" class="flex cursor-pointer items-center gap-1 text-sm">
          <input v-model.number="form.rating" type="radio" name="book-rating" :value="star" required />
          {{ star }} 顆星
        </label>
      </div>
    </fieldset>
    <LiFormField label="閱讀心得" class="full-width">
      <LiTextarea v-model="form.review" maxlength="2000" rows="4" placeholder="寫下你的閱讀心得（選填）" />
    </LiFormField>
  </LiForm>
</template>
