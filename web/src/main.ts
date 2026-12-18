import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'
import { router } from './router'

// Pinia antes do router: o guard de rota lê a store de autenticação.
createApp(App).use(createPinia()).use(router).mount('#app')