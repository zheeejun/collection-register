<script lang="ts" src="./records-panel.ts"></script>

<template>
  <section class="overflow-hidden rounded-[11px] border border-slate-200 bg-white text-slate-800" :aria-label="currentPage.label">
    <div class="flex items-center justify-between gap-[18px] p-6 [@media(max-width:520px)]:gap-2 [@media(max-width:520px)]:px-[15px] [@media(max-width:520px)]:py-[18px]">
      <div>
        <h2 class="flex items-center gap-2.5 text-[16px] font-[650] [@media(max-width:520px)]:text-[14px]">
          {{ page === 'locations' ? '館藏地點資料庫' : page === 'reserved' ? '我的預約清單' : page === 'borrowed' ? '我的借閱清單' : '我的圖書清單' }}
          <span class="rounded-sm bg-indigo-50 px-[7px] text-[11px] text-indigo-700">{{ total }}</span>
        </h2>
        <p class="mt-[5px] text-[11px] text-slate-500 [@media(max-width:520px)]:text-[10px]">
          {{ page === 'locations' ? '新增的地點會保存至資料庫，供所有圖書選用。' : page === 'borrowed' ? '依到期日排序，最先到期的圖書排在前面。' : '整理每一本書，也整理下一段閱讀時光。' }}
        </p>
      </div>
      <li-button variant="plain"
        class="cursor-pointer rounded-[7px] border border-transparent bg-indigo-700 px-[17px] py-2.5 text-[12px] leading-[1.4] whitespace-nowrap text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50 [@media(max-width:520px)]:px-[11px] [@media(max-width:520px)]:py-[9px]"
        :disabled="loading || saving || !!fatalError"
        @click="page === 'locations' ? emit('add-location') : emit('add-book')"
      >
        ＋
        {{ page === 'locations' ? '新增地點' : page === 'reserved' ? '新增預約' : page === 'borrowed' ? '新增借書' : '新增圖書' }}
      </li-button>
    </div>
    <div class="flex gap-3 px-6 pb-5 [@media(max-width:520px)]:flex-wrap [@media(max-width:520px)]:gap-2 [@media(max-width:520px)]:px-[15px] [@media(max-width:520px)]:pb-4">
      <label class="relative flex max-w-[430px] flex-1 items-center [@media(max-width:520px)]:max-w-none [@media(max-width:520px)]:basis-full">
        <span class="absolute left-3 text-[23px] text-slate-400" aria-hidden="true">⌕</span>
        <input
          v-model="query"
          class="min-h-10 w-full min-w-0 rounded-md border border-slate-200 bg-slate-50 py-[9px] pr-[11px] pl-9 text-slate-800 placeholder:text-[12px] placeholder:text-slate-400"
          type="search"
          :aria-label="page === 'locations' ? '搜尋館藏地點' : '搜尋圖書'"
          :placeholder="page === 'locations' ? '搜尋地點、地址或書架…' : '搜尋書名、作者或索書號…'"
        >
      </label>
      <select
        v-if="page !== 'locations'"
        v-model="locationFilter"
        class="min-h-10 max-w-[230px] min-w-0 rounded-md border border-slate-200 bg-white px-[11px] py-[9px] text-[12px] text-slate-800 [@media(max-width:520px)]:max-w-none [@media(max-width:520px)]:flex-1"
        aria-label="篩選館藏地點"
      >
        <option value="">所有館藏地點</option>
        <option v-for="place in allLocations" :key="place.id" :value="place.id">{{ place.name }}</option>
      </select>
      <select
        v-if="page === 'borrowed'"
        v-model="dueFilter"
        class="min-h-10 max-w-[230px] min-w-0 rounded-md border border-slate-200 bg-white px-[11px] py-[9px] text-[12px] text-slate-800 [@media(max-width:520px)]:max-w-none [@media(max-width:520px)]:flex-1"
        aria-label="篩選到期狀態"
      >
        <option value="all">所有到期狀態</option>
        <option value="overdue">已逾期</option>
        <option value="soon">三天內到期</option>
      </select>
    </div>
    <div v-if="loading" class="border-y border-slate-100 px-5 pt-[58px] pb-[66px] text-center [@media(max-width:520px)]:px-[15px] [@media(max-width:520px)]:py-10" role="status">正在讀取圖書資料庫…</div>
    <template v-else-if="!fatalError">
      <template v-if="page === 'locations'">
        <LocationList
          v-if="filteredLocations.length"
          :locations="filteredLocations"
          :books="allBooks"
          :saving="saving"
          @edit="emit('edit-location', $event)"
          @delete="emit('delete-location', $event)"
        />
        <div v-else class="border-y border-slate-100 px-5 pt-[58px] pb-[66px] text-center [@media(max-width:520px)]:px-[15px] [@media(max-width:520px)]:py-10">
          <span class="mb-3 inline-grid h-[70px] w-[65px] place-items-center rounded-[15px] bg-violet-50 font-[serif] text-[37px] text-violet-400" aria-hidden="true">⌂</span>
          <h3 class="my-2.5 text-[16px] font-medium [@media(max-width:520px)]:text-[15px]">{{ query ? '找不到符合的地點' : '為你的圖書，建立第一個地點' }}</h3>
          <p class="mb-[23px] text-[12px] text-slate-500">{{ query ? '試試其他關鍵字。' : '新增分館、樓層與書架位置，下次就能快速找到書。' }}</p>
          <li-button
            v-if="!query"
            variant="plain"
            class="cursor-pointer rounded-[7px] border border-slate-200 bg-white px-[17px] py-2.5 text-[12px] leading-[1.4] whitespace-nowrap text-slate-600 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
            @click="emit('add-location')"
          >＋ 新增館藏地點</li-button>
        </div>
      </template>
      <template v-else>
        <BookTable
          v-if="filteredBooks.length"
          :books="filteredBooks"
          :locations="allLocations"
          :page="page"
          :today="today"
          :saving="saving"
          @borrow="emit('borrow', $event)"
          @return="emit('return', $event)"
          @renew="emit('renew', $event)"
          @reservation="emit('reservation', $event)"
          @edit="emit('edit-book', $event)"
          @delete="emit('delete-book', $event)"
        />
        <div v-else class="border-y border-slate-100 px-5 pt-[58px] pb-[66px] text-center [@media(max-width:520px)]:px-[15px] [@media(max-width:520px)]:py-10">
          <span class="mb-3 inline-grid h-[70px] w-[65px] place-items-center rounded-[15px] bg-violet-50 font-[serif] text-[37px] text-violet-400" aria-hidden="true">冊</span>
          <h3 class="my-2.5 text-[16px] font-medium [@media(max-width:520px)]:text-[15px]">
            {{ query || locationFilter || dueFilter !== 'all' ? '沒有符合條件的圖書' : page === 'reserved' ? '下一本想讀的書，從這裡開始' : page === 'borrowed' ? '目前沒有借閱中的圖書' : '把第一本書，放進閱讀清單' }}
          </h3>
          <p class="mb-[23px] text-[12px] text-slate-500">
            {{ query || locationFilter || dueFilter !== 'all' ? '調整搜尋或篩選條件，再試一次。' : '新增圖書，記錄館藏地點與閱讀狀態。' }}
          </p>
          <li-button variant="plain"
            v-if="!query && !locationFilter && dueFilter === 'all'"
            class="cursor-pointer rounded-[7px] border border-slate-200 bg-white px-[17px] py-2.5 text-[12px] leading-[1.4] whitespace-nowrap text-slate-600 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
            @click="emit('add-book')"
          >
            ＋
            {{ page === 'reserved' ? '新增預約' : page === 'borrowed' ? '新增借書' : '新增圖書' }}
          </li-button>
        </div>
      </template>
    </template>
    <footer class="flex justify-between gap-2.5 px-6 py-[15px] text-[10px] text-slate-400 [@media(max-width:520px)]:px-[15px]">
      <span>
        {{ page === 'locations' ? filteredLocations.length : filteredBooks.length }}
        筆顯示結果
      </span>
      <li-button variant="plain"
        v-if="page !== 'locations'"
        class="cursor-pointer border-0 bg-transparent px-0 py-1 text-[11px] whitespace-nowrap text-indigo-700 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="loading || sharing || !filteredBooks.length || !!fatalError"
        @click="emit('share')"
      >
        {{ sharing ? '產生連結中…' : '分享目前清單 ↗' }}
      </li-button>
      <span>一點整理，讓閱讀更自在。</span>
    </footer>
  </section>
</template>
