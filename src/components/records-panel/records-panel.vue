<script lang="ts" src="./records-panel.ts"></script>

<template>
  <section class="page-section" :aria-label="currentPage.label">
    <div
      class="flex items-center justify-between gap-4.5 p-6 [@media(max-width:520px)]:gap-2 [@media(max-width:520px)]:px-4 [@media(max-width:520px)]:py-4.5"
    >
      <div>
        <h2
          class="flex items-center gap-2.5 font-[650] [@media(max-width:520px)]:text-3.5"
        >
          {{
            page === "locations"
              ? "館藏地點資料庫"
              : page === "reserved"
                ? "我的預約清單"
                : page === "borrowed"
                  ? "我的借閱清單"
                  : page === "read"
                    ? "已閱讀清單"
                    : "我的圖書清單"
          }}
          <span class="rounded-sm bg-indigo-50 px-2 text-xs text-indigo-700">{{
            total
          }}</span>
        </h2>
        <p class="mt-1 text-xs text-gray-500 [@media(max-width:520px)]:text-xs">
          {{
            page === "locations"
              ? "新增的地點會保存至資料庫，供所有圖書選用。"
              : page === "borrowed"
                ? "依到期日排序，最先到期的圖書排在前面。"
                : "整理每一本書，也整理下一段閱讀時光。"
          }}
        </p>
      </div>
      <div
        class="flex justify-between gap-4 px-6 py-4 text-xs [@media(max-width:520px)]:px-4"
      >
        <button
          class="text-gray-800 cursor-pointer underline"
          v-if="page !== 'locations'"
          :disabled="
            loading || sharing || !filteredBooks.length || !!fatalError
          "
          @click="emit('share')"
        >
          {{ sharing ? "產生連結中…" : "分享目前清單" }}
        </button>
        <li-button
          appearance="outlined"
          size="sm"
          variant="primary"
          :disabled="loading || saving || !!fatalError"
          @click="
            page === 'locations' ? emit('add-location') : emit('add-book')
          "
        >
          ＋
          {{
            page === "locations"
              ? "新增地點"
              : page === "reserved"
                ? "新增預約"
                : page === "borrowed"
                  ? "新增借書"
                  : "新增圖書"
          }}
        </li-button>
      </div>
    </div>
    <!-- 篩選列表 -->
    <div
      class="flex flex-wrap gap-3 px-6 pb-5 [@media(max-width:520px)]:gap-2 [@media(max-width:520px)]:px-4 [@media(max-width:520px)]:pb-4"
    >
      <label
        class="relative flex max-w-[320px] flex-[1_1_160px] items-center [@media(max-width:520px)]:max-w-none [@media(max-width:520px)]:basis-full"
      >
        <LiInput
          v-model="query"
          type="search"
          :aria-label="
            page === 'locations' ? '搜尋館藏地點' : '搜尋所有清單的圖書'
          "
          :placeholder="
            page === 'locations'
              ? '搜尋地點或所有圖書…'
              : '搜尋所有清單的書名、作者或索書號…'
          "
        />
      </label>
      <div
        v-if="page === 'available'"
        class="max-w-55 min-w-0 [@media(max-width:520px)]:max-w-none [@media(max-width:520px)]:flex-[1_1_120px]"
      >
        <LiSelect
          v-model="locationFilter"
          class="pe-8"
          aria-label="篩選館藏地點"
        >
          <option value="">所有館藏地點</option>
          <option
            v-for="place in allLocations"
            :key="place.id"
            :value="place.id"
          >
            {{ place.name }}
          </option>
        </LiSelect>
      </div>
      <div
        v-if="page !== 'locations'"
        class="max-w-55 min-w-0 [@media(max-width:520px)]:max-w-none [@media(max-width:520px)]:flex-[1_1_120px]"
      >
        <LiSelect v-model="borrowerFilter" class="pe-8" aria-label="篩選借閱人">
          <option value="">所有借閱人</option>
          <option v-for="name in borrowers" :key="name" :value="name">
            {{ name }}
          </option>
        </LiSelect>
      </div>
      <div
        v-if="page === 'borrowed'"
        class="max-w-55 min-w-0 [@media(max-width:520px)]:max-w-none [@media(max-width:520px)]:flex-[1_1_120px]"
      >
        <LiSelect v-model="dueFilter" class="pe-8" aria-label="篩選到期狀態">
          <option value="all">所有到期狀態</option>
          <option value="overdue">已逾期</option>
          <option value="soon">三天內到期</option>
        </LiSelect>
      </div>
    </div>
    <!-- 篩選結果 -->
    <p
      v-if="
        !loading &&
        !fatalError &&
        (query.trim() ||
          (page !== 'locations' &&
            (locationFilter ||
              borrowerFilter ||
              (page === 'borrowed' && dueFilter !== 'all'))))
      "
      class="px-6 pb-4 text-xs [@media(max-width:520px)]:px-4"
      aria-live="polite"
    >
      <li-tag variant="primary">篩選結果：{{ resultCount }} 筆</li-tag>
    </p>

    <div
      v-if="loading"
      class="border-y border-gray-100 px-5 pt-14 pb-16 text-center [@media(max-width:520px)]:px-4 [@media(max-width:520px)]:py-10"
      role="status"
    >
      正在讀取圖書資料庫…
    </div>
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
        <div
          v-else-if="!showBooks && !matchedReadingItems.length"
          class="border-y border-gray-100 px-5 pt-14 pb-16 text-center [@media(max-width:520px)]:px-4 [@media(max-width:520px)]:py-10"
        >
          <span
            class="mb-3 inline-grid h-16 w-[65px] place-items-center rounded-xl bg-violet-50 font-[serif] text-4xl text-violet-400"
            aria-hidden="true"
            >⌂</span
          >
          <h3
            class="my-2.5 text-base font-medium [@media(max-width:520px)]:text-[15px]"
          >
            {{ query ? "找不到符合的地點" : "為你的圖書，建立第一個地點" }}
          </h3>
          <p class="mb-6 text-xs text-slate-500">
            {{
              query
                ? "試試其他關鍵字。"
                : "新增分館、樓層與書架位置，下次就能快速找到書。"
            }}
          </p>
          <li-button
            v-if="!query"
            variant="plain"
            class="cursor-pointer rounded-md border border-slate-200 bg-white px-4 py-2.5 text-xs leading-[1.4] whitespace-nowrap text-slate-600 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
            @click="emit('add-location')"
            >+ 新增館藏地點</li-button
          >
        </div>
      </template>
      <BookTable
        v-if="showBooks"
        :books="filteredBooks"
        :locations="allLocations"
        :page="listPage"
        :today="today"
        :saving="saving"
        @borrow="emit('borrow', $event)"
        @return="emit('return', $event)"
        @renew="emit('renew', $event)"
        @review="emit('review', $event)"
        @reservation="emit('reservation', $event)"
        @edit="emit('edit-book', $event)"
        @delete="emit('delete-book', $event)"
      />
      <template v-else-if="page !== 'locations' && !matchedReadingItems.length">
        <div
          class="border-y border-slate-100 px-5 pt-14 pb-16 text-center [@media(max-width:520px)]:px-4 [@media(max-width:520px)]:py-10"
        >
          <div class="flex justify-center">
            <li-icon name="favicon" class="size-16" />
            <div class="flex-col">
              <div class="my-2 text-base font-medium text-left">
                {{
                  hasBookFilters
                    ? "沒有符合條件的圖書"
                    : page === "reserved"
                      ? "下一本想讀的書，從這裡開始"
                      : page === "borrowed"
                        ? "目前沒有借閱中的圖書"
                        : page === "read"
                          ? "目前沒有已歸還的圖書"
                          : "把第一本書，放進閱讀清單"
                }}
              </div>
              <p class="text-xs text-gray-400 text-left">
                {{
                  hasBookFilters
                    ? "調整搜尋或篩選條件，再試一次。"
                    : "新增圖書，記錄館藏地點與閱讀狀態。"
                }}
              </p>
            </div>
          </div>

          <li-button
            appearance="outlined"
            size="sm"
            class="mt-4"
            variant="primary"
            v-if="!hasBookFilters"
            @click="emit('add-book')"
          >
            ＋
            {{
              page === "reserved"
                ? "新增預約"
                : page === "borrowed"
                  ? "新增借書"
                  : "新增圖書"
            }}
          </li-button>
        </div>
      </template>
      <ul
        v-if="matchedReadingItems.length"
        class="divide-y divide-gray-100 border-t border-gray-100 px-6"
        aria-label="願望清單與已購書籍的搜尋結果"
      >
        <li
          v-for="item in matchedReadingItems"
          :key="item.id"
          class="flex items-center justify-between gap-3 py-4"
        >
          <div class="min-w-0 wrap-anywhere">
            <strong class="text-sm font-semibold text-gray-800">{{
              item.title
            }}</strong>
            <p class="mt-1 text-xs text-gray-500">
              {{ item.author || "未填寫作者" }}
            </p>
            <p
              v-if="item.notes"
              class="mt-1 text-xs whitespace-pre-wrap text-gray-500"
            >
              {{ item.notes }}
            </p>
          </div>
          <a
            class="shrink-0 text-xs text-indigo-700 underline"
            :href="item.kind === 'wish' ? '#book-wish' : '#purchased'"
            >{{ item.kind === "wish" ? "書籍願望清單" : "已購書籍" }}</a
          >
        </li>
      </ul>
    </template>
  </section>
</template>
