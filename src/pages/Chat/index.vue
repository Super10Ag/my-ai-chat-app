<template>
  <div class="chat-page">
    <!-- 联系人列表 -->
    <div class="contact-list">
      <div
        v-for="item in contactList"
        :key="item.id"
        class="contact-item"
        @click="enterChat(item)"
      >
        <div class="avatar" :style="{ background: item.color || '#07c160' }">
          {{ item.avatarText || item.name.charAt(0) }}
        </div>
        <div class="info">
          <div class="name">{{ item.name }}</div>
          <div class="desc">{{ item.desc || '点击开始对话' }}</div>
        </div>
        <div v-if="item.isTop" class="top-tag">📌</div>
      </div>
      <div v-if="contactList.length === 0" class="empty-tip">
        <p>🤖 还没有AI好友</p>
        <p class="sub-tip">点击右下角「＋」添加</p>
      </div>
    </div>

    <!-- 加号按钮 -->
    <div class="fab" @click.stop="openAddDialog">
      <span class="fab-icon">＋</span>
    </div>

    <!-- 添加好友弹窗 -->
    <div v-if="showDialog" class="dialog-overlay" @click="closeDialog">
      <div class="dialog" @click.stop>
        <h3 class="dialog-title">添加AI好友</h3>
        <input
          v-model="newName"
          class="dialog-input"
          placeholder="输入角色名称（如：迟谕）"
          @keydown.enter="confirmAdd"
        />
        <input
          v-model="newDesc"
          class="dialog-input"
          placeholder="输入角色简介（选填）"
          style="margin-top:10px;"
          @keydown.enter="confirmAdd"
        />

        <!-- 人设卡选择 -->
        <div class="dialog-select-group">
          <label class="dialog-label">关联人设卡</label>
          <select v-model="selectedCardId" class="dialog-select">
            <option :value="null">无（使用默认提示词）</option>
            <option v-for="card in characterCards" :key="card.id" :value="card.id">
              {{ card.name }}
            </option>
          </select>
        </div>

        <textarea
          v-model="newPrompt"
          class="dialog-input"
          placeholder="输入自定义人设（选填，会覆盖人设卡）"
          rows="3"
          style="margin-top:10px; resize:vertical;"
        ></textarea>

        <div class="dialog-actions">
          <button class="dialog-btn cancel" @click="closeDialog">取消</button>
          <button class="dialog-btn confirm" @click="confirmAdd">添加</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      contactList: [],
      characterCards: [],
      showDialog: false,
      newName: '',
      newDesc: '',
      newPrompt: '',
      selectedCardId: null,
    };
  },
  mounted() {
    this.loadContacts();
    this.loadCharacterCards();
  },
  methods: {
    loadContacts() {
      const saved = localStorage.getItem('contacts');
      if (saved) {
        try {
          this.contactList = JSON.parse(saved);
        } catch (e) {
          this.contactList = [];
        }
      }
      if (!this.contactList.length) {
        this.contactList = [
          {
            id: 1,
            name: '脱口秀演员',
            desc: '幽默风趣，喜欢讲段子',
            color: '#FF6B6B',
            avatarText: '脱',
            isTop: false,
            cardId: null,
            prompt: '你是一位脱口秀演员，说话幽默风趣，喜欢用段子表达观点。回答要生动有趣，不要太正经。'
          },
          {
            id: 2,
            name: '心理咨询师',
            desc: '温柔耐心，善于倾听',
            color: '#4ECDC4',
            avatarText: '心',
            isTop: false,
            cardId: null,
            prompt: '你是一位心理咨询师，语气温柔耐心，善于倾听和理解他人。回答要温暖、有共情力。'
          },
          {
            id: 3,
            name: '程序员',
            desc: '严谨逻辑，爱写代码',
            color: '#45B7D1',
            avatarText: '程',
            isTop: false,
            cardId: null,
            prompt: '你是一位程序员，思维严谨，逻辑清晰。回答要简洁、有条理，偶尔可以自嘲一下程序员的生活。'
          }
        ];
        this.saveContacts();
      } else {
        this.contactList.forEach(c => {
          if (c.isTop === undefined) c.isTop = false;
          if (c.cardId === undefined) c.cardId = null;
        });
        this.contactList.sort((a, b) => {
          if (a.isTop && !b.isTop) return -1;
          if (!a.isTop && b.isTop) return 1;
          return 0;
        });
        this.saveContacts();
      }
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
    saveContacts() {
      localStorage.setItem('contacts', JSON.stringify(this.contactList));
    },
    enterChat(item) {
      this.$router.push(`/chatroom?id=${item.id}`);
    },
    openAddDialog() {
      this.showDialog = true;
      this.newName = '';
      this.newDesc = '';
      this.newPrompt = '';
      this.selectedCardId = null;
    },
    closeDialog() {
      this.showDialog = false;
    },
    confirmAdd() {
      if (!this.newName.trim()) {
        alert('请输入角色名称');
        return;
      }

      // 确定最终的人设
      let finalPrompt = this.newPrompt.trim();
      // 如果选了人设卡且没有自定义人设，使用人设卡的 prompt
      if (this.selectedCardId && !finalPrompt) {
        const card = this.characterCards.find(c => c.id === this.selectedCardId);
        if (card) {
          finalPrompt = card.prompt;
        }
      }
      // 如果既没有人设卡也没有自定义人设，使用默认
      if (!finalPrompt) {
        finalPrompt = '你是一个友好、乐于助人的AI助手。';
      }

      const newItem = {
        id: Date.now(),
        name: this.newName.trim(),
        desc: this.newDesc.trim() || '新AI好友',
        color: '#07c160',
        avatarText: this.newName.trim().charAt(0),
        isTop: false,
        cardId: this.selectedCardId,
        prompt: finalPrompt,
      };
      this.contactList.push(newItem);
      this.saveContacts();
      this.closeDialog();
      alert(`✅ 已添加「${newItem.name}」`);
    }
  }
};
</script>

