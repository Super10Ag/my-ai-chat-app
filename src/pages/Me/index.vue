<template>
  <div class="me-page">
    <div class="profile-card">
      <div class="profile-avatar">我</div>
      <div class="profile-info">
        <div class="profile-name">我的AI身份</div>
        <div class="profile-sub" @click="editProfile">点击编辑人设卡 ›</div>
      </div>
    </div>

    <div class="menu-list">
      <div class="menu-item" @click="showWallet">
        <span class="menu-icon">💰</span>
        <span class="menu-label">钱包</span>
        <span class="menu-arrow">›</span>
      </div>
      <div class="menu-item" @click="showSettings">
        <span class="menu-icon">⚙️</span>
        <span class="menu-label">设置</span>
        <span class="menu-arrow">›</span>
      </div>
      <div class="menu-item" @click="showAbout">
        <span class="menu-icon">ℹ️</span>
        <span class="menu-label">关于</span>
        <span class="menu-arrow">›</span>
      </div>
    </div>

    <div class="version">AI 微信 v0.1 · 模型: qwen3.6-flash</div>
  </div>
</template>

<script>
export default {
  methods: {
    editProfile() {
      alert('📝 编辑人设卡（后续接入：填写你的性格、偏好、背景故事）');
    },
    showWallet() {
      alert('💰 钱包功能开发中（后续可接入API计费统计）');
    },
    showSettings() {
      alert('⚙️ 设置功能开发中（后续可接入模型切换、清理缓存等）');
    },
    showAbout() {
      alert('🤖 AI 微信 v0.1\n基于 Vue 3 + qwen3.6-flash 构建');
    }
  }
};
</script>

<style scoped>
.me-page {
  padding: 20px 16px;
  background: #f8f8f8;
  min-height: 100%;
}
.profile-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.profile-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #07c160;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 24px;
  font-weight: 600;
  flex-shrink: 0;
  margin-right: 16px;
}
.profile-info {
  flex: 1;
}
.profile-name {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
}
.profile-sub {
  font-size: 13px;
  color: #07c160;
  margin-top: 4px;
  cursor: pointer;
}
.menu-list {
  margin-top: 20px;
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.menu-item {
  display: flex;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  transition: background 0.1s;
}
.menu-item:last-child {
  border-bottom: none;
}
.menu-item:active {
  background: #f5f5f5;
}
.menu-icon {
  font-size: 20px;
  margin-right: 14px;
}
.menu-label {
  flex: 1;
  font-size: 15px;
  color: #1a1a1a;
}
.menu-arrow {
  color: #ccc;
  font-size: 18px;
}
.version {
  text-align: center;
  font-size: 12px;
  color: #bbb;
  margin-top: 30px;
}
</style>