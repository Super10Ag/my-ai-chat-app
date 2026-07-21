<template>
  <div id="app">
    <!-- 顶部标题栏：当页面不是聊天室时显示 -->
    <div v-if="!isChatRoom" class="header">
      <span class="header-title">{{ currentTitle }}</span>
    </div>

    <!-- 页面容器 -->
    <div class="page-container" ref="pageContainer">
      <router-view />
    </div>

    <!-- 底部导航：当页面不是聊天室时显示 -->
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
      currentTab: 'contacts'
    };
  },
  computed: {
    currentTitle() {
      const map = { contacts: '联系人', discover: '发现', me: '我的' };
      return map[this.currentTab] || '联系人';
    },
    // 【新增】判断当前页面是否是聊天室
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
      }
    }
  },
  methods: {
    switchTab(tab) {
      if (this.currentTab === tab) return;
      this.currentTab = tab;
      this.$router.push(`/${tab}`);
    }
  }
};
</script>

<style scoped>
/* 保持原有样式不变 */
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { height: 100%; overflow: hidden; }
#app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 430px;
  margin: 0 auto;
  background: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  overflow: hidden;
  box-shadow: 0 0 20px rgba(0,0,0,0.08);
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
  overflow-y: scroll;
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
}
.tab-item.active { color: #07c160; }
.tab-icon { font-size: 24px; line-height: 1.2; }
.tab-label { font-size: 10px; margin-top: 2px; }
</style>