import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import Chat from './pages/Chat/index.vue';
import CreateGroup from './pages/Chat/CreateGroup.vue';
import Discover from './pages/Discover/index.vue';
import Moments from './pages/Discover/Moments.vue';
import MyAlbum from './pages/Discover/MyAlbum.vue';
import MyProfile from './pages/Discover/MyProfile.vue';
import Me from './pages/Me/index.vue';
import ChatRoom from './pages/Chat/ChatRoom.vue';

const routes = [
  { path: '/', redirect: '/contacts' },
  { path: '/contacts', component: Chat },
  { path: '/create-group', component: CreateGroup },
  { path: '/discover', component: Discover },
  { path: '/moments', component: Moments },
  { path: '/album', component: MyAlbum },
  { path: '/profile', component: MyProfile },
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