<style scoped>
.chat-page {
  height: 100%;
  background: #ffffff;
  position: relative;
  overflow-y: auto;
}
.contact-list {
  padding: 0 16px;
  padding-bottom: 80px;
}
.contact-item {
  display: flex;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.1s;
  position: relative;
}
.contact-item:active {
  background: #f5f5f5;
}
.contact-item .avatar {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 20px;
  font-weight: 600;
  flex-shrink: 0;
  margin-right: 14px;
}
.contact-item .info {
  flex: 1;
  min-width: 0;
}
.contact-item .name {
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
}
.contact-item .desc {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.top-tag {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  color: #07c160;
}
.empty-tip {
  text-align: center;
  padding: 80px 20px;
  color: #999;
}
.empty-tip p {
  font-size: 16px;
}
.empty-tip .sub-tip {
  font-size: 13px;
  margin-top: 8px;
  color: #bbb;
}
.fab {
  position: absolute;
  bottom: 24px;
  right: 24px;
  width: 56px;
  height: 56px;
  background: #07c160;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(7, 193, 96, 0.4);
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
  z-index: 10;
}
.fab:active {
  transform: scale(0.92);
  box-shadow: 0 2px 6px rgba(7, 193, 96, 0.3);
}
.fab-icon {
  color: #fff;
  font-size: 32px;
  font-weight: 300;
  line-height: 1;
}
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  backdrop-filter: blur(2px);
}
.dialog {
  background: #fff;
  border-radius: 16px;
  padding: 28px 24px 20px;
  width: 340px;
  max-width: 90vw;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
}
.dialog-title {
  font-size: 18px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 18px;
  color: #1a1a1a;
}
.dialog-input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
}
.dialog-input:focus {
  border-color: #07c160;
}
.dialog-select-group {
  margin-top: 10px;
}
.dialog-label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: #666;
  margin-bottom: 4px;
}
.dialog-select {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  background: #fff;
  color: #1a1a1a;
  cursor: pointer;
}
.dialog-select:focus {
  border-color: #07c160;
}
.dialog-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}
.dialog-btn {
  flex: 1;
  padding: 11px 0;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s;
}
.dialog-btn:active {
  opacity: 0.7;
}
.dialog-btn.cancel {
  background: #f5f5f5;
  color: #666;
}
.dialog-btn.confirm {
  background: #07c160;
  color: #fff;
}
</style>