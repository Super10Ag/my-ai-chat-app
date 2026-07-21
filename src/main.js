import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import Chat from './pages/Chat/index.vue';
import Discover from './pages/Discover/index.vue';
import Moments from './pages/Discover/Moments.vue';
import Me from './pages/Me/index.vue';
import ChatRoom from './pages/Chat/ChatRoom.vue';

const routes = [
  { path: '/', redirect: '/contacts' },
  { path: '/contacts', component: Chat },
  { path: '/discover', component: Discover },
  { path: '/moments', component: Moments },
  { path: '/me', component: Me },
  { path: '/chatroom', component: ChatRoom }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

const app = createApp(App);
app.use(router);
app.mount('#app');