import { createApp } from 'vue'
import App from './App.vue'
import 'viewerjs/dist/viewer.css'
import VueViewer from 'v-viewer'
import './style.css'
import { router } from './router'

// import './demos/ipc'
// 判断是浏览器还是electron
if (import.meta.env.MODE === 'electron') {
  console.log('Electron 渲染进程')
  import('./demos/ipc')
} else {
  console.log('纯浏览器环境')
}

import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'

// If you want use Node.js, the`nodeIntegration` needs to be enabled in the Main process.
// import './demos/node'
const vuetify = createVuetify({
  // 自动按需加载组件和指令
  components,
  directives,
})
createApp(App)
  .use(vuetify)
  .use(VueViewer)
  .use(router)
  .mount('#app')
  .$nextTick(() => {
    postMessage({ payload: 'removeLoading' }, '*')
  })
