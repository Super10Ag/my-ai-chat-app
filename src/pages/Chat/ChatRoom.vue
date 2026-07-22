<template>
  <div class="chat-room">
    <!-- ==================== 聊天主界面 ==================== -->
    <div v-if="!showInfoPage && !showEditPage" class="chat-main">
      <div class="chat-header">
        <span class="back-btn" @click="goBack">‹</span>
        <span class="chat-title">{{ roleName }}</span>
        <span class="menu-dots" @click="showInfoPage = true">⋯</span>
      </div>

      <!-- 消息列表（支持背景图） -->
      <div 
        class="message-list" 
        ref="messageList"
        :style="chatBgImage ? { backgroundImage: 'url(' + chatBgImage + ')' } : {}"
      >
        <div
          v-for="(msg, idx) in filteredMessages"
          :key="idx"
          class="message-item"
          :class="msg.role"
          @touchstart="onTouchStart(msg, idx, $event)"
          @touchend="onTouchEnd"
          @click="onMsgClick"
        >
          <div class="bubble">{{ msg.content }}</div>
        </div>
        <div v-if="isLoading" class="message-item ai"><div class="bubble">...</div></div>
        <div v-if="searchKeyword && filteredMessages.length === 0" class="search-empty">没有找到匹配的消息</div>
      </div>

      <div v-if="quoteMsg" class="quote-bar">
        <span>💬 引用：{{ quoteMsg.content }}</span>
        <button @click="clearQuote">✕</button>
      </div>

      <div v-if="showEmojiPicker" class="emoji-panel">
        <EmojiPicker @select="insertEmoji" />
      </div>

      <div class="input-area">
        <button class="input-more-btn" @click="toggleMoreMenu" title="更多">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#666" stroke-width="2">
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
          </svg>
        </button>

        <input ref="inputBox" v-model="inputText" class="input-box" placeholder="输入消息..." @keydown.enter="sendMessage" />

        <button class="input-emoji-btn" @click="toggleEmojiPicker" title="表情">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#666" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M8 14s1.5 2 4 2 4-2 4-2" />
            <line x1="9" y1="9" x2="9.01" y2="9" />
            <line x1="15" y1="9" x2="15.01" y2="9" />
          </svg>
        </button>

        <button class="send-btn-short" @click="sendMessage">发送</button>

        <button class="ai-trigger-btn" @click="triggerAiReply" :title="autoReply ? '已开启自动回复' : '点击让AI回复'">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 4h16v12H4z" />
            <path d="M8 4v4" />
            <path d="M16 4v4" />
            <path d="M4 12h16" />
          </svg>
          <span class="ai-badge" :class="{ active: !autoReply && pendingReplyIndex !== null }">
            {{ !autoReply && pendingReplyIndex !== null ? '📩' : '' }}
          </span>
        </button>
      </div>

      <!-- 更多菜单 -->
      <div v-if="showMoreMenu" class="menu-overlay" @click="closeMoreMenu">
        <div class="menu-panel" @click.stop>
          <div class="menu-item" @click="startVoiceCall">📞 语音通话</div>
          <div class="menu-item cancel" @click="closeMoreMenu">取消</div>
        </div>
      </div>

      <CallModal
        v-if="showCallModal"
        :friend="currentContact || { name: roleName, avatar: '😊' }"
        callType="voice"
        @end="endCall"
      />

      <div v-if="showMenu" class="menu-backdrop" @click="closeMenu"></div>
      <div v-if="showMenu" class="float-menu" :style="menuStyle" @click.stop>
        <div class="float-menu-item" @click="handleQuote">💬 引用</div>
        <div class="float-menu-item" @click="handleFavorite">⭐ 收藏</div>
        <div class="float-menu-item" @click="handleDelete">🗑️ 删除</div>
        <div class="float-menu-item" @click="handleEdit">✏️ 编辑</div>
        <div class="float-menu-item" @click="handleRecall">↩️ 撤回</div>
      </div>
    </div>

    <!-- ==================== 聊天信息页面 ==================== -->
    <div v-else-if="showInfoPage && !showEditPage" class="info-page">
      <div class="info-header">
        <span class="back-btn" @click="showInfoPage = false">‹</span>
        <span class="info-title">聊天信息</span>
      </div>
      <div class="info-contact">
        <div class="info-avatar">
          <img v-if="isImageAvatar(currentContact?.avatar)" :src="currentContact.avatar" alt="头像" />
          <span v-else>{{ currentContact?.avatar || '😊' }}</span>
        </div>
        <div class="info-name">{{ currentContact?.name || roleName }}</div>
      </div>

      <div class="info-list">
        <div class="info-item" @click="handleSearchChat">
          <span class="info-label">查找聊天记录</span>
          <span class="arrow">›</span>
        </div>

        <div class="info-item toggle-item" @click="toggleMute">
          <span class="info-label">消息免打扰</span>
          <div class="toggle-switch" :class="{ active: isMuted }">
            <span class="toggle-knob"></span>
          </div>
        </div>

        <div class="info-item toggle-item" @click="toggleTop">
          <span class="info-label">置顶聊天</span>
          <div class="toggle-switch" :class="{ active: isTop }">
            <span class="toggle-knob"></span>
          </div>
        </div>

        <div class="info-item toggle-item" @click="toggleAutoReply">
          <span class="info-label">AI自动回复</span>
          <div class="toggle-switch" :class="{ active: autoReply }">
            <span class="toggle-knob"></span>
          </div>
        </div>

        <!-- 聊天背景 -->
        <div class="info-item" @click="openBgSelector">
          <span class="info-label">聊天背景</span>
          <span class="arrow">›</span>
        </div>

        <div class="info-item" @click="clearChat">
          <span class="info-label">清空聊天记录</span>
          <span class="arrow">›</span>
        </div>

        <div class="info-item" @click="openEditPage">
          <span class="info-label">编辑联系人</span>
          <span class="arrow">›</span>
        </div>
      </div>
    </div>

    <!-- ==================== 编辑联系人页面 ==================== -->
    <div v-else-if="showEditPage" class="edit-page">
      <div class="edit-header">
        <span class="back-btn" @click="closeEditPage">‹</span>
        <span class="edit-title">编辑联系人</span>
        <span class="edit-save-btn" @click="saveEditPage">保存</span>
      </div>
      <div class="edit-body">
        <div class="edit-avatar-section" @click="triggerFileInput">
          <div v-if="editAvatarImg" class="edit-avatar-preview">
            <img :src="editAvatarImg" alt="头像" />
          </div>
          <div v-else class="edit-avatar-preview emoji">
            {{ editAvatarEmoji || '😊' }}
          </div>
          <div class="edit-avatar-hint">点击更换头像</div>
          <input ref="fileInput" type="file" accept="image/*" style="display:none" @change="onFileSelected" />
        </div>
        <div class="edit-field">
          <label>姓名</label>
          <input v-model="editName" placeholder="请输入联系人姓名" />
        </div>
        <div class="edit-field">
          <label>人设</label>
          <textarea v-model="editPrompt" placeholder="请输入角色人设（AI将根据此设定回复）" rows="6"></textarea>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import EmojiPicker from './components/EmojiPicker.vue'
