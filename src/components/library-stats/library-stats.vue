<script lang="ts" src="./library-stats.ts"></script>

<template>
  <div
    class="mb-8 grid grid-cols-4 gap-4 [@media(max-width:1100px)]:gap-2.5 [@media(max-width:520px)]:mb-5 [@media(max-width:520px)]:grid-cols-2"
  >
    <LibraryStatsCard
      href="#borrowed"
      label="正在借閱"
      :value="counts.borrowed"
      unit="本"
    />
    <LibraryStatsCard
      :href="overdue ? '#borrowed?due=overdue' : '#borrowed?due=soon'"
      :label="overdue ? '已逾期圖書' : '三天內到期'"
      :value="overdue || soon"
      unit="本"
      :warning="overdue > 0 || soon > 0"
    />
    <LibraryStatsCard
      href="#reserved"
      label="已預約圖書"
      :value="counts.reserved"
      unit="本"
    />
    <LibraryStatsCard
      href="#book-wish"
      label="書籍願望清單"
      :value="counts['book-wish']"
      unit="本"
    />
  </div>
</template>
