import { autoReveal, fold, magnet, parallax, reveal, scrub, tilt } from './motion/directives'
import { installGlobalSfx } from './sfx/sfx'
import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import '@fontsource-variable/inter/opsz.css'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import '@fontsource/nunito/900.css'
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
app.directive('fold', fold)

installGlobalSfx(router)

app.mount('#app')
