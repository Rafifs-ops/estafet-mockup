import { magnet, parallax, reveal, tilt } from './motion/directives'
import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import '@/assets/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.directive('reveal', reveal)
app.directive('tilt', tilt)
app.directive('parallax', parallax)
app.directive('magnet', magnet)

app.mount('#app')
