// Manrope
import '@fontsource/manrope/200.css';
import '@fontsource/manrope/300.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';

// Source Sans 3
import '@fontsource/source-sans-3/200.css';
import '@fontsource/source-sans-3/300.css';
import '@fontsource/source-sans-3/400.css';
import '@fontsource/source-sans-3/500.css';
import '@fontsource/source-sans-3/600.css';
import '@fontsource/source-sans-3/700.css';
import '@fontsource/source-sans-3/800.css';
import '@fontsource/source-sans-3/900.css';


import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './assets/styles/global.css'

import App from './App.vue'
import router from './router'
import { installAuthRefreshInterceptor } from '@/lib/authRefreshInterceptor'

const app = createApp(App)

app.use(createPinia())
app.use(router)
installAuthRefreshInterceptor()

app.mount('#app')
