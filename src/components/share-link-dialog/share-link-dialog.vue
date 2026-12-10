<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { LiButton, LiInput } from '../../li-components'

const props = defineProps<{ url: string }>()
const emit = defineEmits<{ (event: 'close'): void }>()
const dialog = ref<HTMLDialogElement | null>(null)
const input = ref<InstanceType<typeof LiInput> | null>(null)
const inputEl = computed<HTMLInputElement | undefined>(() => input.value?.$el)
const message = ref('')

onMounted(() => {
  dialog.value?.showModal()
  inputEl.value?.select()
})

async function copy() {
  try {
    await navigator.clipboard.writeText(props.url)
    message.value = '已複製分享網址'
  } catch {
    inputEl.value?.focus()
    inputEl.value?.select()
    message.value = '請按 Ctrl / ⌘ + C 複製網址'
  }
}
</script>

<template>
  <dialog ref="dialog" aria-labelledby="share-title" class="fixed inset-0 m-auto w-[min(90vw,36rem)] space-y-4 rounded-xl border border-[color:light-dark(#ccd5d1,#2a3937)] bg-[light-dark(#fafbfa,#162120)] p-4 text-[color:light-dark(#16211f,#e7efed)] shadow-[0_12px_30px_-10px_light-dark(#16211f59,#000b)] backdrop:bg-black/40" @close="emit('close')">
    <h2 id="share-title" class="text-lg font-semibold">館藏分享網址</h2>

    <label for="share-url" class="block text-sm">公開網址</label>
    <LiInput id="share-url" ref="input" :model-value="url" readonly @focus="inputEl?.select()" />
    <p v-if="message" role="status" class="text-sm text-[color:light-dark(#4338ca,#818cf8)]">{{ message }}</p>
        <p class="text-xs text-[color:light-dark(#586763,#98a9a5)]">任何取得連結的人都能查看這次匯出的資料。之後修改館藏不會同步到此連結。</p>
    <div class="flex flex-wrap items-center gap-3">
      <li-button variant="primary" @click="copy">複製網址</li-button>
      <a :href="url" target="_blank" rel="noopener noreferrer" class="text-sm text-[color:light-dark(#4338ca,#818cf8)] underline">開啟分享頁</a>
      <li-button class="ml-auto" @click="dialog?.close()">關閉</li-button>
    </div>
  </dialog>
</template>
