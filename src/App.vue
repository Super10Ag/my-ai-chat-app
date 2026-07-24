<template>
  <div id="app">
    <div v-if="!isChatRoom" class="header">
      <span class="header-title">{{ currentTitle }}</span>
    </div>

    <div class="page-container" ref="pageContainer">
      <router-view />
    </div>

    <div v-if="!isChatRoom" class="tab-bar">
      <div 
        class="tab-item" 
        :class="{ active: currentTab === 'contacts' }"
        @click="switchTab('contacts')"
      >
        <span class="tab-icon">💬</span>
        <span class="tab-label">联系人</span>
      </div>
      <div 
        class="tab-item" 
        :class="{ active: currentTab === 'discover' }"
        @click="switchTab('discover')"
      >
        <span class="tab-icon">🔍</span>
        <span class="tab-label">发现</span>
      </div>
      <div 
        class="tab-item" 
        :class="{ active: currentTab === 'me' }"
        @click="switchTab('me')"
      >
        <span class="tab-icon">👤</span>
        <span class="tab-label">我的</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      currentTab: 'contacts',
      hasUnread: false,
      originalTitle: '',
      notifyTimer: null,
    };
  },
  computed: {
    currentTitle() {
      const map = { contacts: '联系人', discover: '发现', me: '我的' };
      return map[this.currentTab] || '联系人';
    },
    isChatRoom() {
      return this.$route.path.startsWith('/chatroom');
    }
  },
  watch: {
    '$route.path': {
      immediate: true,
      handler(newPath) {
        const map = { '/contacts': 'contacts', '/discover': 'discover', '/me': 'me' };
        const tab = map[newPath] || 'contacts';
        if (this.currentTab !== tab) this.currentTab = tab;
        if (tab === 'contacts') {
          this.clearNotification();
        }
      }
    }
  },
  mounted() {
    this.originalTitle = document.title;
    const savedUnread = localStorage.getItem('hasUnread');
    if (savedUnread === 'true') {
      this.hasUnread = true;
      this.startTitleFlash();
    }
  },
  methods: {
    switchTab(tab) {
      if (this.currentTab === tab) return;
      this.currentTab = tab;
      this.$router.push(`/${tab}`);
      if (tab === 'contacts') {
        this.clearNotification();
      }
    },
    onNewMessage() {
      this.hasUnread = true;
      localStorage.setItem('hasUnread', 'true');
      this.startTitleFlash();
    },
    onReadMessages() {
      this.clearNotification();
    },
    clearNotification() {
      this.hasUnread = false;
      localStorage.removeItem('hasUnread');
      this.stopTitleFlash();
      document.title = this.originalTitle;
    },
    startTitleFlash() {
      if (this.notifyTimer) return;
      let flash = true;
      this.notifyTimer = setInterval(() => {
        document.title = flash ? '🔴 新消息' : this.originalTitle;
        flash = !flash;
      }, 800);
    },
    stopTitleFlash() {
      if (this.notifyTimer) {
        clearInterval(this.notifyTimer);
        this.notifyTimer = null;
      }
      document.title = this.originalTitle;
    },
  },
};
</script>

<style scoped>
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { height: 100%; overflow: hidden; }

#app {
  display: flex;
  flex-direction: column;
  height: 100dvh;
  max-width: 430px;
  margin: 0 auto;
  background: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  overflow: hidden;
  box-shadow: 0 0 20px rgba(0,0,0,0.08);
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}

@media (max-width: 430px) {
  #app {
    max-width: 100%;
    height: 100dvh;
    box-shadow: none;
    border-radius: 0;
    padding-top: 0;
  }
}

@media (min-width: 431px) {
  #app {
    max-width: 430px;
    height: 100dvh;
    margin: 0 auto;
    border-radius: 40px 40px 0 0;
    box-shadow: 0 0 20px rgba(0,0,0,0.08);
  }
}

.header {
  height: 50px;
  background: #ededed;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #d9d9d9;
  flex-shrink: 0;
}
.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: 0.5px;
}

.page-container {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  background: #ffffff;
  scrollbar-gutter: stable;
}
.page-container::-webkit-scrollbar {
  width: 4px;
  background: transparent;
}
.page-container::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 4px;
}

.tab-bar {
  display: flex;
  height: 60px;
  background: #f7f7f7;
  border-top: 1px solid #d9d9d9;
  flex-shrink: 0;
  position: relative;
}
.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #999999;
  transition: color 0.15s;
  user-select: none;
  position: relative;
}
.tab-item.active { color: #07c160; }
.tab-icon { font-size: 24px; line-height: 1.2; }
.tab-label { font-size: 10px; margin-top: 2px; }

.tab-badge {
  position: absolute;
  top: 4px;
  right: 50%;
  transform: translateX(20px);
  width: 10px;
  height: 10px;
  background: #ff3b30;
  border-radius: 50%;
  border: 2px solid #f7f7f7;
  animation: pulse 1.5s infinite;
}
@keyframes pulse {
  0%, 100% { opacity: 1; transform: translateX(20px) scale(1); }
  50% { opacity: 0.6; transform: translateX(20px) scale(0.9); }
}
</style>