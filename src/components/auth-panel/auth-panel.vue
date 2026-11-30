<script lang="ts" src="./auth-panel.ts"></script>

<template>
  <main class="grid min-h-screen place-items-center bg-slate-50 p-6 text-slate-800 scheme-light">
    <section class="w-full max-w-[440px] rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 [@media(max-width:480px)]:p-6" aria-labelledby="auth-title">
      <p class="text-[10px] tracking-[2px] text-indigo-700">YOUR READING SPACE</p>
      <h1 id="auth-title" class="my-2 text-[25px]">{{ recovery ? '設定新密碼' : mode === 'signup' ? '建立你的閱讀帳號' : mode === 'reset' ? '重設密碼' : '歡迎回到閱讀之間' }}</h1>
      <p class="text-[14px] text-slate-500">登入同一帳號，在手機與電腦管理自己的圖書。</p>
      <form class="mt-6 grid gap-[18px]" @submit.prevent="submit">
        <label v-if="!recovery" class="grid gap-2">Email
          <LiInput v-model.trim="email" class="rounded-[7px]! p-2.5!" type="email" autocomplete="email" required :disabled="busy" />
        </label>
        <label v-if="recovery || mode !== 'reset'" class="grid gap-2">{{ recovery ? '新密碼' : '密碼' }}
          <LiInput v-model="password" class="rounded-[7px]! p-2.5!" type="password" :autocomplete="recovery || mode === 'signup' ? 'new-password' : 'current-password'" :minlength="recovery || mode === 'signup' ? 8 : undefined" required :disabled="busy" />
          <small v-if="recovery || mode === 'signup'" class="text-[12px] text-slate-500">請使用至少 8 個字元。</small>
        </label>
        <p v-if="error" class="text-[14px] text-rose-800" role="alert">{{ error }}</p>
        <p v-if="notice" class="text-[14px] text-green-800" role="status">{{ notice }}</p>
        <li-button variant="plain" class="cursor-pointer rounded-[7px] bg-indigo-700 p-3 text-white disabled:cursor-not-allowed disabled:opacity-50" type="submit" :disabled="busy">{{ busy ? '處理中…' : recovery ? '儲存新密碼' : mode === 'signup' ? '註冊' : mode === 'reset' ? '寄送重設密碼信' : '登入' }}</li-button>
      </form>
      <div v-if="!recovery" class="my-[18px] flex flex-wrap justify-between gap-3 text-[13px]">
        <li-button variant="plain" type="button" class="cursor-pointer py-2 text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50" :disabled="busy" @click="changeMode(mode === 'login' ? 'signup' : 'login')">{{ mode === 'login' ? '還沒有帳號？註冊' : '返回登入' }}</li-button>
        <li-button variant="plain" v-if="mode === 'login'" type="button" class="cursor-pointer py-2 text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50" :disabled="busy" @click="changeMode('reset')">忘記密碼</li-button>
      </div>
      <li-button variant="plain" v-else type="button" class="cursor-pointer py-2 text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50" :disabled="busy" @click="emit('cancel-recovery')">取消並登出</li-button>
      <small class="mt-5 block text-[12px] text-slate-500">每位使用者的私人館藏分開儲存。請勿在共用裝置保持登入。</small>
    </section>
  </main>
</template>
