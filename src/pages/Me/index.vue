<template>
  <div class="me-page">
    <div class="profile-card" @click="openProfileEditor">
      <div class="profile-avatar">
        <span v-if="!userAvatar">我</span>
        <img v-else :src="userAvatar" alt="头像" />
      </div>
      <div class="profile-info">
        <div class="profile-name">{{ userName || '我的AI身份' }}</div>
        <div class="profile-sub">{{ userBio || '点击编辑个人资料 ›' }}</div>
      </div>
    </div>

    <div class="menu-list">
      <div class="menu-item" @click="openWallet">
        <span class="menu-icon">💰</span>
        <span class="menu-label">钱包</span>
        <span class="menu-badge">¥{{ walletBalance }}</span>
        <span class="menu-arrow">›</span>
      </div>

      <div class="menu-item" @click="openCharacterCards">
        <span class="menu-icon">🎭</span>
        <span class="menu-label">我的人设卡</span>
        <span class="menu-badge" v-if="activeCard">{{ activeCard.name }}</span>
        <span class="menu-arrow">›</span>
      </div>

      <div class="menu-item" @click="openSettings">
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

    <div class="version">AI 微信 v0.1</div>

    <!-- 钱包 -->
    <div v-if="showWallet" class="fullscreen-page" @click.self="closeWallet">
      <div class="fullscreen-content">
        <div class="fs-header">
          <span class="back-btn" @click="closeWallet">‹</span>
          <span class="fs-title">钱包</span>
          <span class="bill-btn" @click="alert('账单功能开发中')">账单</span>
        </div>
        <div class="wallet-body">
          <div class="wallet-item" @click="openBalanceDetail">
            <div class="wallet-item-left">
              <div class="wallet-item-title">零钱</div>
              <div class="wallet-item-sub">零钱通收益今日到账 ¥0.01</div>
            </div>
            <div class="wallet-item-right">
              <div class="wallet-item-amount">¥{{ walletBalance }}</div>
              <span class="wallet-item-arrow">›</span>
            </div>
          </div>
          <div class="wallet-divider"></div>
          <div class="wallet-item" @click="alert('零钱通功能开发中')">
            <div class="wallet-item-left"><div class="wallet-item-title">零钱通</div></div>
            <div class="wallet-item-right"><span class="wallet-item-arrow">›</span></div>
          </div>
          <div class="wallet-divider"></div>
          <div class="wallet-item" @click="alert('银行卡功能开发中')">
            <div class="wallet-item-left"><div class="wallet-item-title">银行卡</div></div>
            <div class="wallet-item-right"><span class="wallet-item-arrow">›</span></div>
          </div>
          <div class="wallet-divider"></div>
          <div class="wallet-item" @click="alert('亲属卡功能开发中')">
            <div class="wallet-item-left"><div class="wallet-item-title">亲属卡</div></div>
            <div class="wallet-item-right"><span class="wallet-item-arrow">›</span></div>
          </div>
          <div class="wallet-divider"></div>
          <div class="wallet-item" @click="alert('支付分功能开发中')">
            <div class="wallet-item-left"><div class="wallet-item-title">支付分</div></div>
            <div class="wallet-item-right"><span class="wallet-item-arrow">›</span></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 人设卡 -->
    <div v-if="showCharacterCards" class="fullscreen-page" @click.self="closeCharacterCards">
      <div class="fullscreen-content">
        <div class="fs-header">
          <span class="back-btn" @click="closeCharacterCards">‹</span>
          <span class="fs-title">我的人设卡</span>
          <button class="add-btn" @click="openCardEditor">＋</button>
        </div>
        <div class="card-body">
          <div v-if="characterCards.length === 0" class="empty-state">
            <span style="font-size:48px;">🎭</span>
            <p>还没有人设卡</p>
            <p class="sub">点击右上角「＋」创建</p>
          </div>
          <div v-else class="card-list">
            <div
              v-for="card in characterCards"
              :key="card.id"
              class="card-item"
              :class="{ active: card.isActive }"
              @click="openCardEditor(card)"
            >
              <div class="card-info">
                <div class="card-name">{{ card.name }}</div>
                <div class="card-prompt-preview">{{ card.prompt.slice(0, 30) }}{{ card.prompt.length > 30 ? '...' : '' }}</div>
              </div>
              <div class="card-actions">
                <span v-if="card.isActive" class="card-badge">当前</span>
                <button class="card-edit-btn" @click.stop="openCardEditor(card)">✏️</button>
                <button class="card-delete-btn" @click.stop="deleteCard(card.id)">🗑️</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 人设卡编辑 -->
    <div v-if="showCardEditor" class="modal-overlay" @click="closeCardEditor">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <span class="modal-title">{{ editingCard ? '编辑人设卡' : '新建人设卡' }}</span>
          <span class="modal-close" @click="closeCardEditor">✕</span>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>人设名称</label>
            <input v-model="editCardName" placeholder="例如：温柔学姐、毒舌朋友" />
          </div>
          <div class="form-group">
            <label>人设设定</label>
            <textarea v-model="editCardPrompt" placeholder="详细描述角色设定，AI将根据此设定进行对话" rows="6"></textarea>
          </div>
          <button class="save-btn" @click="saveCard">保存</button>
        </div>
      </div>
    </div>

    <!-- 设置 -->
    <div v-if="showSettingsPage" class="fullscreen-page" @click.self="closeSettings">
      <div class="fullscreen-content">
        <div class="fs-header">
          <span class="back-btn" @click="closeSettings">‹</span>
          <span class="fs-title">设置</span>
        </div>
        <div class="settings-body">
          <div class="settings-group">
            <div class="settings-group-title">🔑 API 配置</div>
            <div class="settings-item">
              <div class="settings-item-left">
                <div class="settings-item-title">API 地址</div>
                <input v-model="apiConfig.baseURL" class="settings-input" placeholder="https://dashscope.aliyuncs.com/compatible-mode/v1" />
              </div>
            </div>
            <div class="settings-item">
              <div class="settings-item-left">
                <div class="settings-item-title">API Key</div>
                <input v-model="apiConfig.apiKey" class="settings-input" type="password" placeholder="sk-xxxxxxxxxxxxxxxx" />
              </div>
            </div>
            <div class="settings-item">
              <div class="settings-item-left">
                <div class="settings-item-title">模型名称</div>
                <input v-model="apiConfig.model" class="settings-input" placeholder="qwen3.6-flash" />
              </div>
            </div>
            <div class="settings-item" style="border-bottom: none;">
              <div class="settings-item-left">
                <button class="settings-test-btn" @click="testApiConnection">🔗 测试连接</button>
                <span class="settings-test-result" :class="testResultClass">{{ testResultText }}</span>
              </div>
              <button class="settings-save-btn" @click="saveApiConfig">保存</button>
            </div>
          </div>

          <div class="settings-group">
            <div class="settings-group-title">📦 数据管理</div>
            <div class="settings-item" @click="exportData">
              <div class="settings-item-left">
                <div class="settings-item-title">📤 导出数据</div>
                <div class="settings-item-desc">备份所有数据到 JSON 文件</div>
              </div>
              <span class="settings-item-arrow">›</span>
            </div>
            <div class="settings-item" @click="clearAllData">
              <div class="settings-item-left">
                <div class="settings-item-title">🗑️ 清理缓存</div>
                <div class="settings-item-desc">清除所有本地数据，重置应用</div>
              </div>
              <span class="settings-item-arrow">›</span>
            </div>
          </div>

          <div class="settings-group">
            <div class="settings-group-title">ℹ️ 关于</div>
            <div class="settings-item" @click="showAboutDetail">
              <div class="settings-item-left">
                <div class="settings-item-title">AI 微信</div>
                <div class="settings-item-desc">版本 v0.1 · 用户自备 API</div>
              </div>
              <span class="settings-item-arrow">›</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑个人资料 -->
    <div v-if="showProfileEditor" class="modal-overlay" @click="closeProfileEditor">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <span class="modal-title">编辑个人资料</span>
          <span class="modal-close" @click="closeProfileEditor">✕</span>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>昵称</label>
            <input v-model="editName" placeholder="输入昵称" />
          </div>
          <div class="form-group">
            <label>个性签名</label>
            <input v-model="editBio" placeholder="一句话介绍自己" />
          </div>
          <div class="form-group">
            <label>头像</label>
            <div class="avatar-upload" @click="triggerFileInput">
              <span v-if="!editAvatarPreview">点击上传</span>
              <img v-else :src="editAvatarPreview" alt="头像预览" />
            </div>
            <input ref="fileInput" type="file" accept="image/*" style="display:none" @change="onAvatarSelected" />
          </div>
          <button class="save-btn" @click="saveProfile">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      userName: '',
      userBio: '',
      userAvatar: '',
      editName: '',
      editBio: '',
      editAvatarPreview: '',
      showProfileEditor: false,

      showWallet: false,
      walletBalance: 0,

      showCharacterCards: false,
      characterCards: [],
      showCardEditor: false,
      editingCard: null,
      editCardName: '',
      editCardPrompt: '',

      showSettingsPage: false,
      apiConfig: {
        baseURL: '',
        apiKey: '',
        model: '',
      },
      testResultText: '',
      testResultClass: '',
    };
  },
  computed: {
    activeCard() {
      return this.characterCards.find(c => c.isActive);
    },
  },
  mounted() {
    this.loadUserData();
    this.loadWalletData();
    this.loadCharacterCards();
    this.loadApiConfig();
  },
  methods: {
    loadUserData() {
      const saved = localStorage.getItem('user_profile');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          this.userName = data.name || '';
          this.userBio = data.bio || '';
          this.userAvatar = data.avatar || '';
        } catch (e) {}
      }
    },
    saveUserData() {
      localStorage.setItem('user_profile', JSON.stringify({
        name: this.userName,
        bio: this.userBio,
        avatar: this.userAvatar,
      }));
    },
    openProfileEditor() {
      this.editName = this.userName;
      this.editBio = this.userBio;
      this.editAvatarPreview = this.userAvatar;
      this.showProfileEditor = true;
    },
    closeProfileEditor() {
      this.showProfileEditor = false;
    },
    triggerFileInput() {
      this.$refs.fileInput?.click();
    },
    onAvatarSelected(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        this.editAvatarPreview = ev.target.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    saveProfile() {
      this.userName = this.editName.trim() || '我的AI身份';
      this.userBio = this.editBio.trim() || '';
      if (this.editAvatarPreview) {
        this.userAvatar = this.editAvatarPreview;
      }
      this.saveUserData();
      this.closeProfileEditor();
      alert('✅ 个人资料已更新');
    },

    loadWalletData() {
      const saved = localStorage.getItem('wallet');
      if (saved) {
        try {
          this.walletBalance = JSON.parse(saved).balance || 0;
        } catch (e) {}
      }
    },
    openWallet() {
      this.showWallet = true;
    },
    closeWallet() {
      this.showWallet = false;
    },
    openBalanceDetail() {
      const amount = prompt('请输入金额（正数充值，负数消费）：');
      if (amount === null) return;
      const num = Number(amount);
      if (isNaN(num) || num === 0) {
        alert('请输入有效数字');
        return;
      }
      if (num < 0 && Math.abs(num) > this.walletBalance) {
        alert('余额不足');
        return;
      }
      this.walletBalance += num;
      const records = JSON.parse(localStorage.getItem('wallet_records') || '[]');
      records.unshift({
        type: num > 0 ? 'recharge' : 'spend',
        amount: Math.abs(num),
        time: new Date().toLocaleString(),
      });
      localStorage.setItem('wallet_records', JSON.stringify(records));
      localStorage.setItem('wallet', JSON.stringify({ balance: this.walletBalance }));
      alert(`✅ 操作成功！当前余额 ¥${this.walletBalance}`);
    },

    loadCharacterCards() {
      const saved = localStorage.getItem('character_cards');
      if (saved) {
        try {
          this.characterCards = JSON.parse(saved);
        } catch (e) {
          this.characterCards = [];
        }
      }
      if (this.characterCards.length === 0) {
        this.characterCards = [
          { id: 1, name: '默认助手', prompt: '你是一个友好、乐于助人的AI助手。回答要简洁、清晰、有温度。', isActive: true },
        ];
        this.saveCharacterCards();
      }
    },
    saveCharacterCards() {
      localStorage.setItem('character_cards', JSON.stringify(this.characterCards));
    },
    openCharacterCards() {
      this.showCharacterCards = true;
    },
    closeCharacterCards() {
      this.showCharacterCards = false;
      this.closeCardEditor();
    },
    openCardEditor(card = null) {
      if (card) {
        this.editingCard = card;
        this.editCardName = card.name;
        this.editCardPrompt = card.prompt;
      } else {
        this.editingCard = null;
        this.editCardName = '';
        this.editCardPrompt = '';
      }
      this.showCardEditor = true;
    },
    closeCardEditor() {
      this.showCardEditor = false;
      this.editingCard = null;
    },
    saveCard() {
      if (!this.editCardName.trim()) {
        alert('请输入人设名称');
        return;
      }
      if (!this.editCardPrompt.trim()) {
        alert('请输入人设设定');
        return;
      }
      if (this.editingCard) {
        const idx = this.characterCards.findIndex(c => c.id === this.editingCard.id);
        if (idx !== -1) {
          this.characterCards[idx].name = this.editCardName.trim();
          this.characterCards[idx].prompt = this.editCardPrompt.trim();
        }
      } else {
        this.characterCards.push({
          id: Date.now(),
          name: this.editCardName.trim(),
          prompt: this.editCardPrompt.trim(),
          isActive: false,
        });
      }
      this.saveCharacterCards();
      this.closeCardEditor();
      alert('✅ 人设卡已保存');
    },
    deleteCard(id) {
      if (!confirm('确定删除这个人设卡吗？')) return;
      this.characterCards = this.characterCards.filter(c => c.id !== id);
      if (this.characterCards.length === 0) {
        this.characterCards.push({
          id: Date.now(),
          name: '默认助手',
          prompt: '你是一个友好、乐于助人的AI助手。回答要简洁、清晰、有温度。',
          isActive: true,
        });
      } else if (!this.characterCards.some(c => c.isActive)) {
        this.characterCards[0].isActive = true;
      }
      this.saveCharacterCards();
    },

    loadApiConfig() {
      const saved = localStorage.getItem('api_config');
      if (saved) {
        try {
          const config = JSON.parse(saved);
          this.apiConfig.baseURL = config.baseURL || '';
          this.apiConfig.apiKey = config.apiKey || '';
          this.apiConfig.model = config.model || '';
        } catch (e) {}
      }
      if (!this.apiConfig.baseURL) {
        this.apiConfig.baseURL = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
      }
      if (!this.apiConfig.model) {
        this.apiConfig.model = 'qwen3.6-flash';
      }
    },
    saveApiConfig() {
      if (!this.apiConfig.apiKey.trim()) {
        alert('请填写 API Key');
        return;
      }
      localStorage.setItem('api_config', JSON.stringify({
        baseURL: this.apiConfig.baseURL.trim(),
        apiKey: this.apiConfig.apiKey.trim(),
        model: this.apiConfig.model.trim(),
      }));
      this.testResultText = '✅ 已保存';
      this.testResultClass = 'success';
      alert('✅ API 配置已保存');
    },
    async testApiConnection() {
      const { baseURL, apiKey, model } = this.apiConfig;
      if (!apiKey.trim()) {
        this.testResultText = '❌ 请先填写 API Key';
        this.testResultClass = 'error';
        return;
      }
      if (!baseURL.trim()) {
        this.testResultText = '❌ 请先填写 API 地址';
        this.testResultClass = 'error';
        return;
      }
      this.testResultText = '⏳ 测试中...';
      this.testResultClass = 'testing';
      try {
        const response = await fetch(`${baseURL}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: model || 'qwen3.6-flash',
            messages: [{ role: 'user', content: '你好，请回复"连接成功"四个字。' }],
            max_tokens: 10,
          }),
        });
        if (response.ok) {
          this.testResultText = '✅ 连接成功！';
          this.testResultClass = 'success';
        } else {
          const data = await response.json();
          this.testResultText = `❌ ${data.error?.message || '连接失败'}`;
          this.testResultClass = 'error';
        }
      } catch (e) {
        this.testResultText = `❌ 网络错误：${e.message}`;
        this.testResultClass = 'error';
      }
    },

    openSettings() {
      this.showSettingsPage = true;
    },
    closeSettings() {
      this.showSettingsPage = false;
    },
    exportData() {
      try {
        const data = {
          contacts: JSON.parse(localStorage.getItem('contacts') || '[]'),
          character_cards: JSON.parse(localStorage.getItem('character_cards') || '[]'),
          favorites: JSON.parse(localStorage.getItem('favorites') || '[]'),
          wallet: JSON.parse(localStorage.getItem('wallet') || '{"balance":0}'),
          wallet_records: JSON.parse(localStorage.getItem('wallet_records') || '[]'),
          user_profile: JSON.parse(localStorage.getItem('user_profile') || '{}'),
          posts: JSON.parse(localStorage.getItem('posts') || '[]'),
          exported_at: new Date().toISOString(),
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai_chat_backup_${new Date().toISOString().slice(0,10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        alert('✅ 数据导出成功');
      } catch (e) {
        alert('导出失败：' + e.message);
      }
    },
    clearAllData() {
      if (!confirm('⚠️ 确定要清除所有数据吗？\n这将删除所有联系人、聊天记录、朋友圈、钱包数据等，此操作不可撤销！')) return;
      if (!confirm('再次确认：清除所有数据？')) return;
      try {
        const keys = ['contacts', 'character_cards', 'favorites', 'wallet', 'wallet_records', 'user_profile', 'posts'];
        keys.forEach(key => localStorage.removeItem(key));
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('chat_history_')) {
            localStorage.removeItem(key);
          }
        }
        alert('✅ 所有数据已清除，页面将刷新');
        window.location.reload();
      } catch (e) {
        alert('清除失败：' + e.message);
      }
    },
    showAboutDetail() {
      alert('🤖 AI 微信 v0.1\n基于 Vue 3\n\n用户自备 API Key，数据本地存储');
    },
    showAbout() {
      alert('🤖 AI 微信 v0.1\n基于 Vue 3');
    },
  },
};
</script>

<style scoped>
.me-page {
  padding: 20px 16px;
  background: #f8f8f8;
  min-height: 100%;
  position: relative;
}
.profile-card {
  background: #fff;
  border-radius: 16px;
  padding: 24px 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  cursor: pointer;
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
  overflow: hidden;
}
.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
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
}
.menu-list {
  margin-top: 20px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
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
.menu-badge {
  font-size: 14px;
  color: #07c160;
  font-weight: 500;
  margin-right: 8px;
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
.fullscreen-page {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.3);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 30px;
}
.fullscreen-content {
  width: 100%;
  height: 100%;
  background: #fff;
  border-radius: 30px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.fs-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e5e5;
  flex-shrink: 0;
  background: #fff;
}
.fs-header .back-btn {
  font-size: 28px;
  cursor: pointer;
  color: #1a1a1a;
  line-height: 1;
  padding: 0 4px;
  background: none;
  border: none;
}
.fs-header .fs-title {
  flex: 1;
  text-align: center;
  font-size: 17px;
  font-weight: 600;
  color: #1a1a1a;
}
.fs-header .add-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #07c160;
}
.bill-btn {
  font-size: 15px;
  color: #07c160;
  cursor: pointer;
}
.wallet-body {
  flex: 1;
  overflow-y: auto;
  padding: 0 16px;
}
.wallet-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 0;
  cursor: pointer;
}
.wallet-item-left { flex: 1; }
.wallet-item-title { font-size: 16px; color: #000; }
.wallet-item-sub { font-size: 12px; color: #666; margin-top: 2px; }
.wallet-item-right { display: flex; align-items: center; gap: 8px; }
.wallet-item-amount { font-size: 20px; font-weight: 600; color: #000; }
.wallet-item-arrow { color: #ccc; font-size: 18px; }
.wallet-divider { height: 1px; background: #e5e5e5; margin: 0 4px; }

.card-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f8f8f8;
}
.card-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.card-item {
  background: #fff;
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 2px solid transparent;
  cursor: pointer;
  transition: border-color 0.2s;
}
.card-item.active { border-color: #07c160; }
.card-item:active { background: #f5f5f5; }
.card-info { flex: 1; min-width: 0; }
.card-name { font-size: 16px; font-weight: 500; color: #1a1a1a; }
.card-prompt-preview { font-size: 13px; color: #888; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.card-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.card-badge { font-size: 12px; color: #07c160; background: #e8f7ec; padding: 2px 10px; border-radius: 12px; }
.card-edit-btn, .card-delete-btn { background: none; border: none; font-size: 16px; cursor: pointer; padding: 4px 8px; border-radius: 6px; transition: background 0.1s; }
.card-edit-btn:hover { background: #f0f0f0; }
.card-delete-btn:hover { background: #fee; color: #ff3b30; }
.empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: #999; padding: 40px 0; }
.empty-state .sub { font-size: 13px; color: #bbb; margin-top: 4px; }

.settings-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f8f8f8;
}
.settings-group {
  background: #fff;
  border-radius: 12px;
  margin-bottom: 16px;
  overflow: hidden;
}
.settings-group-title {
  padding: 12px 16px 8px;
  font-size: 13px;
  font-weight: 600;
  color: #888;
}
.settings-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: default;
}
.settings-item:last-child { border-bottom: none; }
.settings-item-left { flex: 1; }
.settings-item-title { font-size: 15px; color: #1a1a1a; }
.settings-item-desc { font-size: 12px; color: #999; margin-top: 2px; }
.settings-item-arrow { color: #ccc; font-size: 18px; cursor: pointer; }
.settings-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  margin-top: 4px;
  box-sizing: border-box;
}
.settings-input:focus { border-color: #07c160; }
.settings-test-btn {
  padding: 6px 16px;
  border: 1px solid #07c160;
  border-radius: 6px;
  background: #fff;
  color: #07c160;
  font-size: 13px;
  cursor: pointer;
  margin-top: 6px;
}
.settings-test-btn:active { background: #f0f7f0; }
.settings-test-result { font-size: 13px; margin-left: 10px; }
.settings-test-result.success { color: #07c160; }
.settings-test-result.error { color: #ff3b30; }
.settings-test-result.testing { color: #f59e0b; }
.settings-save-btn {
  padding: 6px 16px;
  border: none;
  border-radius: 6px;
  background: #07c160;
  color: #fff;
  font-size: 13px;
  cursor: pointer;
  flex-shrink: 0;
}
.settings-save-btn:active { background: #06ad56; }

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.modal-content {
  background: #fff;
  border-radius: 16px;
  width: 100%;
  max-width: 420px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
}
.modal-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
}
.modal-title { flex: 1; font-size: 17px; font-weight: 600; color: #1a1a1a; }
.modal-close { font-size: 20px; color: #999; cursor: pointer; padding: 0 4px; }
.modal-body { flex: 1; overflow-y: auto; padding: 16px 20px; }

.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 14px; font-weight: 500; color: #333; margin-bottom: 4px; }
.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  box-sizing: border-box;
  font-family: inherit;
}
.form-group input:focus,
.form-group textarea:focus { border-color: #07c160; }
.form-group textarea { resize: vertical; min-height: 120px; }
.save-btn {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: #07c160;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  margin-top: 8px;
}
.avatar-upload {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 2px dashed #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 14px;
  cursor: pointer;
  overflow: hidden;
  margin-top: 4px;
}
.avatar-upload img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>