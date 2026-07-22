<template>
  <div class="me-page">
    <!-- ===== 我的AI身份 ===== -->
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

    <!-- ===== 功能菜单 ===== -->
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

    <div class="version">AI 微信 v0.1 · 模型: qwen3.6-flash</div>

    <!-- ======================================== -->
    <!-- 钱包全屏页面（与手机框一样大）           -->
    <!-- ======================================== -->
    <div v-if="showWallet" class="fullscreen-page" @click.self="closeWallet">
      <div class="fullscreen-content">
        <div class="fs-header">
          <span class="back-btn" @click="closeWallet">‹</span>
          <span class="fs-title">钱包</span>
          <span class="bill-btn" @click="alert('账单功能开发中')">账单</span>
        </div>
        <div class="wallet-body">
          <!-- 零钱 -->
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
            <div class="wallet-item-left">
              <div class="wallet-item-title">零钱通</div>
            </div>
            <div class="wallet-item-right">
              <span class="wallet-item-arrow">›</span>
            </div>
          </div>
          <div class="wallet-divider"></div>

          <div class="wallet-item" @click="alert('银行卡功能开发中')">
            <div class="wallet-item-left">
              <div class="wallet-item-title">银行卡</div>
            </div>
            <div class="wallet-item-right">
              <span class="wallet-item-arrow">›</span>
            </div>
          </div>
          <div class="wallet-divider"></div>

          <div class="wallet-item" @click="alert('亲属卡功能开发中')">
            <div class="wallet-item-left">
              <div class="wallet-item-title">亲属卡</div>
            </div>
            <div class="wallet-item-right">
              <span class="wallet-item-arrow">›</span>
            </div>
          </div>
          <div class="wallet-divider"></div>

          <div class="wallet-item" @click="alert('支付分功能开发中')">
            <div class="wallet-item-left">
              <div class="wallet-item-title">支付分</div>
            </div>
            <div class="wallet-item-right">
              <span class="wallet-item-arrow">›</span>
            </div>
          </div>
          <!-- 已删除 理财、保险服务、腾讯公益 -->
        </div>
      </div>
    </div>

    <!-- ======================================== -->
    <!-- 人设卡全屏页面                           -->
    <!-- ======================================== -->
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

    <!-- ======================================== -->
    <!-- 人设卡编辑弹窗                           -->
    <!-- ======================================== -->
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

    <!-- ======================================== -->
    <!-- 个人资料编辑弹窗                         -->
    <!-- ======================================== -->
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
      // ===== 我的AI身份 =====
      userName: '',
      userBio: '',
      userAvatar: '',
      editName: '',
      editBio: '',
      editAvatarPreview: '',
      showProfileEditor: false,

      // ===== 钱包 =====
      showWallet: false,
      walletBalance: 0,

      // ===== 人设卡 =====
      showCharacterCards: false,
      characterCards: [],
      showCardEditor: false,
      editingCard: null,
      editCardName: '',
      editCardPrompt: '',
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
  },
  methods: {
    // ===== 我的AI身份 =====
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

    // ===== 钱包 =====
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

    // ===== 人设卡 =====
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
      this.closeCardEditor(); // 修复延迟bug
    },
    selectCard(id) {
      this.characterCards.forEach(c => c.isActive = c.id === id);
      this.saveCharacterCards();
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
        // 编辑
        const idx = this.characterCards.findIndex(c => c.id === this.editingCard.id);
        if (idx !== -1) {
          this.characterCards[idx].name = this.editCardName.trim();
          this.characterCards[idx].prompt = this.editCardPrompt.trim();
        }
      } else {
        // 新建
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

    // ===== 其他 =====
    openSettings() {
      alert('⚙️ 设置功能开发中');
    },
    showAbout() {
      alert('🤖 AI 微信 v0.1\n基于 Vue 3 + qwen3.6-flash 构建');
    },
  },
};
</script>

<style scoped>
/* ===== 页面整体 ===== */
.me-page {
  padding: 20px 16px;
  background: #f8f8f8;
  min-height: 100%;
  position: relative; /* 为全屏页面提供定位上下文 */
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

/* ===== 全屏页面（与手机框大小一致） ===== */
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
  border-radius: 30px; /* 与 phone-frame 一致 */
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

/* ===== 钱包 ===== */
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
.wallet-item-left {
  flex: 1;
}
.wallet-item-title {
  font-size: 16px;
  color: #000;
}
.wallet-item-sub {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}
.wallet-item-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.wallet-item-amount {
  font-size: 20px;
  font-weight: 600;
  color: #000;
}
.wallet-item-arrow {
  color: #ccc;
  font-size: 18px;
}
.wallet-divider {
  height: 1px;
  background: #e5e5e5;
  margin: 0 4px;
}

/* ===== 人设卡 ===== */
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
.card-item.active {
  border-color: #07c160;
}
.card-item:active {
  background: #f5f5f5;
}
.card-info {
  flex: 1;
  min-width: 0;
}
.card-name {
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
}
.card-prompt-preview {
  font-size: 13px;
  color: #888;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.card-badge {
  font-size: 12px;
  color: #07c160;
  background: #e8f7ec;
  padding: 2px 10px;
  border-radius: 12px;
}
.card-edit-btn, .card-delete-btn {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background 0.1s;
}
.card-edit-btn:hover { background: #f0f0f0; }
.card-delete-btn:hover { background: #fee; color: #ff3b30; }

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  padding: 40px 0;
}
.empty-state .sub {
  font-size: 13px;
  color: #bbb;
  margin-top: 4px;
}

/* ===== 通用弹窗（模态框） ===== */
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
.modal-title {
  flex: 1;
  font-size: 17px;
  font-weight: 600;
  color: #1a1a1a;
}
.modal-close {
  font-size: 20px;
  color: #999;
  cursor: pointer;
  padding: 0 4px;
}
.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
}

/* ===== 表单 ===== */
.form-group {
  margin-bottom: 16px;
}
.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}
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
.form-group textarea:focus {
  border-color: #07c160;
}
.form-group textarea {
  resize: vertical;
  min-height: 120px;
}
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