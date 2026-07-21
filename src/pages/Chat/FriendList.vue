<template>
  <div>
    <div style="color:red; padding:10px; background:yellow;">✅ FriendList 测试文字</div>
  <div class="friend-list">
    <!-- 头部 -->
    <div class="header">
      <span>👥 好友</span>
      <!-- 加号按钮加了 @click.stop 防止冒泡 -->
      <button class="add-btn" @click.stop="showAddFriend = true">＋</button>
    </div>

    <!-- 好友列表 -->
    <div class="list">
      <div 
        v-for="friend in friends" 
        :key="friend.id" 
        class="friend-item" 
        @click="emit('enterChat', friend)"
      >
        <div class="avatar">{{ friend.avatar || '😊' }}</div>
        <div class="info">
          <div class="name">{{ friend.name }}</div>
          <div class="signature">{{ friend.signature || '点击开始聊天' }}</div>
        </div>
      </div>
    </div>

    <!-- 添加好友弹窗 -->
    <div v-if="showAddFriend" class="modal-overlay" @click.self="showAddFriend = false">
      <div class="modal">
        <h3>添加新角色</h3>
        <input v-model="newName" placeholder="角色名称" />
        <input v-model="newSignature" placeholder="个性签名（可选）" />
        <textarea v-model="newPrompt" placeholder="角色设定" rows="3"></textarea>
        <div class="modal-actions">
          <button class="cancel-btn" @click="showAddFriend = false">取消</button>
          <button class="confirm-btn" @click="handleAddFriend">添加</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps(['friends'])
const emit = defineEmits(['enterChat', 'addFriend'])

const showAddFriend = ref(false)
const newName = ref('')
const newSignature = ref('')
const newPrompt = ref('')

function handleAddFriend() {
  if (!newName.value.trim() || !newPrompt.value.trim()) {
    alert('请至少填写角色名称和角色设定')
    return
  }
  const newFriend = {
    id: Date.now(),
    name: newName.value.trim(),
    signature: newSignature.value.trim() || '和我聊天吧',
    prompt: newPrompt.value.trim(),
    avatar: '🙂'
  }
  emit('addFriend', newFriend)
  showAddFriend.value = false
  newName.value = ''
  newSignature.value = ''
  newPrompt.value = ''
}
</script>

<style scoped>
.friend-list {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-page, #ffffff);
  position: relative;
  overflow: hidden;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid var(--border-color, #eee);
  flex-shrink: 0;
}

.header span {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary, #1a1a1a);
}

.add-btn {
  background: none;
  border: none;
  font-size: 28px;
  cursor: pointer;
  color: var(--primary-green, #07c160);
  line-height: 1;
  padding: 0 8px;
  z-index: 10;
}

.list {
  flex: 1;
  overflow-y: auto;
  padding: 0 16px;
}

.friend-item {
  display: flex;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid var(--border-color, #f5f5f5);
  cursor: pointer;
}

.friend-item:hover {
  background: var(--bg-chat, #fafafa);
}

.avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: var(--bg-user-msg, #e8f0fe);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin-right: 14px;
  flex-shrink: 0;
}

.info {
  flex: 1;
  min-width: 0;
}

.name {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary, #1a1a1a);
}

.signature {
  font-size: 13px;
  color: var(--text-secondary, #888);
  margin-top: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ===== 弹窗 ===== */
.modal-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: #ffffff;
  padding: 24px;
  border-radius: 16px;
  width: 320px;
  max-width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal h3 {
  font-size: 18px;
  color: #1a1a1a;
  margin-bottom: 16px;
}

.modal input,
.modal textarea {
  width: 100%;
  padding: 10px 12px;
  margin-bottom: 10px;
  border-radius: 8px;
  border: 1px solid #ddd;
  font-size: 14px;
  background: #fff;
  color: #1a1a1a;
  font-family: inherit;
}

.modal textarea {
  resize: vertical;
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 4px;
}

.modal-actions button {
  padding: 8px 20px;
  border-radius: 20px;
  border: none;
  cursor: pointer;
  font-size: 14px;
}

.cancel-btn {
  background: #f0f0f0;
  color: #555;
}

.confirm-btn {
  background: #07c160;
  color: #fff;
}
</style>