import CallModal from './components/CallModal.vue'

export default {
  components: { EmojiPicker, CallModal },
  data() {
    return {
      roleName: 'AI好友',
      roleId: null,
      currentContact: null,
      messages: [],
      inputText: '',
      isLoading: false,
      storageKey: 'chat_history_',

      showMenu: false,
      selectedMsg: null,
      selectedIdx: null,
      pressTimer: null,
      isLongPress: false,
      quoteMsg: null,
      menuStyle: { left: '0px', top: '0px' },

      showInfoPage: false,
      isMuted: false,
      isTop: false,
      searchKeyword: '',

      showEditPage: false,
      editName: '',
      editPrompt: '',
      editAvatarEmoji: '😊',
      editAvatarImg: null,

      showEmojiPicker: false,
      showMoreMenu: false,
      showCallModal: false,

      autoReply: true,
      pendingReplyIndex: null,
      isAiReplying: false,

      // 聊天背景
      chatBgImage: '',
    };
  },
  computed: {
    filteredMessages() {
      if (!this.searchKeyword) return this.messages;
      const kw = this.searchKeyword.toLowerCase();
      return this.messages.filter(m => m.content.toLowerCase().includes(kw));
    }
  },
  mounted() {
    this.roleId = Number(this.$route.query.id);
    this.loadContact();
    this.loadChat();
    this.loadSettings();
    const savedAuto = localStorage.getItem('autoReply_' + this.roleId);
    if (savedAuto !== null) {
      this.autoReply = savedAuto === 'true';
    }
    // 加载聊天背景
    const bgKey = 'chat_bg_' + this.roleId;
    const savedBg = localStorage.getItem(bgKey);
    if (savedBg) {
      this.chatBgImage = savedBg;
    }
  },
  methods: {
    isImageAvatar(avatar) {
      return avatar && avatar.startsWith('data:image');
    },
    loadContact() {
      let contacts = [];
      try {
        const raw = localStorage.getItem('contacts');
        if (raw) contacts = JSON.parse(raw);
      } catch (e) {}
      this.currentContact = contacts.find(c => c.id === this.roleId);
      if (this.currentContact) {
        this.roleName = this.currentContact.name;
        this.isTop = this.currentContact.isTop || false;
      } else {
        const nameMap = { 1: '脱口秀演员', 2: '心理咨询师', 3: '程序员' };
        this.roleName = nameMap[this.roleId] || 'AI好友';
        this.isTop = false;
      }
    },
    loadChat() {
      const saved = localStorage.getItem(this.storageKey + this.roleId);
      if (saved) {
        try { this.messages = JSON.parse(saved); } catch(e) {}
      }
      if (!this.messages.length) {
        this.messages = [{ role: 'ai', content: '你好！我是' + this.roleName }];
      }
    },
    loadSettings() {
      this.isMuted = localStorage.getItem('mute_' + this.roleId) === 'true';
    },
    saveSettings() {
      localStorage.setItem('mute_' + this.roleId, String(this.isMuted));
    },
    saveMessages() {
      localStorage.setItem(this.storageKey + this.roleId, JSON.stringify(this.messages));
    },
    goBack() { this.$router.push('/contacts'); },

    // ---- 聊天信息 ----
    handleSearchChat() {
      const kw = prompt('请输入搜索关键词：');
      if (kw !== null) {
        this.searchKeyword = kw.trim();
        this.showInfoPage = false;
      }
    },
    toggleMute() {
      this.isMuted = !this.isMuted;
      this.saveSettings();
      alert(this.isMuted ? '已开启消息免打扰' : '已关闭消息免打扰');
    },
    toggleTop() {
      this.isTop = !this.isTop;
      if (this.currentContact) {
        this.currentContact.isTop = this.isTop;
        let contacts = [];
        try {
          const raw = localStorage.getItem('contacts');
          if (raw) contacts = JSON.parse(raw);
        } catch (e) {}
        const idx = contacts.findIndex(c => c.id === this.currentContact.id);
        if (idx !== -1) {
          contacts[idx].isTop = this.isTop;
          localStorage.setItem('contacts', JSON.stringify(contacts));
        }
      }
      alert(this.isTop ? '✅ 已置顶聊天' : '✅ 已取消置顶');
    },
    toggleAutoReply() {
      this.autoReply = !this.autoReply;
      localStorage.setItem('autoReply_' + this.roleId, String(this.autoReply));
      alert(this.autoReply ? '✅ 已开启AI自动回复' : '✅ 已关闭AI自动回复');
    },
    clearChat() {
      if (confirm('确定清空所有聊天记录吗？')) {
        this.messages = [];
        this.saveMessages();
        alert('聊天记录已清空');
      }
    },

    // ---- 聊天背景 ----
    openBgSelector() {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const bgKey = 'chat_bg_' + this.roleId;
          localStorage.setItem(bgKey, ev.target.result);
          this.chatBgImage = ev.target.result;
          alert('✅ 聊天背景已更新');
        };
        reader.readAsDataURL(file);
      };
      input.click();
    },

    // ---- 编辑联系人 ----
    openEditPage() {
      if (!this.currentContact) return;
      this.editName = this.currentContact.name || '';
      this.editPrompt = this.currentContact.prompt || '';
      if (this.currentContact.avatar && this.currentContact.avatar.startsWith('data:image')) {
        this.editAvatarImg = this.currentContact.avatar;
        this.editAvatarEmoji = '😊';
      } else {
        this.editAvatarImg = null;
        this.editAvatarEmoji = this.currentContact.avatar || '😊';
      }
      this.showEditPage = true;
    },
    closeEditPage() {
      this.showEditPage = false;
      this.editAvatarImg = null;
    },
    triggerFileInput() {
      this.$refs.fileInput?.click();
    },
    onFileSelected(e) {
      const file = e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let w = img.width, h = img.height;
          const maxSize = 300;
          if (w > maxSize || h > maxSize) {
            const ratio = Math.min(maxSize / w, maxSize / h);
            w = Math.round(w * ratio);
            h = Math.round(h * ratio);
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          this.editAvatarImg = dataUrl;
          this.editAvatarEmoji = null;
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    saveEditPage() {
      if (!this.editName.trim()) {
        alert('姓名不能为空');
        return;
      }
      if (!this.currentContact) return;
      this.currentContact.name = this.editName.trim();
      this.currentContact.prompt = this.editPrompt.trim();
      if (this.editAvatarImg) {
        this.currentContact.avatar = this.editAvatarImg;
      } else {
        this.currentContact.avatar = this.editAvatarEmoji || '😊';
      }
      let contacts = [];
      try {
        const raw = localStorage.getItem('contacts');
        if (raw) contacts = JSON.parse(raw);
      } catch (e) {}
      const idx = contacts.findIndex(c => c.id === this.currentContact.id);
      if (idx !== -1) {
        contacts[idx] = this.currentContact;
        localStorage.setItem('contacts', JSON.stringify(contacts));
      }
      this.roleName = this.currentContact.name;
      this.closeEditPage();
      this.showInfoPage = false;
      alert('联系人信息已更新');
    },

    // ---- 表情 ----
    toggleEmojiPicker() {
      this.showEmojiPicker = !this.showEmojiPicker;
    },
    insertEmoji(emoji) {
      this.inputText += emoji;
      this.$refs.inputBox?.focus();
    },

    // ---- 更多菜单 ----
    toggleMoreMenu() {
      this.showMoreMenu = !this.showMoreMenu;
    },
    closeMoreMenu() {
      this.showMoreMenu = false;
    },
    startVoiceCall() {
      this.closeMoreMenu();
      this.showCallModal = true;
    },
    endCall() {
      this.showCallModal = false;
      alert('通话已结束（模拟）');
    },

    // ===== 发送消息 =====
    async sendMessage() {
      const text = this.inputText.trim();
      if (!text || this.isLoading) return;

      let finalText = text;
      if (this.quoteMsg) {
        finalText = `「引用：${this.quoteMsg.content}」\n${text}`;
        this.clearQuote();
      }

      this.messages.push({ role: 'user', content: finalText });
      this.inputText = '';
      this.saveMessages();
      this.scrollToBottom();

      if (this.autoReply) {
        const aiIdx = this.messages.length;
        this.messages.push({ role: 'ai', content: '🤔 思考中...' });
        this.saveMessages();
        this.scrollToBottom();

        this.isLoading = true;
        try {
          const reply = await this.callAI(finalText);
          this.messages[aiIdx].content = reply;
        } catch (e) {
          console.error(e);
          this.messages[aiIdx].content = '❌ AI回复出错';
        }
        this.isLoading = false;
        this.saveMessages();
        this.scrollToBottom();
      } else {
        this.messages.push({ role: 'ai', content: '💬 点击信封触发AI回复' });
        this.pendingReplyIndex = this.messages.length - 1;
        this.saveMessages();
        this.scrollToBottom();
      }
    },

    // ===== AI回复按钮 =====
    async triggerAiReply() {
      if (this.autoReply) {
        alert('🤖 已开启自动回复，AI会自动回复，无需手动触发');
        return;
      }
      if (this.pendingReplyIndex === null) {
        alert('请先发送一条消息，再点击AI回复');
        return;
      }
      if (this.isAiReplying) {
        alert('AI正在回复中，请稍候...');
        return;
      }

      const userMsgIndex = this.pendingReplyIndex - 1;
      if (userMsgIndex < 0 || this.messages[userMsgIndex].role !== 'user') {
        this.pendingReplyIndex = null;
        alert('没有找到可回复的消息');
        return;
      }
      const userMessage = this.messages[userMsgIndex].content;

      this.isAiReplying = true;
      this.messages[this.pendingReplyIndex].content = '🤔 思考中...';
      this.saveMessages();
      this.scrollToBottom();

      try {
        const reply = await this.callAI(userMessage);
        this.messages[this.pendingReplyIndex].content = reply;
        this.pendingReplyIndex = null;
      } catch (e) {
        console.error(e);
        this.messages[this.pendingReplyIndex].content = '❌ AI回复出错，请重试';
      }

      this.isAiReplying = false;
      this.saveMessages();
      this.scrollToBottom();
    },

    // ===== 调用AI =====
    async callAI(userMessage) {
      const API_KEY = import.meta.env.VITE_DASHSCOPE_API_KEY || 'sk-ws-H.EMERIEP.4JU7.MEUCIQDW384CGY2xvKlt8YIe0wwHHbMEl4Qd6O7Wdv16u-723QIgJpChpaQUXCrqTdfstlZd49cJfLWIWCE9lBXhDF8dwOc';
      let messages = [];
      if (this.currentContact && this.currentContact.prompt) {
        const promptWithFormat = this.currentContact.prompt + '\n\n请仅以纯对话形式回复，不要包含任何动作、神态、心理或环境描写。只输出角色说的内容。';
        messages.push({ role: 'system', content: promptWithFormat });
      } else {
        messages.push({ role: 'system', content: '你是一个友好、乐于助人的AI助手。' });
      }
      messages.push({ role: 'user', content: userMessage });
      const res = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_KEY}` },
        body: JSON.stringify({ model: 'qwen3.6-flash', messages: messages, max_tokens: 500 })
      });
      if (!res.ok) throw new Error('API错误');
      const data = await res.json();
      return data.choices[0].message.content;
    },

    scrollToBottom() {
      this.$nextTick(() => {
        const el = this.$refs.messageList;
        if (el) el.scrollTop = el.scrollHeight;
      });
    },

    // ===== 撤回功能 =====
    handleRecall() {
      if (!this.selectedMsg) return;
      if (this.selectedMsg.role !== 'user') {
        alert('只能撤回自己发送的消息');
        this.closeMenu();
        return;
      }
      this.selectedMsg.content = '你撤回了一条消息';
      this.selectedMsg.recalled = true;
      this.saveMessages();
      this.closeMenu();
    },

    // ---- 长按菜单 ----
    onTouchStart(msg, idx, e) {
      if (e.target.closest('.input-area')) return;
      this.selectedMsg = msg;
      this.selectedIdx = idx;
      this.pressTimer = setTimeout(() => {
        this.isLongPress = true;
        this.calcMenuPosition(e);
        this.showMenu = true;
        if (navigator.vibrate) navigator.vibrate(15);
      }, 500);
    },
    onTouchEnd() {
      clearTimeout(this.pressTimer);
      setTimeout(() => { this.isLongPress = false; }, 100);
    },
    onMsgClick() {},
    calcMenuPosition(e) {
      const touch = e.touches ? e.touches[0] : e;
      const x = touch.clientX;
      const y = touch.clientY;
      const menuWidth = 300;
      const menuHeight = 48;
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;
      let left, top;
      if (x < screenWidth / 2) {
        left = x + 16;
      } else {
        left = x - menuWidth - 16;
      }
      top = y - menuHeight / 2;
      if (left < 10) left = 10;
      if (left + menuWidth > screenWidth - 10) left = screenWidth - menuWidth - 10;
      if (top < 10) top = 10;
      if (top + menuHeight > screenHeight - 10) top = screenHeight - menuHeight - 10;
      this.menuStyle = { left: left + 'px', top: top + 'px' };
    },
    closeMenu() {
      this.showMenu = false;
      this.selectedMsg = null;
    },
    handleQuote() {
      if (this.selectedMsg) {
        this.quoteMsg = this.selectedMsg;
        this.closeMenu();
        this.$nextTick(() => { this.$refs.inputBox?.focus(); });
      }
    },
    clearQuote() { this.quoteMsg = null; },
    handleFavorite() {
      if (!this.selectedMsg) return;
      try {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        favorites.push({
          content: this.selectedMsg.content,
          from: this.roleName || '好友',
          collectedAt: new Date().toLocaleString()
        });
        localStorage.setItem('favorites', JSON.stringify(favorites));
        alert('✅ 已收藏');
      } catch (e) { alert('收藏失败'); }
      this.closeMenu();
    },
    handleDelete() {
      if (!this.selectedMsg) return;
      if (confirm('确定删除这条消息吗？')) {
        this.messages.splice(this.selectedIdx, 1);
        this.saveMessages();
        this.closeMenu();
      }
    },
    handleEdit() {
      if (!this.selectedMsg) return;
      const newContent = prompt('编辑消息内容：', this.selectedMsg.content);
      if (newContent === null) return;
      const trimmed = newContent.trim();
      if (!trimmed) {
        alert('内容不能为空');
        return;
      }
      this.selectedMsg.content = trimmed;
      this.saveMessages();
      this.closeMenu();
    },
  },
};
</script>

<style scoped>
/* ===== 整体 ===== */
.chat-room {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-height: 100vh;
  background: #ededed;
  position: relative;
  overflow: hidden;
}
.chat-main {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

/* ===== 头部 ===== */
.chat-header {
  height: 50px;
  background: #ededed;
  border-bottom: 1px solid #d9d9d9;
  display: flex;
  align-items: center;
  padding: 0 16px;
  flex-shrink: 0;
  position: relative;
}
.back-btn {
  font-size: 28px;
  cursor: pointer;
  color: #1a1a1a;
  line-height: 1;
  padding: 0 4px;
}
.chat-title {
  font-size: 17px;
  font-weight: 600;
  margin-left: 12px;
  flex: 1;
}
.menu-dots {
  font-size: 24px;
  font-weight: 600;
  cursor: pointer;
  padding: 0 8px;
  color: #1a1a1a;
}

/* ===== 消息列表（支持背景图） ===== */
.message-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-color: #f8f8f8; /* 默认背景色 */
}
.message-item {
  display: flex;
  max-width: 80%;
}
.message-item.user { align-self: flex-end; }
.message-item.ai { align-self: flex-start; }
.bubble {
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 15px;
  line-height: 1.5;
  word-break: break-word;
}
.user .bubble {
  background: #07c160;
  color: #fff;
  border-bottom-right-radius: 4px;
}
.ai .bubble {
  background: #fff;
  color: #1a1a1a;
  border-bottom-left-radius: 4px;
}
.search-empty {
  text-align: center;
  color: #999;
  padding: 20px 0;
}

/* ===== 引用栏 ===== */
.quote-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  background: #f0f7f0;
  border-left: 4px solid #07c160;
  font-size: 14px;
  color: #555;
  flex-shrink: 0;
}
.quote-bar button {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #999;
}

/* ===== 表情面板 ===== */
.emoji-panel {
  background: #fff;
  border-top: 1px solid #ddd;
  border-bottom: 1px solid #ddd;
  max-height: 180px;
  overflow-y: auto;
  flex-shrink: 0;
}

/* ===== 输入区域 ===== */
.input-area {
  display: flex;
  align-items: center;
  padding: 6px 10px;
  background: #f7f7f7;
  border-top: 1px solid #d9d9d9;
  flex-shrink: 0;
  gap: 4px;
}
.input-more-btn {
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s;
  flex-shrink: 0;
}
.input-more-btn:hover {
  background: #e8e8e8;
}
.input-box {
  flex: 1;
  padding: 10px 14px;
  border: none;
  border-radius: 20px;
  background: #fff;
  font-size: 15px;
  outline: none;
  min-width: 80px;
}
.input-emoji-btn {
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s;
  flex-shrink: 0;
}
.input-emoji-btn:hover {
  background: #e8e8e8;
}
.send-btn-short {
  padding: 0 14px;
  border: none;
  border-radius: 20px;
  background: #07c160;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  height: 34px;
  line-height: 34px;
  flex-shrink: 0;
}
.ai-trigger-btn {
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s;
  position: relative;
  color: #888;
  flex-shrink: 0;
}
.ai-trigger-btn:hover {
  background: #e8e8e8;
}
.ai-trigger-btn .ai-badge {
  position: absolute;
  top: 0;
  right: 0;
  font-size: 10px;
  line-height: 1;
}
.ai-trigger-btn .ai-badge.active {
  color: #07c160;
}

/* ===== 长按浮动菜单 ===== */
.menu-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 98;
  background: transparent;
}
.float-menu {
  position: fixed;
  z-index: 99;
  background: #3a3a3a;
  border-radius: 10px;
  padding: 6px 8px;
  display: flex;
  flex-direction: row;
  gap: 4px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.35);
  animation: menuPop 0.15s ease;
}
@keyframes menuPop {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.float-menu-item {
  padding: 8px 14px;
  font-size: 13px;
  color: #fff;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.1s;
  border-radius: 6px;
}
.float-menu-item:active {
  background: rgba(255,255,255,0.2);
}

/* ===== 更多菜单 ===== */
.menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.35);
  z-index: 100;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.menu-panel {
  background: #fff;
  border-radius: 16px 16px 0 0;
  width: 100%;
  max-width: 430px;
  padding: 12px 0;
  animation: slideUp 0.25s ease;
}
@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
.menu-panel .menu-item {
  padding: 14px 20px;
  font-size: 16px;
  color: #1a1a1a;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.1s;
}
.menu-panel .menu-item:active {
  background: #f0f0f0;
}
.menu-panel .menu-item.cancel {
  border-bottom: none;
  font-weight: 500;
  color: #ff3b30;
}

/* ===== 聊天信息页面 ===== */
.info-page {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: #f8f8f8;
  z-index: 50;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.info-header {
  height: 50px;
  background: #ededed;
  border-bottom: 1px solid #d9d9d9;
  display: flex;
  align-items: center;
  padding: 0 16px;
  flex-shrink: 0;
}
.info-title {
  font-size: 17px;
  font-weight: 600;
  margin-left: 12px;
  flex: 1;
}
.info-contact {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 0 20px;
  background: #fff;
  border-bottom: 1px solid #e0e0e0;
}
.info-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  overflow: hidden;
  margin-bottom: 8px;
}
.info-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.info-name {
  font-size: 18px;
  font-weight: 500;
  color: #1a1a1a;
}

/* ===== 功能列表 ===== */
.info-list {
  flex: 1;
  background: #fff;
  margin-top: 12px;
  overflow-y: auto;
}
.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.1s;
}
.info-item:active {
  background: #f0f0f0;
}
.info-label {
  font-size: 15px;
  color: #1a1a1a;
}
.arrow {
  color: #ccc;
  font-size: 18px;
}

/* ===== 圆形开关 ===== */
.toggle-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}
.toggle-switch {
  width: 48px;
  height: 28px;
  background: #ccc;
  border-radius: 14px;
  position: relative;
  transition: background 0.25s ease;
  flex-shrink: 0;
}
.toggle-switch.active {
  background: #07c160;
}
.toggle-knob {
  width: 24px;
  height: 24px;
  background: #fff;
  border-radius: 50%;
  position: absolute;
  top: 2px;
  left: 2px;
  transition: transform 0.25s ease;
  box-shadow: 0 1px 4px rgba(0,0,0,0.2);
}
.toggle-switch.active .toggle-knob {
  transform: translateX(20px);
}

/* ===== 编辑页面 ===== */
.edit-page {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: #f8f8f8;
  z-index: 60;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.edit-header {
  height: 50px;
  background: #ededed;
  border-bottom: 1px solid #d9d9d9;
  display: flex;
  align-items: center;
  padding: 0 16px;
  flex-shrink: 0;
}
.edit-title {
  font-size: 17px;
  font-weight: 600;
  margin-left: 12px;
  flex: 1;
}
.edit-save-btn {
  font-size: 15px;
  font-weight: 500;
  color: #07c160;
  cursor: pointer;
  padding: 4px 12px;
}
.edit-body {
  flex: 1;
  padding: 20px 16px;
  overflow-y: auto;
}
.edit-avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
  cursor: pointer;
}
.edit-avatar-preview {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  overflow: hidden;
  border: 2px dashed #ccc;
  transition: border-color 0.2s;
}
.edit-avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.edit-avatar-preview.emoji {
  font-size: 48px;
}
.edit-avatar-section:hover .edit-avatar-preview {
  border-color: #07c160;
}
.edit-avatar-hint {
  font-size: 13px;
  color: #999;
  margin-top: 8px;
}
.edit-field {
  margin-top: 16px;
}
.edit-field label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}
.edit-field input,
.edit-field textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s;
  background: #fff;
  color: #1a1a1a;
  font-family: inherit;
  box-sizing: border-box;
}
.edit-field input:focus,
.edit-field textarea:focus {
  border-color: #07c160;
}
.edit-field textarea {
  resize: vertical;
  min-height: 120px;
}
</style>