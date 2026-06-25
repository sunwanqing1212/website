import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import MyNotesView from '@/views/MyNotesView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/my-notes', name: 'my-notes', component: MyNotesView }
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes
})
