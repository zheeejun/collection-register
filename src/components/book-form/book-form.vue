<script lang="ts" src="./book-form.ts"></script>

<template>
  <LiForm
    :title="form.id ? '編輯圖書' : '新增圖書'"
    label="編輯圖書"
    submit-label="儲存圖書"
    :saving="saving"
    :submit-disabled="!locations.length"
    @submit="submit"
    @cancel="emit('cancel')"
  >
    <LiFormField label="書名" required>
      <LiInput
        v-model="form.title"
        required
        maxlength="300"
        placeholder="輸入書名"
        autofocus
        :aria-describedby="similarTitles.length ? 'similar-book-titles' : undefined"
      />
      <div v-if="similarTitles.length" id="similar-book-titles" class="mt-2 rounded-md bg-indigo-50 px-3 py-2 text-sm text-indigo-700" aria-live="polite">
        <p class="font-medium">館藏中相似的書名：</p>
        <ul class="mt-1 list-inside list-disc">
          <li v-for="similarTitle in similarTitles" :key="similarTitle">
            <a :href="`#all?search=${encodeURIComponent(similarTitle)}`" class="underline hover:text-indigo-900">{{ similarTitle }}</a>
          </li>
        </ul>
      </div>
    </LiFormField>

    <LiFormField label="借閱人">
      <LiSelect v-model="form.author">
        <option value="">請選擇借閱人</option>
        <option value="Jessie">Jessie</option>
        <option value="Yang">Yang</option>
        <option value="Fong">Fong</option>
      </LiSelect>
    </LiFormField>

    <LiFormField label="索書號">
      <LiInput v-model="form.sn" maxlength="50" placeholder="861.57" />
    </LiFormField>

    <LiFormField label="閱讀狀態">
      <LiSelect v-model="form.status">
        <option
          v-for="(label, value) in statusLabels"
          :key="value"
          :value="value"
        >
          {{ label }}
        </option>
      </LiSelect>
    </LiFormField>

    <LiFormField label="實際館藏地點" required>
      <LiSelect v-model="form.locationId" required>
        <option disabled value="">請選擇已建立的館藏地點</option>
        <option v-for="place in locations" :key="place.id" :value="place.id">
          {{ place.name }}
          {{
            [place.floor, place.shelf].filter(Boolean).length
              ? ` · ${[place.floor, place.shelf].filter(Boolean).join(" / ")}`
              : ""
          }}
        </option>
      </LiSelect>
    </LiFormField>

    <!-- 預約日期 -->
    <LiFormField v-if="form.status === 'reserved'" label="預約日期" required>
      <LiInput v-model="form.reservedOn" type="date" required />
    </LiFormField>

    <!-- 借書日期 -->
    <template v-if="form.status === 'borrowed'">
      <LiFormField label="借書日期" required>
        <LiInput
          :model-value="form.borrowedOn"
          type="date"
          required
          @update:model-value="updateBorrowedOn"
        />
      </LiFormField>
      <LiFormField label="到期日" required>
        <LiInput
          v-model="form.dueOn"
          type="date"
          required
          :min="form.borrowedOn || undefined"
        />
      </LiFormField>
      <LiCheckbox
        v-model="form.hasReservation"
        class="full-width"
        :disabled="saving"
        label="有人預約，不能續借"
      />

    </template>

    <LiFormField label="備註" class="full-width">
      <LiTextarea
        v-model="form.notes"
        maxlength="2000"
        rows="2"
        placeholder="留下閱讀筆記或其他資訊"
      />
    </LiFormField>
    
  </LiForm>
</template>
