<script lang="ts" src="./library-stats.ts"></script>

<template>
  <div class="stats-grid">
    <a href="#reserved" class="stat-card">
      <span>已預約圖書</span>
      <strong>
        {{ counts.reserved }}
        <small>本</small>
      </strong>
    </a>
    <a href="#borrowed" class="stat-card">
      <span>正在借閱</span>
      <strong>
        {{ counts.borrowed }}
        <small>本</small>
      </strong>
    </a>
    <div class="stat-card" :class="{ 'stat-warning': overdue || soon }">
      <span class="text-red-400">{{ overdue ? '已逾期圖書' : '三天內到期' }}</span>
      <strong>
        {{ overdue || soon }}
        <small>本</small>
      </strong>
      <span class="stat-foot">{{ overdue ? '記得安排還書時間' : '留意到期日，從容歸還' }}</span>
    </div>
    <a href="#locations" class="stat-card">
      <span>實際館藏地點</span>
      <strong>
        {{ counts.locations }}
        <small>處</small>
      </strong>
    </a>
  </div>
</template>

<style scoped src="./library-stats.css"></style>
