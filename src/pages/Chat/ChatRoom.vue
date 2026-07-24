<template>
  <div class="chat-room">
    <div v-if="!showInfoPage && !showEditPage" class="chat-main">
      <!-- 聊天头部 -->
      <div class="chat-header">
        <span class="back-btn" @click="goBack">‹</span>
        <span class="chat-title">{{ displayName }}</span>
        <span class="header-actions">
          <span class="search-btn" @click="toggleSearch">🔍</span>
          <span class="menu-dots" @click="showInfoPage = true">⋯</span>
        </span>
      </div>

      <!-- 多选模式顶部栏 -->
      <div v-if="multiSelectMode" class="multi-select-bar">
        <span class="multi-select-info">已选 {{ selectedMessages.length }} 条</span>
        <div class="multi-select-actions">
          <button @click="batchDelete" class="multi-btn delete">删除</button>
          <button @click="batchFavorite" class="multi-btn favorite">收藏</button>
          <button @click="batchForward" class="multi-btn forward">转发</button>
          <button @click="exitMultiSelect" class="multi-btn cancel">取消</button>
        </div>
      </div>

      <div v-if="showSearch" class="search-bar">
        <input v-model="searchKeyword" class="search-input" placeholder="搜索聊天记录..." @input="onSearchInput" ref="searchInput" />
        <button class="search-cancel" @click="toggleSearch">取消</button>
      </div>

      <!-- 消息列表 -->
      <div class="message-list" ref="messageList" :style="chatBgImage ? { backgroundImage: 'url(' + chatBgImage + ')' } : {}">
        <template v-for="(group, gIdx) in groupedMessages" :key="gIdx">
          <div class="date-divider">{{ group.dateLabel }}</div>
          <div
            v-for="(msg, idx) in group.messages"
            :key="idx"
            class="message-item-wrapper"
          >
            <!-- 多选复选框 -->
            <div v-if="multiSelectMode" class="msg-checkbox" @click="toggleSelect(msg)">
              <span class="checkbox" :class="{ checked: selectedMessages.includes(msg) }">✓</span>
            </div>
            <!-- 语音消息 -->
            <div v-if="msg.type === 'voice'" class="message-item" :class="msg.role">
              <div class="bubble-wrapper">
                <div class="voice-bubble">
                  <span class="voice-icon">🎤</span>
                  <span class="voice-text">{{ msg.content }}</span>
                  <span class="voice-duration">⏱ {{ msg.duration || 3 }}″</span>
                </div>
                <span v-if="msg.role === 'ai' && msg.status === 'read'" class="read-status">已读</span>
              </div>
            </div>
            <!-- 文本消息 -->
            <div v-else class="message-item" :class="msg.role">
              <div class="bubble-wrapper">
                <div class="bubble">{{ msg.content }}</div>
                <span v-if="msg.role === 'ai' && msg.status === 'read'" class="read-status">已读</span>
              </div>
            </div>
          </div>
        </template>
        <div v-if="isTyping" class="message-item ai">
          <div class="bubble typing-bubble">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
          </div>
        </div>
        <div v-if="searchKeyword && filteredMessages.length === 0 && !isLoading" class="search-empty">没有找到匹配的消息</div>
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

        <!-- 语音按钮 -->
        <button class="voice-record-btn" @click="showVoiceOptions = true" title="语音消息">
          🔊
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

      <!-- 语音选项弹窗 -->
      <div v-if="showVoiceOptions" class="voice-options-overlay" @click="showVoiceOptions = false">
        <div class="voice-options" @click.stop>
          <div class="voice-option" @click="startVoiceRecord">
            <span class="voice-option-icon">🎤</span>
            <span class="voice-option-label">录音</span>
            <span class="voice-option-desc">按住录音，松开发送</span>
          </div>
          <div class="voice-option" @click="startTextToVoice">
            <span class="voice-option-icon">✏️</span>
            <span class="voice-option-label">文字转语音</span>
            <span class="voice-option-desc">输入文字，以语音消息形式发送</span>
          </div>
          <div class="voice-option cancel" @click="showVoiceOptions = false">取消</div>
        </div>
      </div>

      <!-- 录音状态 -->
      <div v-if="isRecording" class="recording-status" @click="cancelRecording">
        <span class="recording-dot"></span>
        录音中 {{ recordingTime }}s
        <span class="recording-cancel">点击取消</span>
      </div>

      <!-- 文字转语音输入弹窗 -->
      <div v-if="showTextToVoice" class="modal-overlay" @click="closeTextToVoice">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <span class="modal-title">✏️ 文字转语音</span>
            <span class="modal-close" @click="closeTextToVoice">✕</span>
          </div>
          <div class="modal-body">
            <textarea
              v-model="voiceText"
              class="voice-text-input"
              placeholder="输入要转为语音消息的文字..."
              rows="4"
            ></textarea>
            <button class="voice-send-btn" @click="sendTextAsVoice">发送语音</button>
          </div>
        </div>
      </div>

      <div v-if="showMoreMenu" class="menu-overlay" @click="closeMoreMenu">
        <div class="menu-panel" @click.stop>
          <div class="menu-item" @click="startVoiceCall">📞 语音通话</div>
          <div class="menu-item cancel" @click="closeMoreMenu">取消</div>
        </div>
      </div>

      <CallModal v-if="showCallModal" :friend="currentContact || { name: roleName, avatar: '😊' }" callType="voice" @end="endCall" />

      <!-- 长按菜单 -->
      <div v-if="showMenu" class="menu-backdrop" @click="closeMenu"></div>
      <div v-if="showMenu" class="float-menu" :style="menuStyle" @click.stop>
        <div class="float-menu-item" @click="handleQuote">💬 引用</div>
        <div class="float-menu-item" @click="handleFavorite">⭐ 收藏</div>
        <div class="float-menu-item" @click="handleDelete">🗑️ 删除</div>
        <div class="float-menu-item" @click="handleEdit">✏️ 编辑</div>
        <div class="float-menu-item" @click="handleRecall">↩️ 撤回</div>
        <div class="float-menu-item" @click="openCardSelector">🎭 切换人设</div>
        <div class="float-menu-item" @click="enterMultiSelect">☑️ 多选</div>
      </div>
    </div>

    <!-- 聊天信息页面 -->
    <div v-else-if="showInfoPage && !showEditPage" class="info-page">
      <div class="info-header">
        <span class="back-btn" @click="showInfoPage = false">‹</span>
        <span class="info-title">聊天信息</span>
      </div>
      <div class="info-contact">
        <div class="info-avatar">
          <span v-if="isGroup">👥</span>
          <img v-else-if="isImageAvatar(currentContact?.avatar)" :src="currentContact.avatar" alt="头像" />
          <span v-else>{{ currentContact?.avatar || '😊' }}</span>
        </div>
        <div class="info-name">{{ displayName }}</div>
        <div class="info-card" v-if="!isGroup && currentCardName">人设卡：{{ currentCardName }}</div>
        <div class="info-card" v-if="isGroup">群聊 · {{ groupMembers.length }}人</div>
      </div>

      <!-- 群成员显示 -->
      <div v-if="isGroup" class="info-group-members">
        <div class="info-group-members-title">群成员（{{ groupMembers.length }}人）</div>
        <div class="info-group-members-list">
          <div v-for="(m, idx) in groupMembers" :key="idx" class="info-group-member">
            <span class="member-avatar-small">{{ m.avatar || '😊' }}</span>
            <span class="member-name-small">{{ m.name }}</span>
          </div>
        </div>
      </div>

      <div class="info-list">
        <div class="info-item note-item">
          <span class="info-label">备注</span>
          <input
            v-model="noteName"
            class="note-input"
            placeholder="设置好友备注"
            @input="saveNote"
          />
        </div>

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

        <div class="info-item toggle-item" @click="toggleBlock">
          <span class="info-label">拉黑好友</span>
          <div class="toggle-switch" :class="{ active: isBlocked }">
            <span class="toggle-knob"></span>
          </div>
        </div>

        <div class="info-item" @click="openCardSelector">
          <span class="info-label">切换人设卡</span>
          <span class="info-badge">{{ currentCardName || '无' }}</span>
          <span class="arrow">›</span>
        </div>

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

        <div class="info-item info-danger" @click="deleteContact">
          <span class="info-label">删除好友</span>
          <span class="arrow">›</span>
        </div>
      </div>
    </div>

    <div v-if="showCardSelector" class="modal-overlay" @click="closeCardSelector">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <span class="modal-title">🎭 切换人设卡</span>
          <span class="modal-close" @click="closeCardSelector">✕</span>
        </div>
        <div class="modal-body card-selector-body">
          <div v-for="card in characterCards" :key="card.id" class="card-option" :class="{ active: currentCardId === card.id }" @click="selectCard(card)">
            <div class="card-option-info">
              <div class="card-option-name">{{ card.name }}</div>
              <div class="card-option-preview">{{ card.prompt.slice(0, 40) }}{{ card.prompt.length > 40 ? '...' : '' }}</div>
            </div>
            <span v-if="currentCardId === card.id" class="card-option-check">✅</span>
          </div>
          <div class="card-option" :class="{ active: currentCardId === null }" @click="selectCard(null)">
            <div class="card-option-info">
              <div class="card-option-name">无（使用默认）</div>
              <div class="card-option-preview">AI 使用默认提示词</div>
            </div>
            <span v-if="currentCardId === null" class="card-option-check">✅</span>
          </div>
        </div>
      </div>
    </div>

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
      noteName: '',
      roleId: null,
      currentContact: null,
      messages: [],
      inputText: '',
      isLoading: false,
      isTyping: false,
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
      isBlocked: false,
      showSearch: false,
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

      chatBgImage: '',

      characterCards: [],
      currentCardId: null,
      showCardSelector: false,

      multiSelectMode: false,
      selectedMessages: [],

      // 语音相关
      showVoiceOptions: false,
      showTextToVoice: false,
      voiceText: '',
      isRecording: false,
      recordingTime: 0,
      recordTimer: null,

      // 群聊相关
      isGroup: false,
      groupMembers: [],
    };
  },
  computed: {
    filteredMessages() {
      if (!this.searchKeyword) return this.messages;
      const kw = this.searchKeyword.toLowerCase();
      return this.messages.filter(m => m.content.toLowerCase().includes(kw));
    },
    groupedMessages() {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      const groups = {};
      const msgs = this.filteredMessages;

      msgs.forEach(msg => {
        let dateLabel = '';
        const msgDate = new Date(msg.timestamp || Date.now());
        const msgDay = new Date(msgDate.getFullYear(), msgDate.getMonth(), msgDate.getDate());

        if (msgDay.getTime() === today.getTime()) {
          dateLabel = '今天';
        } else if (msgDay.getTime() === yesterday.getTime()) {
          dateLabel = '昨天';
        } else {
          const month = String(msgDate.getMonth() + 1).padStart(2, '0');
          const day = String(msgDate.getDate()).padStart(2, '0');
          dateLabel = `${month}月${day}日`;
        }

        if (!groups[dateLabel]) {
          groups[dateLabel] = [];
        }
        groups[dateLabel].push(msg);
      });

      return Object.keys(groups).map(key => ({
        dateLabel: key,
        messages: groups[key],
      }));
    },
    currentCardName() {
      if (this.currentCardId === null) return null;
      const card = this.characterCards.find(c => c.id === this.currentCardId);
      return card ? card.name : null;
    },
    displayName() {
      if (this.isGroup) {
        return this.noteName.trim() || this.roleName;
      }
      return this.noteName.trim() || this.roleName;
    },
  },
  mounted() {
    this.roleId = Number(this.$route.query.id);
    this.loadContact();
    this.loadChat();
    this.loadSettings();
    this.loadCharacterCards();
    const savedAuto = localStorage.getItem('autoReply_' + this.roleId);
    if (savedAuto !== null) {
      this.autoReply = savedAuto === 'true';
    }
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
        this.noteName = this.currentContact.noteName || '';
        this.isTop = this.currentContact.isTop || false;
        this.currentCardId = this.currentContact.cardId || null;
        this.isBlocked = this.currentContact.isBlocked || false;
        // 群聊判断
        this.isGroup = this.currentContact.type === 'group';
        this.groupMembers = this.currentContact.members || [];
      } else {
        const nameMap = { 1: '脱口秀演员', 2: '心理咨询师', 3: '程序员' };
        this.roleName = nameMap[this.roleId] || 'AI好友';
        this.noteName = '';
        this.isTop = false;
        this.currentCardId = null;
        this.isBlocked = false;
        this.isGroup = false;
        this.groupMembers = [];
      }
    },
    loadChat() {
      const saved = localStorage.getItem(this.storageKey + this.roleId);
      if (saved) {
        try {
          const msgs = JSON.parse(saved);
          this.messages = msgs.map(m => ({
            ...m,
            timestamp: m.timestamp || Date.now(),
          }));
        } catch(e) {}
      }
      if (!this.messages.length) {
        const timestamp = Date.now();
        this.messages = [{ role: 'ai', content: '你好！我是' + this.roleName, timestamp }];
        this.saveMessages();
      }
    },
    loadSettings() {
      this.isMuted = localStorage.getItem('mute_' + this.roleId) === 'true';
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
    },
    saveSettings() {
      localStorage.setItem('mute_' + this.roleId, String(this.isMuted));
    },
    saveMessages() {
      localStorage.setItem(this.storageKey + this.roleId, JSON.stringify(this.messages));
    },
    saveContact() {
      if (!this.currentContact) return;
      let contacts = [];
      try {
        const raw = localStorage.getItem('contacts');
        if (raw) contacts = JSON.parse(raw);
      } catch (e) {}
      const idx = contacts.findIndex(c => c.id === this.currentContact.id);
      if (idx !== -1) {
        contacts[idx].cardId = this.currentCardId;
        contacts[idx].prompt = this.getPromptForContact();
        contacts[idx].isBlocked = this.isBlocked;
        contacts[idx].noteName = this.noteName.trim();
        localStorage.setItem('contacts', JSON.stringify(contacts));
      }
    },
    getPromptForContact() {
      if (this.currentCardId !== null) {
        const card = this.characterCards.find(c => c.id === this.currentCardId);
        if (card) return card.prompt;
      }
      return this.currentContact?.prompt || '你是一个友好、乐于助人的AI助手。';
    },
    goBack() { this.$router.push('/contacts'); },

    saveNote() {
      if (!this.currentContact) return;
      this.currentContact.noteName = this.noteName.trim();
      this.saveContact();
    },

    // ===== 多选模式 =====
    enterMultiSelect() {
      this.closeMenu();
      this.multiSelectMode = true;
      this.selectedMessages = [];
    },
    exitMultiSelect() {
      this.multiSelectMode = false;
      this.selectedMessages = [];
    },
    toggleSelect(msg) {
      const idx = this.selectedMessages.indexOf(msg);
      if (idx > -1) {
        this.selectedMessages.splice(idx, 1);
      } else {
        this.selectedMessages.push(msg);
      }
    },
    batchDelete() {
      if (this.selectedMessages.length === 0) {
        alert('请至少选择一条消息');
        return;
      }
      if (!confirm(`确定删除选中的 ${this.selectedMessages.length} 条消息吗？`)) return;
      const ids = this.selectedMessages.map(m => m.id);
      this.messages = this.messages.filter(m => !ids.includes(m.id));
      this.saveMessages();
      this.exitMultiSelect();
      this.scrollToBottom();
    },
    batchFavorite() {
      if (this.selectedMessages.length === 0) {
        alert('请至少选择一条消息');
        return;
      }
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      this.selectedMessages.forEach(msg => {
        favorites.push({
          content: msg.content,
          from: this.roleName || '好友',
          collectedAt: new Date().toLocaleString(),
        });
      });
      localStorage.setItem('favorites', JSON.stringify(favorites));
      alert(`✅ 已收藏 ${this.selectedMessages.length} 条消息`);
      this.exitMultiSelect();
    },
    batchForward() {
      if (this.selectedMessages.length === 0) {
        alert('请至少选择一条消息');
        return;
      }
      alert(`✅ 已转发 ${this.selectedMessages.length} 条消息（模拟）`);
      this.exitMultiSelect();
    },

    toggleSearch() {
      this.showSearch = !this.showSearch;
      if (this.showSearch) {
        this.$nextTick(() => {
          this.$refs.searchInput?.focus();
        });
      } else {
        this.searchKeyword = '';
      }
    },
    onSearchInput() {
      const el = this.$refs.messageList;
      if (el) el.scrollTop = 0;
    },

    handleSearchChat() {
      this.showInfoPage = false;
      this.toggleSearch();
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
    toggleBlock() {
      if (!this.currentContact) return;
      this.isBlocked = !this.isBlocked;
      this.currentContact.isBlocked = this.isBlocked;
      this.saveContact();
      alert(this.isBlocked ? '✅ 已拉黑该好友' : '✅ 已取消拉黑');
    },
    deleteContact() {
      if (!this.currentContact) return;
      if (!confirm(`确定要删除好友「${this.currentContact.name}」吗？\n删除后将移除所有聊天记录，此操作不可撤销！`)) return;

      let contacts = [];
      try {
        const raw = localStorage.getItem('contacts');
        if (raw) contacts = JSON.parse(raw);
      } catch (e) {}
      const idx = contacts.findIndex(c => c.id === this.currentContact.id);
      if (idx !== -1) {
        contacts.splice(idx, 1);
        localStorage.setItem('contacts', JSON.stringify(contacts));
      }

      localStorage.removeItem(this.storageKey + this.roleId);
      alert('✅ 已删除好友');
      this.$router.push('/contacts');
    },
    clearChat() {
      if (confirm('确定清空所有聊天记录吗？')) {
        this.messages = [];
        this.saveMessages();
        alert('聊天记录已清空');
      }
    },

    openCardSelector() {
      this.showCardSelector = true;
    },
    closeCardSelector() {
      this.showCardSelector = false;
    },
    selectCard(card) {
      if (card === null) {
        this.currentCardId = null;
      } else {
        this.currentCardId = card.id;
      }
      if (this.currentContact) {
        this.currentContact.cardId = this.currentCardId;
        this.currentContact.prompt = this.getPromptForContact();
        this.saveContact();
      }
      this.closeCardSelector();
      alert(`✅ 已切换人设：${this.currentCardName || '无（默认）'}`);
    },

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
      this.currentContact.cardId = this.currentCardId;
      this.saveContact();
      this.roleName = this.currentContact.name;
      this.closeEditPage();
      this.showInfoPage = false;
      alert('联系人信息已更新');
    },

    toggleEmojiPicker() {
      this.showEmojiPicker = !this.showEmojiPicker;
    },
    insertEmoji(emoji) {
      if (emoji.startsWith('data:image')) {
        this.inputText += ' [图片] ';
        return;
      }
      this.inputText += emoji;
      this.$refs.inputBox?.focus();
    },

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

    // ===== 语音消息 =====
    startVoiceRecord() {
      this.showVoiceOptions = false;
      this.isRecording = true;
      this.recordingTime = 0;
      this.recordTimer = setInterval(() => {
        this.recordingTime += 1;
        if (this.recordingTime >= 60) {
          this.stopRecording();
        }
      }, 1000);
      if (navigator.vibrate) navigator.vibrate(10);
    },
    stopRecording() {
      if (!this.isRecording) return;
      this.isRecording = false;
      clearInterval(this.recordTimer);
      this.recordTimer = null;
      const duration = this.recordingTime;
      this.recordingTime = 0;
      if (duration < 1) {
        alert('录音时间太短，请长按录音');
        return;
      }
      this.sendVoiceMessage('🎤 语音消息 ' + duration + 's', duration);
    },
    cancelRecording() {
      if (this.isRecording) {
        this.isRecording = false;
        clearInterval(this.recordTimer);
        this.recordTimer = null;
        this.recordingTime = 0;
      }
    },
    startTextToVoice() {
      this.showVoiceOptions = false;
      this.voiceText = '';
      this.showTextToVoice = true;
    },
    closeTextToVoice() {
      this.showTextToVoice = false;
      this.voiceText = '';
    },
    sendTextAsVoice() {
      const text = this.voiceText.trim();
      if (!text) {
        alert('请输入要发送的文字');
        return;
      }
      this.sendVoiceMessage(text, Math.floor(text.length / 3) + 2);
      this.closeTextToVoice();
    },
    sendVoiceMessage(content, duration) {
      const timestamp = Date.now();
      this.messages.push({
        id: timestamp,
        role: 'user',
        type: 'voice',
        content: content,
        duration: duration || Math.floor(content.length / 3) + 2,
        timestamp: timestamp,
      });
      this.saveMessages();
      this.scrollToBottom();

      setTimeout(() => {
        const aiTimestamp = Date.now();
        this.messages.push({
          id: aiTimestamp,
          role: 'ai',
          content: '🎤 收到你的语音消息了！',
          timestamp: aiTimestamp,
          status: 'read',
        });
        this.saveMessages();
        this.scrollToBottom();
      }, 600);
    },

    async sendMessage() {
      const text = this.inputText.trim();
      if (!text || this.isLoading) return;

      if (this.isBlocked) {
        this.messages.push({
          role: 'ai',
          content: '对方已将你拉黑，无法发送消息',
          timestamp: Date.now(),
          status: 'error',
        });
        this.saveMessages();
        this.scrollToBottom();
        return;
      }

      let finalText = text;
      if (this.quoteMsg) {
        finalText = `「引用：${this.quoteMsg.content}」\n${text}`;
        this.clearQuote();
      }

      const timestamp = Date.now();
      this.messages.push({ role: 'user', content: finalText, timestamp });
      this.inputText = '';
      this.saveMessages();
      this.scrollToBottom();

      if (this.autoReply) {
        this.isLoading = true;
        this.isTyping = true;
        this.saveMessages();

        try {
          const reply = await this.callAI(finalText);
          this.messages.push({
            role: 'ai',
            content: reply,
            timestamp: Date.now(),
            status: 'read',
          });
          this.$emit('new-message');
        } catch (e) {
          console.error(e);
          this.messages.push({
            role: 'ai',
            content: '❌ AI回复出错，请检查 API 配置',
            timestamp: Date.now(),
            status: 'error',
          });
        }
        this.isLoading = false;
        this.isTyping = false;
        this.saveMessages();
        this.scrollToBottom();
      } else {
        const aiTimestamp = Date.now();
        this.messages.push({
          role: 'ai',
          content: '💬 点击信封触发AI回复',
          timestamp: aiTimestamp,
          status: 'pending',
        });
        this.pendingReplyIndex = this.messages.length - 1;
        this.saveMessages();
        this.scrollToBottom();
      }
    },

    async triggerAiReply() {
      if (this.autoReply) {
        alert('🤖 已开启自动回复，AI会自动回复，无需手动触发');
        return;
      }

      if (this.isBlocked) {
        this.messages.push({
          role: 'ai',
          content: '对方已将你拉黑，无法发送消息',
          timestamp: Date.now(),
          status: 'error',
        });
        this.saveMessages();
        this.scrollToBottom();
        return;
      }

      const hasUserMessage = this.messages.some(m => m.role === 'user');
      if (!hasUserMessage) {
        this.isAiReplying = true;
        const aiTimestamp = Date.now();
        this.messages.push({
          role: 'ai',
          content: '🤔 思考中...',
          timestamp: aiTimestamp,
          status: 'thinking',
        });
        this.saveMessages();
        this.scrollToBottom();

        try {
          const reply = await this.callAI('请主动发起一段对话，问候用户。');
          this.messages[this.messages.length - 1].content = reply;
          this.messages[this.messages.length - 1].status = 'read';
          this.$emit('new-message');
        } catch (e) {
          console.error(e);
          this.messages[this.messages.length - 1].content = '❌ AI回复出错，请检查 API 配置';
          this.messages[this.messages.length - 1].status = 'error';
        }
        this.isAiReplying = false;
        this.saveMessages();
        this.scrollToBottom();
        return;
      }

      if (this.pendingReplyIndex === null) {
        this.isAiReplying = true;
        const aiTimestamp = Date.now();
        this.messages.push({
          role: 'ai',
          content: '🤔 思考中...',
          timestamp: aiTimestamp,
          status: 'thinking',
        });
        this.saveMessages();
        this.scrollToBottom();

        try {
          const reply = await this.callAI('请主动发起一段对话，问候用户。');
          this.messages[this.messages.length - 1].content = reply;
          this.messages[this.messages.length - 1].status = 'read';
          this.$emit('new-message');
        } catch (e) {
          console.error(e);
          this.messages[this.messages.length - 1].content = '❌ AI回复出错，请检查 API 配置';
          this.messages[this.messages.length - 1].status = 'error';
        }
        this.isAiReplying = false;
        this.saveMessages();
        this.scrollToBottom();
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
      this.messages[this.pendingReplyIndex].status = 'thinking';
      this.saveMessages();
      this.scrollToBottom();

      try {
        const reply = await this.callAI(userMessage);
        this.messages[this.pendingReplyIndex].content = reply;
        this.messages[this.pendingReplyIndex].status = 'read';
        this.pendingReplyIndex = null;
        this.$emit('new-message');
      } catch (e) {
        console.error(e);
        this.messages[this.pendingReplyIndex].content = '❌ AI回复出错，请检查 API 配置';
        this.messages[this.pendingReplyIndex].status = 'error';
      }

      this.isAiReplying = false;
      this.saveMessages();
      this.scrollToBottom();
    },

    async callAI(userMessage) {
      let apiConfig = {};
      try {
        const saved = localStorage.getItem('api_config');
        if (saved) {
          apiConfig = JSON.parse(saved);
        }
      } catch (e) {}

      const baseURL = apiConfig.baseURL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
      const apiKey = apiConfig.apiKey || '';
      const model = apiConfig.model || 'qwen3.6-flash';

      if (!apiKey) {
        throw new Error('请先在设置中配置 API Key');
      }

      // 群聊使用默认群助手，单聊使用联系人人设
      let prompt = '你是一个友好的AI群助手，在群聊中回答用户问题。';
      if (!this.isGroup && this.currentContact?.prompt) {
        prompt = this.currentContact.prompt;
      }

      const lengthConstraint = '回答控制在3-9句话之间，根据对话情形自然调整。日常问候3-4句，深入话题可适当展开到7-9句。保持自然流畅，不要过于冗长。';

      const promptWithFormat = prompt + `\n\n${lengthConstraint}\n请仅以纯对话形式回复，不要包含任何动作、神态、心理或环境描写。只输出角色说的内容。`;

      const messages = [
        { role: 'system', content: promptWithFormat },
        { role: 'user', content: userMessage },
      ];

      const res = await fetch(`${baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          max_tokens: 500,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message || 'API 请求失败');
      }

      const data = await res.json();
      return data.choices[0].message.content;
    },

    scrollToBottom() {
      this.$nextTick(() => {
        const el = this.$refs.messageList;
        if (el) el.scrollTop = el.scrollHeight;
      });
    },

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

    onTouchStart(msg, idx, e) {
      if (this.multiSelectMode) return;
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
    onMsgClick(msg) {
      if (this.multiSelectMode) {
        this.toggleSelect(msg);
        return;
      }
    },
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
          collectedAt: new Date().toLocaleString(),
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
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.search-btn {
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
}
.menu-dots {
  font-size: 24px;
  font-weight: 600;
  cursor: pointer;
  padding: 0 8px;
  color: #1a1a1a;
}
.search-bar {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
  flex-shrink: 0;
}
.search-input {
  flex: 1;
  padding: 8px 14px;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  outline: none;
  background: #fff;
}
.search-cancel {
  padding: 6px 12px;
  border: none;
  background: none;
  font-size: 14px;
  color: #07c160;
  cursor: pointer;
}
.message-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-color: #f8f8f8;
}
.date-divider {
  text-align: center;
  font-size: 12px;
  color: #999;
  padding: 10px 0 6px;
}
.message-item-wrapper {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  width: 100%;
}
.msg-checkbox {
  flex-shrink: 0;
  cursor: pointer;
  padding: 4px;
}
.checkbox {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid #ccc;
  border-radius: 4px;
  text-align: center;
  line-height: 18px;
  font-size: 14px;
  color: transparent;
  background: #fff;
  transition: all 0.2s;
}
.checkbox.checked {
  background: #07c160;
  border-color: #07c160;
  color: #fff;
}
.message-item {
  display: flex;
  max-width: 80%;
}
.message-item.user {
  align-self: flex-end !important;
  justify-content: flex-end;
  margin-left: auto;
}
.message-item.ai {
  align-self: flex-start !important;
  justify-content: flex-start;
  margin-right: auto;
}
.bubble-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.message-item.ai .bubble-wrapper {
  align-items: flex-start;
}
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
.read-status {
  font-size: 10px;
  color: #999;
  margin-top: 2px;
}
.typing-bubble {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
  min-width: 60px;
}
.typing-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #999;
  animation: typingDot 1.4s infinite;
}
.typing-dot:nth-child(2) { animation-delay: 0.2s; }
.typing-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes typingDot {
  0%, 60%, 100% { transform: scale(0.8); opacity: 0.4; }
  30% { transform: scale(1.2); opacity: 1; }
}
.search-empty {
  text-align: center;
  color: #999;
  padding: 20px 0;
}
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
.emoji-panel {
  background: #fff;
  border-top: 1px solid #ddd;
  border-bottom: 1px solid #ddd;
  max-height: 200px;
  display: flex;
  flex-direction: column;
}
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
.voice-record-btn {
  background: none;
  border: none;
  padding: 6px 10px;
  cursor: pointer;
  font-size: 18px;
  border-radius: 50%;
  transition: background 0.2s;
  flex-shrink: 0;
}
.voice-record-btn:hover {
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
.multi-select-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: #f0f0f0;
  border-bottom: 1px solid #ddd;
  flex-shrink: 0;
}
.multi-select-info {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}
.multi-select-actions {
  display: flex;
  gap: 10px;
}
.multi-btn {
  padding: 4px 12px;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
}
.multi-btn.delete {
  background: #ff4d4f;
  color: #fff;
}
.multi-btn.favorite {
  background: #f59e0b;
  color: #fff;
}
.multi-btn.forward {
  background: #4a9eff;
  color: #fff;
}
.multi-btn.cancel {
  background: #e0e0e0;
  color: #333;
}
.voice-options-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.4);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
}
.voice-options {
  background: #fff;
  border-radius: 16px;
  padding: 12px 0;
  width: 320px;
  max-width: 90vw;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
}
.voice-option {
  display: flex;
  flex-direction: column;
  padding: 14px 20px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.1s;
}
.voice-option:active {
  background: #f5f5f5;
}
.voice-option.cancel {
  border-bottom: none;
  color: #ff3b30;
  font-weight: 500;
  align-items: center;
}
.voice-option-icon {
  font-size: 24px;
}
.voice-option-label {
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
}
.voice-option-desc {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}
.recording-status {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  background: #ff4d4f;
  color: #fff;
  padding: 12px 24px;
  border-radius: 24px;
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 150;
  box-shadow: 0 4px 20px rgba(255,77,79,0.4);
  cursor: pointer;
}
.recording-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #fff;
  animation: pulse-dot 0.8s infinite;
}
@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}
.recording-cancel {
  font-size: 12px;
  opacity: 0.8;
  margin-left: 8px;
}
.voice-text-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 15px;
  resize: vertical;
  outline: none;
  font-family: inherit;
  box-sizing: border-box;
}
.voice-text-input:focus {
  border-color: #07c160;
}
.voice-send-btn {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: #07c160;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  margin-top: 12px;
}
.voice-send-btn:active {
  background: #06ad56;
}
.voice-bubble {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 12px;
}
.message-item.user .voice-bubble {
  background: #07c160;
  color: #fff;
}
.message-item.ai .voice-bubble {
  background: #fff;
  color: #1a1a1a;
  border: 1px solid #e5e5e5;
}
.voice-icon {
  font-size: 18px;
}
.voice-text {
  flex: 1;
  font-size: 14px;
  word-break: break-word;
}
.voice-duration {
  font-size: 11px;
  opacity: 0.7;
  flex-shrink: 0;
}
.info-group-members {
  background: #fff;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
}
.info-group-members-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 10px;
}
.info-group-members-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.info-group-member {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  padding: 4px 12px 4px 8px;
  border-radius: 16px;
}
.member-avatar-small {
  font-size: 16px;
  margin-right: 4px;
}
.member-name-small {
  font-size: 13px;
  color: #333;
}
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
.info-card {
  font-size: 12px;
  color: #07c160;
  margin-top: 4px;
}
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
.info-badge {
  font-size: 13px;
  color: #07c160;
  margin-right: 8px;
}
.arrow {
  color: #ccc;
  font-size: 18px;
}
.note-item {
  flex-direction: column;
  align-items: stretch;
  padding: 12px 16px;
}
.note-input {
  width: 100%;
  max-width: 200px;
  padding: 6px 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  background: #f8f8f8;
}
.note-input:focus {
  border-color: #07c160;
}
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
.info-danger {
  color: #ff3b30 !important;
}
.info-danger .info-label {
  color: #ff3b30 !important;
}
.card-selector-body {
  padding: 8px 16px 16px;
}
.card-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  border-radius: 10px;
  margin-bottom: 8px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: border-color 0.2s;
  background: #f8f8f8;
}
.card-option.active {
  border-color: #07c160;
  background: #f0f7f0;
}
.card-option:active {
  background: #e8e8e8;
}
.card-option-info {
  flex: 1;
  min-width: 0;
}
.card-option-name {
  font-size: 15px;
  font-weight: 500;
  color: #1a1a1a;
}
.card-option-preview {
  font-size: 12px;
  color: #888;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card-option-check {
  font-size: 18px;
  margin-left: 8px;
  flex-shrink: 0;
}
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