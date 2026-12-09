<script lang="ts" src="./book-table.ts"></script>

<template>
  <div class="overflow-x-auto">
    <table
      class="w-full min-w-[740px] border-collapse text-left text-indigo-900"
    >
      <thead>
        <tr>
          <th scope="col">圖書資訊</th>
          <th scope="col">實際館藏地點</th>
          <th scope="col">
            {{
              page === "reserved"
                ? "預約日期"
                : page === "borrowed"
                  ? "借書日 → 到期日"
                  : "閱讀狀態"
            }}
          </th>
          <th scope="col">操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="book in books" :key="book.id">
          <td>
            <div class="flex items-center gap-3.5">
              <span class="book-spine" :class="book.status" aria-hidden="true"
                >B</span
              >
              <div class="min-w-0">
                <strong class="text-sm font-semibold wrap-anywhere">{{
                  book.title || "未命名圖書"
                }}</strong>
                <p class="table-muted">
                  {{ book.author || "未填寫作者" }}
                  <span v-if="book.sn">
                    ·
                    {{ book.sn }}
                  </span>
                </p>
                <p
                  v-if="book.notes"
                  class="table-muted max-w-[420px] wrap-anywhere whitespace-pre-wrap"
                >
                  {{ book.notes }}
                </p>
              </div>
            </div>
          </td>
          <td>
            <span class="wrap-anywhere">{{
              locationName(book.locationId)
            }}</span>
            <p class="table-muted">{{ locationDetail(book.locationId) }}</p>
          </td>
          <td>
            <template v-if="page === 'borrowed'">
              <p class="mb-2 text-xs text-gray-500">
                {{ book.borrowedOn }}
                →
                <br />
                <strong class="text-xs font-medium text-indigo-900">{{
                  book.dueOn
                }}</strong>
              </p>
              <span
                class="status-pill"
                :class="{
                  overdue: daysUntil(book.dueOn, today) < 0,
                  soon:
                    daysUntil(book.dueOn, today) >= 0 &&
                    daysUntil(book.dueOn, today) <= 3,
                }"
              >
                {{ dueLabel(book.dueOn, today) }}
              </span>
            </template>
            <template v-else-if="page === 'reserved'">
              <span class="mb-[5px] inline-block text-[11px] tabular-nums">{{
                book.reservedOn || "未設定"
              }}</span>
              <br />
              <span class="status-pill reserved">已預約</span>
            </template>
            <span v-else class="status-pill" :class="book.status">{{
              statusLabels[book.status]
            }}</span>
          </td>
          <td>
            <div class="flex flex-wrap gap-x-3 gap-y-1.5">
              <li-button
                v-if="book.status !== 'borrowed'"
                variant="primary"
                size="sm"
                :disabled="saving"
                @click="emit('borrow', book)"
              >
                借出
              </li-button>
              <template v-else>
                <LiCheckbox
                  class="relative gap-1.5! whitespace-nowrap [&>input]:shrink-0 [&>input]:appearance-none [&>input]:rounded-sm [&>input]:border [&>input]:border-gray-400 [&>input]:bg-white [&>input:checked]:border-indigo-700 [&>input:checked]:bg-indigo-700 forced-colors:[&>input]:appearance-auto"
                  :model-value="!!book.hasReservation"
                  :disabled="saving"
                  :aria-label="`${book.title} 有人預約`"
                  @change="changeReservation(book, $event)"
                >
                  <span
                    aria-hidden="true"
                    class="pointer-events-none invisible absolute start-0 top-1/2 w-4 -translate-y-1/2 text-center text-xs leading-none font-bold text-white [input:checked+&]:visible forced-colors:hidden"
                    >✓</span
                  >
                  有人預約
                </LiCheckbox>
                <li-button
                  size="sm"
                  :disabled="saving || !!renewalBlockReason(book)"
                  :title="renewalBlockReason(book) || '從原到期日延長 28 天'"
                  @click="emit('renew', book)"
                  >續借</li-button
                >
                <li-button
                  size="sm"
                  :disabled="saving"
                  @click="emit('return', book)"
                  >已歸還</li-button
                >
              </template>
              <li-button
                size="sm"
                :disabled="saving"
                @click="emit('edit', book)"
                >編輯</li-button
              >
              <li-button
                variant="quiet"
                size="sm"
                :disabled="saving"
                :aria-label="`刪除 ${book.title}`"
                @click="emit('delete', book)"
              >
                刪除
              </li-button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
@reference "../../styles/theme.css";

th {
  @apply border-y border-[#e5e7f0] bg-[#fafafd] px-5 py-[13px] text-[11px] font-medium text-[#6d7288];
}

td {
  @apply border-b border-[#eff0f5] px-5 py-[21px] align-middle text-[12px];
}

th:first-child,
td:first-child {
  @apply w-[36%] pl-6;
}

.table-muted {
  @apply mt-[5px] text-[10px] text-[#6d7288];
}

.book-spine {
  @apply grid h-[49px] w-[37px] shrink-0 place-items-center rounded-[3px_6px_6px_3px];
  @apply border-l-4 border-[#c4bdd9] bg-[#e9e7f1] font-[family-name:serif] text-[20px] text-[#9488b4];
}

.book-spine.borrowed {
  @apply border-[#a7c0b5] bg-[#e6eeea] text-[#7f9e90];
}

.book-spine.reserved {
  @apply border-[#d2bb9b] bg-[#f4eadd] text-[#b19979];
}

.status-pill {
  @apply inline-block rounded-sm bg-[#edf2ef] px-[9px] py-[3px] text-[10px] whitespace-nowrap text-[#4e7a64];
}

.status-pill.reserved {
  @apply bg-[#faf1de] text-[#947237];
}

.status-pill.borrowed {
  @apply bg-[#eeebf6] text-[#665397];
}

.status-pill.returned {
  @apply bg-[#f0f1f4] text-[#6b7280];
}

.status-pill.overdue {
  @apply bg-[#fcecef] text-[#af4252];
}

.status-pill.soon {
  @apply bg-[#fff2d8] text-[#986e27];
}

</style>
