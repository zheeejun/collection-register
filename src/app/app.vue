<script lang="ts" src="./app.ts"></script>

<template>
  <SharedCollection
    v-if="isSharedView"
    :collection="sharedCollection"
    :error="sharedError"
  />

  <div
    v-else
    class="flex min-h-dvh bg-indigo-50 max-[800px]:flex-col"
  >
    <LibrarySidebar
      :page="page"
      :counts="counts"
      :loading="loading"
      :saving="saving"
      :fatal-error="fatalError"
      :cloud="!!userId"
    />
    <main
      class="ml-63 w-full max-w-[1650px] min-w-0 px-10 pt-4 pb-2 min-[1600px]:px-[65px] max-[1100px]:ml-55 max-[1100px]:px-6 max-[800px]:ml-0 max-[800px]:p-5 max-[520px]:px-3.5 max-[520px]:py-4.5 [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-50"
    >
      <div
        class="flex justify-between gap-4 border-b border-gray-200 pb-2 text-xs text-gray-400 max-[800px]:pb-4.5 max-[800px]:text-xs"
      >
        <li-breadcrumbs :items="['個人閱讀管理', currentPage.label]" />
        <div
          class="flex flex-wrap items-center justify-end gap-2 wrap-anywhere"
        >
          <span v-if="userId">{{ email }}</span>
          <span v-else>本機模式 · 尚未啟用跨裝置同步</span>
          <li-button
            variant="plain"
            v-if="userId"
            class="cursor-pointer py-1 text-xs tracking-wider whitespace-nowrap text-indigo-500 underline"
            :disabled="saving"
            @click="signOut"
            >登出</li-button
          >
          <time class="whitespace-nowrap" :datetime="today">
            {{ today.replaceAll("-", " / ") }}
          </time>
        </div>
      </div>

      <header
        class="flex items-center justify-between py-4 max-[520px]:flex-wrap max-[520px]:gap-2 max-[520px]:py-4.5"
      >
        <!-- Title -->
        <div class="space-y-1 flex-col">
          <div class="text-gray-400 tracking-widest text-[10px]">
            YOUR READING SPACE
          </div>
          <h2 class="text-gray-800 tracking-widest">{{ currentPage.label }}</h2>
        </div>
        <!-- Buttons -->
        <div class="flex flex-wrap items-center gap-4">
          <button
            class="cursor-pointer py-1 text-xs tracking-wide whitespace-nowrap text-indigo-500 underline"
            :disabled="loading || !!fatalError"
            @click="refreshLibrary"
          >
            重新讀取
          </button>

          <button
            class="cursor-pointer py-1 text-xs tracking-wide whitespace-nowrap text-indigo-500 underline"
            :disabled="loading || !!fatalError"
            @click="exportData"
          >
            匯出備份
          </button>
        </div>
      </header>

      <LibraryStats
        :counts="counts"
        :overdue="overdue.length"
        :soon="soon.length"
      />
      <p
        v-if="fatalError"
        class="text-xs rounded-t-lg bg-red-200 p-2 text-gray-800"
        role="alert"
      >
        {{ fatalError }}
      </p>
      <p
        v-if="error"
        class="text-xs rounded-t-lg bg-red-200 p-2 text-gray-800"
        role="alert"
      >
        {{ error }}
      </p>
      <p
        v-if="notice"
        class="text-xs rounded-t-lg bg-indigo-200/40 p-2 text-gray-800"
        role="status"
      >
        {{ notice }}
      </p>

      <!-- 是否搬移本機資料 -->
      <section
        v-if="
          userId &&
          !loading &&
          !fatalError &&
          (!hasLibraryData || importCandidate || importWarning)
        "
        class="border border-indigo-200 bg-white p-6 mb-6 rounded-xl text-gray-800"
        aria-label="將本機館藏匯入此帳號"
      >
        <p>將本機館藏匯入此帳號。</p>
        <p v-if="importCandidate">
          待匯入：{{ importCandidate.books.length }} 本圖書、{{
            importCandidate.locations.length
          }}
          個地點、{{
            importCandidate.readingList?.length ?? 0
          }}
          筆清單書籍。目標帳號：{{ email }}
        </p>
        <p v-if="importWarning" role="alert">{{ importWarning }}</p>
        <p v-if="hasLibraryData">此帳號已有館藏，無法匯入。原始資料仍保留。</p>
        <div class="flex flex-wrap items-center gap-3">
          <li-button
            variant="plain"
            v-if="importCandidate"
            class="cursor-pointer rounded-[7px] border border-transparent bg-indigo-700 px-[17px] py-2.5 text-xs leading-[1.4] whitespace-nowrap text-white hover:bg-indigo-800"
            :disabled="saving || conflict || hasLibraryData"
            @click="importLibrary"
            >確認這是我的資料，搬入此帳號</li-button
          >
          <label v-if="!hasLibraryData" class="grid gap-1 text-xs max-w-full">
            選擇 JSON 備份
            <input
              type="file"
              accept=".json,application/json"
              :disabled="saving"
              @change="selectBackup"
            />
          </label>
          <li-button
            variant="plain"
            v-if="importCandidate || importWarning"
            class="cursor-pointer rounded-[7px] border border-gray-200 bg-white px-[17px] py-2.5 text-xs leading-[1.4] whitespace-nowrap text-gray-600 hover:bg-indigo-50"
            :disabled="saving"
            @click="dismissImport"
            >暫不搬移</li-button
          >
        </div>
      </section>

      <div
        v-if="pendingDelete"
        class="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4"
        role="alert"
      >
        <p class="flex-1">
          確定刪除「
          {{ pendingDelete.label || "未命名圖書" }}
          」？
        </p>
        <li-button
          variant="plain"
          class="cursor-pointer rounded-[7px] border border-transparent bg-rose-800 px-[17px] py-2.5 text-xs leading-[1.4] whitespace-nowrap text-white"
          :disabled="saving"
          @click="confirmDelete"
          >確認刪除</li-button
        >
        <li-button
          variant="plain"
          class="cursor-pointer rounded-[7px] border border-gray-200 bg-white px-[17px] py-2.5 text-xs leading-[1.4] whitespace-nowrap text-gray-600 hover:bg-indigo-50"
          :disabled="saving"
          @click="pendingDelete = null"
          >取消</li-button
        >
      </div>

      <div v-if="editor" ref="editorFrame" class="scroll-mt-4">
        <BookForm
          v-if="editor === 'book'"
          :initial="bookForm"
          :locations="data.locations"
          :saving="saving"
          @submit="submitTransferredBook"
          @cancel="closeEditor(); cancelTransfer()"
        />
        <LocationForm
          v-else-if="editor === 'location'"
          :initial="placeForm"
          :saving="saving"
          @submit="submitPlace"
          @cancel="closeEditor"
        />
        <BookReview
          v-else
          :form="reviewForm"
          :saving="saving"
          @submit="submitReview"
          @cancel="closeEditor"
        />
      </div>
      <ReadingList
        v-if="page === 'book-wish' || page === 'purchased'"
        :key="page"
        :kind="page === 'book-wish' ? 'wish' : 'purchased'"
        :items="
          (data.readingList ?? []).filter(
            (item) =>
              item.kind === (page === 'book-wish' ? 'wish' : 'purchased'),
          )
        "
        :saving="saving"
        :disabled="loading || !!fatalError || conflict"
        :save-item="saveReadingItem"
        :delete-item="deleteReadingItem"
        :initial-item="readingDraft"
        @transfer="transferReadingItem"
        @cancel-transfer="cancelTransfer"
      />
      <RecordsPanel
        v-else
        v-model:query="query"
        v-model:location-filter="locationFilter"
        v-model:borrower-filter="borrowerFilter"
        v-model:due-filter="dueFilter"
        :page="page"
        :list-page="listPage"
        :filtered-books="filteredBooks"
        :matched-reading-items="matchedReadingItems"
        :filtered-locations="filteredLocations"
        :all-books="data.books"
        :all-locations="data.locations"
        :total="counts[page]"
        :today="today"
        :loading="loading"
        :saving="saving"
        :sharing="sharing"
        :fatal-error="fatalError"
        @add-book="editBook()"
        @add-location="editPlace()"
        @edit-book="editBook($event); scrollToEditor()"
        @edit-location="editPlace($event); scrollToEditor()"
        @borrow="prepareBorrow"
        @return="returnBook"
        @renew="renewBook"
        @review="editReview($event); scrollToEditor()"
        @reservation="setReservation"
        @share="shareBooks"
        @delete-book="requestDelete('book', $event.id, $event.title)"
        @delete-location="requestDelete('location', $event.id, $event.name)"
      />
      <footer class="text-center text-xs text-gray-400 tracking-wider pt-2">
        YOUR BOOKS, YOUR PACE.
      </footer>
    </main>
  </div>
  <ShareLinkDialog v-if="shareUrl" :url="shareUrl" @close="shareUrl = ''" />
</template>
