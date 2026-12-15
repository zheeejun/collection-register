import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// https://vite.dev/config/
export default defineConfig({
  base: './', // 部署在子路徑（GitHub Pages）也能載入資源
  plugins: [vue(), tailwindcss(), {
    name: 'dev-page',
    async closeBundle() {
      const index = await readFile('dist/index.html', 'utf8')
      await mkdir('dist/dev', { recursive: true })
      await writeFile('dist/dev/index.html', index.replaceAll('="./', '="../'))
    },
  }],
})
