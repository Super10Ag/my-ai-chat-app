<template>
  <div class="call-overlay" @click.self="emit('end')">
    <div class="call-modal">
      <div class="call-avatar">{{ friend?.avatar || '📞' }}</div>
      <div class="call-name">{{ friend?.name || '通话中...' }}</div>
      <div class="call-status">{{ callType === 'voice' ? '语音通话中...' : '视频通话中...' }}</div>
      <button class="call-end-btn" @click="emit('end')">挂断</button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps(['friend', 'callType'])
const emit = defineEmits(['end'])
</script>

<style scoped>
.call-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  border-radius: 30px;
}
.call-modal {
  background: #fff;
  padding: 40px 50px;
  border-radius: 24px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  min-width: 220px;
}
.call-avatar { font-size: 56px; margin-bottom: 12px; }
.call-name { font-size: 20px; font-weight: 600; color: #1a1a1a; }
.call-status { font-size: 14px; color: #888; margin: 8px 0 20px; }
.call-end-btn {
  background: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 24px;
  padding: 10px 32px;
  font-size: 16px;
  cursor: pointer;
}
.call-end-btn:hover { background: #e04345; }
</style>