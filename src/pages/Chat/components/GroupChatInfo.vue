<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <span class="modal-title">👥 群聊信息</span>
        <span class="modal-close" @click="$emit('close')">✕</span>
      </div>
      <div class="modal-body">
        <div class="group-name-display">
          <span class="label">群名称</span>
          <span class="value">{{ group.name }}</span>
        </div>
        <div class="group-members">
          <div class="members-title">群成员（{{ group.members.length }}人）</div>
          <div
            v-for="(member, idx) in group.members"
            :key="idx"
            class="member-item"
          >
            <div class="member-avatar">{{ member.avatar || '😊' }}</div>
            <div class="member-name">{{ member.name }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: ['group'],
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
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
  max-width: 400px;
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
.group-name-display {
  display: flex;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}
.group-name-display .label {
  font-size: 14px;
  color: #888;
  width: 70px;
  flex-shrink: 0;
}
.group-name-display .value {
  font-size: 15px;
  color: #1a1a1a;
  font-weight: 500;
}
.group-members {
  margin-top: 12px;
}
.members-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 10px;
}
.member-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}
.member-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #e8f0fe;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  margin-right: 12px;
}
.member-name {
  font-size: 14px;
  color: #1a1a1a;
}
</style>