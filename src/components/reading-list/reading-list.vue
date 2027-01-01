<script lang="ts" src="./reading-list.ts"></script>

<template>
  <LiForm
    v-if="draft"
    ref="editorForm"
    class="scroll-mt-4"
    :title="draft.id ? '編輯書籍' : '新增書籍'"
    label="書籍資料"
    submit-label="儲存"
    :saving="saving"
    :submit-disabled="disabled"
    @submit="save"
    @cancel="draft = null; emit('cancelTransfer')"
  >
    <LiFormField label="書名" required>
      <LiInput v-model="draft.title" name="title" required maxlength="300" :aria-describedby="similarTitles.length ? 'similar-reading-titles' : undefined" />
      <div v-if="similarTitles.length" id="similar-reading-titles" class="mt-2 rounded-md bg-indigo-50 px-3 py-2 text-sm text-indigo-700" aria-live="polite">
        <p class="font-medium">清單中相似的書名：</p>
        <ul class="mt-1 list-inside list-disc">
          <li v-for="similarTitle in similarTitles" :key="similarTitle"><button type="button" class="cursor-pointer underline hover:text-indigo-900" @click="showSimilarTitle(similarTitle)">{{ similarTitle }}</button></li>
        </ul>
      </div>
    </LiFormField>
    <LiFormField label="作者">
      <LiInput v-model="draft.author" maxlength="300" />
    </LiFormField>
    <fieldset v-if="kind === 'purchased'" class="text-sm">
      <legend>書籍格式</legend>
      <div class="mt-1.5 flex flex-wrap items-center gap-4">
        <LiRadioButton class="scheme-light" v-model="draft.format" name="reading-book-format" value="print" :label="formats.print" />
        <LiRadioButton class="scheme-light" v-model="draft.format" name="reading-book-format" value="ebook" :label="formats.ebook" />
      </div>
    </fieldset>
    <LiFormField v-if="kind === 'purchased' && draft.format === 'ebook'" label="電子書平台">
      <LiSelect v-model="draft.ebookPlatform" aria-label="電子書平台">
        <option value="">未指定</option>
        <option v-for="(label, platform) in ebookPlatformLabels" :key="platform" :value="platform">{{ label }}</option>
      </LiSelect>
    </LiFormField>
    <LiFormField v-if="kind === 'purchased'" label="購買日期">
      <LiInput v-model="draft.purchasedOn" type="date" max="9999-12-31" />
    </LiFormField>
    <LiFormField v-if="kind === 'purchased'" label="購買金額">
      <LiInput
        :model-value="draft.purchaseAmount?.toString()"
        type="number"
        min="0"
        step="any"
        @update:model-value="draft.purchaseAmount = $event === '' ? undefined : Number($event)"
      />
    </LiFormField>
    <LiFormField label="備註" class="full-width">
      <LiTextarea v-model="draft.notes" maxlength="2000" rows="2" />
    </LiFormField>
  </LiForm>
  <section class="rounded-xl border border-gray-200 bg-white p-6" :aria-label="title">
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-base font-semibold text-gray-800">{{ title }} <span class="text-sm text-gray-500">{{ items.length }}</span></h2>
      <LiButton variant="primary" :disabled="disabled || saving" @click="edit()">新增書籍</LiButton>
    </div>
    <div class="mt-4 flex items-center gap-2 text-sm text-gray-600">
      書籍格式
      <LiSelect v-model="formatFilter" aria-label="書籍格式">
        <option value="all">全部</option>
        <option value="ebook">電子書</option>
        <option value="print">紙本書</option>
      </LiSelect>
    </div>

    <p v-if="!items.length" class="mt-6 text-sm text-gray-500">目前沒有書籍，新增一本開始記錄。</p>
    <p v-else-if="!filteredItems.length" class="mt-6 text-sm text-gray-500">沒有符合篩選條件的書籍。</p>

    <div
      v-else
      class="mt-4 overflow-x-auto"
      :class="dragging ? 'cursor-grabbing select-none' : canDrag && 'cursor-grab'"
      @pointerenter="checkOverflow"
      @pointerdown="startDrag"
      @pointermove="drag"
      @lostpointercapture="dragging = false"
    >
      <table class="book-list-table" :aria-label="title">
        <thead>
          <tr>
            <th scope="col">書名</th>
            <th scope="col">作者</th>
            <th v-if="kind === 'wish'" scope="col">狀態</th>
            <th v-if="kind === 'purchased'" scope="col" :aria-sort="purchaseDateSort" class="whitespace-nowrap">
              <LiButton
                variant="plain"
                class="inline-flex cursor-pointer items-center gap-1 hover:text-indigo-700"
                :aria-label="purchaseDateSort === 'ascending' ? '購買日期：由新到舊排序' : '購買日期：由舊到新排序'"
                @click="togglePurchaseDateSort"
              >
                購買日期
                <span aria-hidden="true">{{ purchaseDateSort === 'ascending' ? '↑' : purchaseDateSort === 'descending' ? '↓' : '↕' }}</span>
              </LiButton>
            </th>
            <th v-if="kind === 'purchased'" scope="col" class="whitespace-nowrap">購買金額</th>
            <th scope="col">操作</th>
            <th scope="col">備註</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredItems" :id="`reading-item-${item.id}`" :key="item.id" tabindex="-1">
            <td>
              <div class="flex items-center gap-2">
                <template v-if="item.format">
                  <LiIcon :name="item.format === 'print' ? 'book-open' : 'window'" class="size-4 shrink-0 text-indigo-500" aria-hidden="true" />
                  <span class="sr-only">{{ formats[item.format] }}：</span>
                </template>
                <strong class="text-sm font-semibold wrap-anywhere">{{ item.title }}</strong>
              </div>
              <p v-if="item.ebookPlatform" class="mt-1 text-xs text-gray-500">{{ ebookPlatformLabels[item.ebookPlatform] }}</p>
            </td>
            <td class="text-gray-500 wrap-anywhere">{{ item.author }}</td>
            <td v-if="kind === 'wish'">
              <p v-if="item.ownership" class="text-xs text-gray-500">{{ item.ownership === 'library' ? '有館藏' : '已購買' }}</p>
            </td>
            <td v-if="kind === 'purchased'" class="text-gray-500 whitespace-nowrap tabular-nums">
              <time v-if="item.purchasedOn" :datetime="item.purchasedOn">{{ item.purchasedOn }}</time>
            </td>
            <td v-if="kind === 'purchased'" class="text-gray-500 whitespace-nowrap tabular-nums">
              <template v-if="item.purchaseAmount !== undefined">$ {{ item.purchaseAmount }}</template>
            </td>
            <td>
              <div class="flex flex-wrap gap-x-3 gap-y-1.5">
                <LiButton :disabled="disabled || saving" @click="editFromTable(item)" appearance="outlined" variant="primary" size="sm">編輯</LiButton>
                <LiButton v-if="kind === 'wish'" :disabled="disabled || saving" :aria-label="`將「${item.title}」加入館藏`" @click="emit('transfer', item, 'library')" appearance="outlined" variant="secondary" size="sm">有館藏</LiButton>
                <LiButton v-if="kind === 'wish'" :disabled="disabled || saving" :aria-label="`將「${item.title}」加入已購書籍`" @click="emit('transfer', item, 'purchased')" appearance="outlined" variant="secondary" size="sm">已購買</LiButton>
                <LiButton :disabled="disabled || saving" @click="remove(item)" appearance="outlined" variant="danger" size="sm">刪除</LiButton>
              </div>
            </td>
            <td class="max-w-[420px] text-gray-500 wrap-anywhere whitespace-pre-wrap">{{ item.notes }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
