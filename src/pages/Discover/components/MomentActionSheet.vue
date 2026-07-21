<template>
  <div class="action-overlay" @click.self="$emit('close')">
    <div class="action-sheet" @click.stop>
      <div class="action-item" @click="$emit('copy')">📋 复制</div>
      <div class="action-item" @click="$emit('favorite')">⭐ 收藏</div>
      <div class="action-item cancel" @click="$emit('close')">取消</div>
    </div>
  </div>
</template>

<script>
export default { props: ['post'] };
</script>

<style scoped>
.action-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 999;
}
.action-sheet {
  background: #fff;
  border-radius: 16px 16px 0 0;
  width: 100%;
  max-width: 430px;
  padding: 12px 0 20px;
}
.action-item {
  padding: 14px 20px;
  font-size: 16px;
  color: #1a1a1a;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  text-align: center;
}
.action-item:active { background: #f5f5f5; }
.action-item.cancel {
  border-bottom: none;
  font-weight: 500;
  color: #ff3b30;
}
</style>