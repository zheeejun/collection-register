<script lang="ts" src="./book-table.ts"></script>

<template>
  <div
    class="overflow-x-auto"
    :class="dragging ? 'cursor-grabbing select-none' : canDrag && 'cursor-grab'"
    @pointerenter="checkOverflow"
    @pointerdown="startDrag"
    @pointermove="drag"
    @lostpointercapture="dragging = false"
  >
    <table
      class="w-full min-w-[740px] border-collapse text-left text-gray-800 [&_th]:border-y [&_th]:border-[#e5e7f0] [&_th]:bg-[#fafafd] [&_th]:px-5 [&_th]:py-[13px] [&_th]:text-xs [&_th]:font-medium [&_th]:text-[#6d7288] [&_td]:border-b [&_td]:border-[#eff0f5] [&_td]:px-5 [&_td]:py-[21px] [&_td]:align-middle [&_td]:text-[12px] [&_th:first-child]:w-[36%] [&_th:first-child]:pl-6 [&_td:first-child]:w-[36%] [&_td:first-child]:pl-6"
    >
      <thead>
        <tr>
          <th scope="col">圖書資訊</th>
          <th scope="col">
            {{
              page === "reserved"
                ? "預約日期"
                : page === "borrowed"
                  ? "借書日 → 到期日"
                  : "狀態"
            }}
          </th>
          <th scope="col">操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="book in books" :key="book.id">
          <td>
            <div class="flex items-center gap-3.5">
              <BookSpine :status="book.status" />
              <div class="min-w-0">
                <strong class="text-sm font-semibold wrap-anywhere">{{
                  book.title || "未命名圖書"
                }}</strong>
                <p class="mt-1 text-xs text-gray-500">
                  {{ normalizeBorrower(book.author) || "未填寫作者" }}
                  <span v-if="book.sn">
                    ·
                    {{ book.sn }}
                  </span>
                </p>
                <p class="mt-1 text-xs text-gray-500 wrap-anywhere">
                  {{ locationName(book.locationId) }}
                  {{ locationDetail(book.locationId) }}
                </p>
                <p
                  v-if="book.notes"
                  class="mt-1 max-w-[420px] text-xs text-gray-500 wrap-anywhere whitespace-pre-wrap"
                >
                  {{ book.notes }}
                </p>
                <p
                  v-if="book.rating"
                  class="mt-1 text-xs text-amber-700"
                  :aria-label="`${book.rating} 顆星，滿分 5 顆星`"
                >
                  {{ "★".repeat(book.rating) }}{{ "☆".repeat(5 - book.rating) }}
                </p>
                <p
                  v-if="book.review"
                  class="mt-1 max-w-[420px] whitespace-pre-wrap wrap-anywhere text-xs text-gray-500"
                >
                  {{ book.review }}
                </p>
              </div>
            </div>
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
              <li-tag
                class="whitespace-nowrap"
                :variant="
                  daysUntil(book.dueOn, today) < 0
                    ? 'danger'
                    : daysUntil(book.dueOn, today) >= 0 &&
                        daysUntil(book.dueOn, today) <= 3
                      ? 'warn'
                      : 'success'
                "
              >
                {{ dueLabel(book.dueOn, today) }}
              </li-tag>
            </template>
            <template v-else-if="page === 'reserved'">
              <span class="mb-1 inline-block text-xs tabular-nums">{{
                book.reservedOn || "未設定"
              }}</span>
              <br />
              <li-tag variant="warn" class="whitespace-nowrap">已預約</li-tag>
            </template>
            <li-tag
              v-else
              class="whitespace-nowrap"
              :variant="
                book.status === 'reserved'
                  ? 'warn'
                  : book.status === 'borrowed'
                    ? 'primary'
                    : book.status === 'returned'
                      ? 'secondary'
                      : 'success'
              "
              >{{ statusLabels[book.status] }}</li-tag
            >
          </td>
          <td>
            <div class="flex flex-wrap gap-x-3 gap-y-1.5">
              <li-button
                v-if="book.status === 'returned'"
                variant="primary"
                size="sm"
                :disabled="saving"
                @click="emit('review', book)"
                >評價</li-button
              >
              <li-button
                v-else-if="book.status !== 'borrowed'"
                variant="primary"
                size="sm"
                :disabled="saving"
                @click="emit('borrow', book)"
              >
                借出
              </li-button>
              <template v-else>
                <LiCheckbox
                  class="cursor-pointer relative gap-1.5! whitespace-nowrap [&>input]:shrink-0 [&>input]:appearance-none [&>input]:rounded-sm [&>input]:border [&>input]:border-gray-400 [&>input]:bg-white [&>input:checked]:border-indigo-700 [&>input:checked]:bg-indigo-700 forced-colors:[&>input]:appearance-auto"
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
                  appearance="outlined"
                  v-if="!book.hasReservation"
                  size="sm"
                  :disabled="saving || !!renewalBlockReason(book)"
                  :title="renewalBlockReason(book) || '從原到期日延長 28 天'"
                  @click="emit('renew', book)"
                  >已續借</li-button
                >
                <a
                  v-if="
                    !book.hasReservation &&
                    daysUntil(book.dueOn, today) >= 0 &&
                    daysUntil(book.dueOn, today) <= 3
                  "
                  href="https://webpac.klccab.gov.tw/webpac/search.cfm"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center rounded-md border border-indigo-300 p-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                  >線上續借</a
                >

                <li-button
                  size="sm"
                  variant="success"
                  appearance="outlined"
                  :disabled="saving"
                  @click="emit('return', book)"
                  >已歸還</li-button
                >
              </template>
              <li-button
                appearance="outlined"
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
