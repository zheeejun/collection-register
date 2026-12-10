<script lang="ts" src="./location-list.ts"></script>

<template>
  <div
    class="grid grid-cols-2 gap-4.5 px-6 pb-6 max-[520px]:grid-cols-1 max-[520px]:px-4"
  >
    <article
      v-for="place in locations"
      :key="place.id"
      class="rounded-lg border border-gray-200 p-5 text-gray-800 wrap-anywhere"
    >
      <div class="flex flex-wrap items-center justify-left gap-3 text-center">
        <span
          class="grid size-8 place-items-center rounded-lg bg-indigo-100 text-indigo-500"
        >
          <li-icon name="home" />
        </span>

        <h3 class="text-base font-medium">{{ place.name }}</h3>
        <span class="text-xs text-gray-500"
          >{{ locationCount(place.id) }} 本圖書</span
        >
        <p
          v-if="place.notes"
          class="m-0 max-w-[420px] text-xs text-gray-500 wrap-anywhere whitespace-pre-wrap"
        >
          {{ place.notes }}
        </p>
        <div class="flex items-center justify-center gap-1 border-l border-gray-200 pl-3">
          <li-button size="sm" :disabled="saving" @click="emit('edit', place)"
            >編輯</li-button>

          <li-button
            variant="quiet"
            size="sm"
            :disabled="saving"
            @click="emit('delete', place)"
          >
            刪除
          </li-button>
        </div>
      </div>
    </article>
  </div>
</template>
