import { createApp } from 'vue'
import './styles/theme.css'
import './styles/main.css'
import App from './App.vue'
import DevKit from './dev-kit.vue'

createApp(window.location.pathname.replace(/\/+$/, '').endsWith('/dev') ? DevKit : App).mount('#app')
