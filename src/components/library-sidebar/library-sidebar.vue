<script lang="ts" src="./library-sidebar.ts"></script>

<template>
  <aside class="fixed inset-y-0 left-0 flex w-63 flex-col border-r border-slate-200 bg-white px-5 pt-9 pb-6 text-slate-800 max-[1100px]:w-55 max-[1100px]:px-3.5 max-[800px]:static max-[800px]:w-auto max-[800px]:border-r-0 max-[800px]:border-b max-[800px]:p-5 max-[520px]:px-3.5 max-[520px]:pt-4.5 max-[520px]:pb-3">
    <a class="flex items-center gap-2 px-2 text-lg font-bold tracking-wider max-[800px]:px-0 max-[800px]:text-xl" href="#all">
      <li-icon name="favicon" class="size-16" />
      <span>MY LITTLE LIBRARY</span>
    </a>
    <nav class="grid gap-2 mt-6 max-[800px]:mt-5 max-[800px]:flex max-[800px]:gap-1 max-[800px]:overflow-x-auto" aria-label="主要頁面">
      <a
        v-for="(item, index) in pages"
        :key="item.id"
        :href="`#${item.id}`"
        class="flex min-h-12 items-center gap-3 rounded-lg px-3 py-2.5 text-sm max-[800px]:min-h-10 max-[800px]:shrink-0 max-[800px]:gap-2 max-[800px]:py-2 max-[800px]:text-xs max-[800px]:whitespace-nowrap"
        :class="page === item.id ? 'bg-indigo-50 font-bold text-indigo-700' : 'text-slate-500 hover:bg-slate-50'"
        :aria-current="page === item.id ? 'page' : undefined"
      >
        <span class="text-xs opacity-70 max-[800px]:hidden" aria-hidden="true">
          0
          {{ index + 1 }}
        </span>
        {{ item.label }}
        <li-tag class="ml-auto justify-center" :variant="page === item.id ? 'primary' : 'secondary'">{{ counts[item.id] }}</li-tag>
      </a>
    </nav>
    <div class="mx-2.5 mt-auto mb-9 pt-17.5 text-slate-400 max-[800px]:hidden">
      <span class="text-3xl text-purple-300" aria-hidden="true">✦</span>
      <p class="my-3.5 font-[family-name:var(--font-display)] text-lg leading-relaxed">
        在書頁之間，
        <br>
        留一點時間給自己。
      </p>
      <small class="text-xs">每一本書，都是一段新的旅程。</small>
    </div>
    <div class="border-t border-slate-200 px-2.5 pt-5 text-xs text-slate-500 max-[800px]:hidden">
      <span class="mr-1.5 inline-block size-1.5 rounded-full bg-emerald-500"></span>
      {{ cloud ? '雲端館藏' : '本機資料庫' }} ·
      {{ saving ? '儲存中' : loading ? '讀取中' : fatalError ? '無法連線' : '已就緒' }}
      <small class="mt-2 block text-xs">{{ cloud ? '已儲存的資料可跨裝置讀取。其他裝置修改後，請按「重新讀取」。' : '資料保存在此瀏覽器，請定期匯出備份。' }}</small>
    </div>
  </aside>
</template>

