<script setup lang="ts">
import type { Book } from '../../library'

defineProps<{ status: Book['status'] }>()
</script>

<template>
  <span
    class="grid h-12 w-9 shrink-0 place-items-center rounded-[3px_6px_6px_3px] border-l-4 font-semibold font-[family-name:poppins] text-xl"
    :class="status === 'borrowed' ? 'border-[#a7c0b5] bg-[#e6eeea] text-[#7f9e90]' : status === 'reserved' ? 'border-[#d2bb9b] bg-[#f4eadd] text-[#b19979]' : 'border-[#c4bdd9] bg-[#e9e7f1] text-[#9488b4]'"
    aria-hidden="true"
  >B</span>
</template>
