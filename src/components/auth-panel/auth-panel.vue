<script lang="ts" src="./auth-panel.ts"></script>

<template>
  <main class="grid min-h-screen place-items-center bg-indigo-50 scheme-light">
    <section
      class="w-full max-w-[440px] page-section p-8"
      aria-labelledby="auth-title"
    >
      <p class="tracking-wider text-indigo-700">YOUR READING SPACE</p>
      <h2 id="auth-title" class="my-2 text-gray-700">
        {{
          recovery
            ? "設定新密碼"
            : mode === "signup"
              ? "建立你的閱讀帳號"
              : mode === "reset"
                ? "重設密碼"
                : "歡迎回到閱讀之間"
        }}
      </h2>
      <!-- 表格 -->
      <form class="mt-4 grid gap-4" @submit.prevent="submit">
        <LiInput
          v-if="!recovery"
          v-model.trim="email"
          label="Email"
          type="email"
          autocomplete="email"
          required
          :disabled="busy"
        />
        <div v-if="recovery || mode !== 'reset'" class="grid gap-2">
          <LiInput
            v-model="password"
            :label="recovery ? '新密碼' : '密碼'"
            type="password"
            :autocomplete="
              recovery || mode === 'signup'
                ? 'new-password'
                : 'current-password'
            "
            :minlength="recovery || mode === 'signup' ? 8 : undefined"
            :aria-describedby="
              recovery || mode === 'signup' ? 'auth-password-hint' : undefined
            "
            required
            :disabled="busy"
          />
          <small
            v-if="recovery || mode === 'signup'"
            id="auth-password-hint"
            class="text-red-700"
            >請至少使用 8 個字元。</small
          >
        </div>
        <!-- 提示字元 -->
        <p v-if="error" class="text-rose-800" role="alert">
          {{ error }}
        </p>
        <p v-if="notice" class="text-green-800" role="status">
          {{ notice }}
        </p>
        <li-button
          variant="primary"
          type="submit"
          :disabled="busy"
          >{{
            busy
              ? "處理中…"
              : recovery
                ? "儲存新密碼"
                : mode === "signup"
                  ? "註冊"
                  : mode === "reset"
                    ? "寄送重設密碼信"
                    : "登入"
          }}</li-button
        >
      </form>
      
      <div
        v-if="!recovery"
        class="my-4.5 flex flex-wrap justify-between gap-2 text-xs"
      >
        <li-button
          variant="plain"
          type="button"
          class="cursor-pointer py-2 text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="busy"
          @click="changeMode(mode === 'login' ? 'signup' : 'login')"
          >{{ mode === "login" ? "還沒有帳號？註冊" : "返回登入" }}</li-button
        >
        <li-button
          variant="plain"
          v-if="mode === 'login'"
          type="button"
          class="cursor-pointer py-2 text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="busy"
          @click="changeMode('reset')"
          >忘記密碼</li-button
        >
      </div>
      <li-button
        variant="plain"
        v-else
        type="button"
        class="cursor-pointer py-2 text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="busy"
        @click="emit('cancel-recovery')"
        >取消並登出</li-button
      >
      <small class="-mb-4 block text-gray-500"
        >每位讀者的私人館藏分開儲存。請勿在共用裝置保持登入。</small
      >
    </section>
  </main>
</template>
