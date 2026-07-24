<template>
  <div class="chat-page">
    <!-- 顶部导航 -->
    <div class="create-group-header">
      <span class="back-btn" @click="$router.push('/contacts')">‹</span>
      <span class="create-group-title">创建群聊</span>
    </div>

    <div class="create-group-body">
      <!-- 群名称 -->
      <div class="input-group">
        <span class="input-label">群名称</span>
        <input v-model="groupName" class="input-field" placeholder="请输入群名称" />
      </div>

      <!-- 选择成员 -->
      <div class="member-select">
        <div class="member-select-title">选择群成员（至少2人）</div>
        <div
          v-for="member in contactList"
          :key="member.id"
          v-if="member.type !== 'group'"
          class="member-select-item"
          @click="toggleMember(member)"
        >
          <div class="checkbox" :class="{ checked: selectedMembers.includes(member) }">✓</div>
          <div class="member-avatar">{{ member.avatarText || member.name.charAt(0) }}</div>
          <div class="member-name">{{ member.name }}</div>
        </div>
        <div v-if="contactList.filter(c => c.type !== 'group').length === 0" class="empty-tip">
          <p>还没有好友，请先添加好友</p>
        </div>
      </div>

      <!-- 创建按钮 -->
      <button class="create-btn" @click="createGroup">创建群聊</button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      contactList: [],
      groupName: '',
      selectedMembers: [],
    };
  },
  mounted() {
    this.loadContacts();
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
    },
    toggleMember(member) {
      const idx = this.selectedMembers.findIndex(m => m.id === member.id);
      if (idx > -1) {
        this.selectedMembers.splice(idx, 1);
      } else {
        this.selectedMembers.push(member);
      }
    },
    createGroup() {
      if (!this.groupName.trim()) {
        alert('请输入群名称');
        return;
      }
      if (this.selectedMembers.length < 2) {
        alert('请至少选择2位好友');
        return;
      }
      const group = {
        id: Date.now(),
        type: 'group',
        name: this.groupName.trim(),
        avatar: '👥',
        members: this.selectedMembers.map(m => ({
          id: m.id,
          name: m.name,
          avatar: m.avatarText || '😊',
        })),
        isTop: false,
        desc: `${this.selectedMembers.length}人`,
        creator: '我',
      };
      const contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
      contacts.push(group);
      localStorage.setItem('contacts', JSON.stringify(contacts));
      alert(`✅ 已创建群聊「${group.name}」`);
      this.$router.push('/contacts');
    },
  },
};
</script>

<style scoped>
.chat-page {
  height: 100%;
  background: #f8f8f8;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.create-group-header {
  height: 50px;
  background: #ededed;
  border-bottom: 1px solid #d9d9d9;
  display: flex;
  align-items: center;
  padding: 0 16px;
  flex-shrink: 0;
}
.create-group-header .back-btn {
  font-size: 28px;
  cursor: pointer;
  color: #1a1a1a;
  line-height: 1;
  padding: 0 4px;
}
.create-group-title {
  font-size: 17px;
  font-weight: 600;
  margin-left: 12px;
  flex: 1;
}
.create-group-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}
.input-group {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}
.input-label {
  font-size: 14px;
  color: #888;
  width: 70px;
  flex-shrink: 0;
}
.input-field {
  flex: 1;
  border: none;
  font-size: 15px;
  outline: none;
  padding: 4px 0;
  background: transparent;
}
.member-select {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  flex: 1;
  overflow-y: auto;
}
.member-select-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
}
.member-select-item {
  display: flex;
  align-items: center;
  padding: 10px 4px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
}
.member-select-item .checkbox {
  width: 20px;
  height: 20px;
  border: 2px solid #ccc;
  border-radius: 4px;
  margin-right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: transparent;
  transition: all 0.2s;
  flex-shrink: 0;
}
.member-select-item .checkbox.checked {
  background: #07c160;
  border-color: #07c160;
  color: #fff;
}
.member-select-item .member-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #e8f0fe;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  color: #1a1a1a;
  margin-right: 10px;
}
.member-select-item .member-name {
  font-size: 14px;
  color: #1a1a1a;
}
.empty-tip {
  text-align: center;
  padding: 40px 0;
  color: #999;
}
.create-btn {
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 12px;
  background: #07c160;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  margin-top: 16px;
}
.create-btn:active {
  background: #06ad56;
}
</style>