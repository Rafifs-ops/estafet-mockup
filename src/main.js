import { autoReveal, magnet, parallax, reveal, scrub, tilt } from './motion/directives'
import { installGlobalSfx } from './sfx/sfx'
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
app.directive('auto-reveal', autoReveal)
app.directive('scrub', scrub)

installGlobalSfx(router)

app.mount('#app')
