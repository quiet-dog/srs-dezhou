import { createMemoryHistory, createRouter } from 'vue-router'
import Home from '@/views/home/index.vue'
const routes = [
    { path: '/', redirect: '/home' },
    { path: '/home', component: Home }
]


export const router = createRouter({
    history: createMemoryHistory(),
    routes,
})